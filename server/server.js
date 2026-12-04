require('./env');
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const db = require('./db');
const { subjects, units } = require('./syllabus');
const seedMcqs = require('./seed-mcqs');

const PORT = process.env.PORT || 3000;
const ALLOW_REGISTRATION = (process.env.ALLOW_REGISTRATION || 'true') === 'true';
const NEGATIVE = 0.25;

// ---------- bootstrap ----------
db.load();
const D = () => db.data;

const secretFile = path.join(db.DATA_DIR, 'secret.key');
const JWT_SECRET = process.env.JWT_SECRET ||
  (fs.existsSync(secretFile) ? fs.readFileSync(secretFile, 'utf8')
    : (() => { const s = crypto.randomBytes(48).toString('hex'); fs.writeFileSync(secretFile, s); return s; })());

if (!D().users.some(u => u.role === 'admin')) {
  const email = (process.env.ADMIN_EMAIL || 'admin@ceehub.local').toLowerCase();
  const pass = process.env.ADMIN_PASSWORD || 'admin123';
  D().users.push({ id: db.id(), name: 'Admin', email, hash: bcrypt.hashSync(pass, 10), role: 'admin', active: true, approved: true, access: ['all'], expiresAt: null, createdAt: Date.now() });
  console.log(`\n  Admin account created → ${email} / ${pass}  (change it after first login)\n`);
}
// migration: accounts created before access control keep full access
D().users.forEach(u => {
  if (u.access === undefined) { u.access = ['all']; u.approved = true; u.expiresAt = null; }
});
if (D().mcqs.length === 0) {
  seedMcqs.forEach(q => D().mcqs.push({ id: db.id(), ...q, createdAt: Date.now() }));
}
db.save();

const unitById = Object.fromEntries(units.map(u => [u.id, u]));
const topicKeys = units.flatMap(u => u.topics.map((_, i) => `${u.id}:${i}`));

// ---------- app ----------
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

const uploadDir = path.join(db.DATA_DIR, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_, f, cb) => cb(null, db.id() + path.extname(f.originalname).toLowerCase()),
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_, f, cb) => cb(null, /\.(pdf|png|jpe?g|webp)$/i.test(f.originalname)),
});

// ---------- access control ----------
// Students sign up as "pending". An admin approves them and chooses which subjects they can open
// (['all'] or e.g. ['zoology','botany']) plus an optional expiry date. Admins always have full access.
const SUBJECT_IDS = subjects.map(s => s.id);
const expired = u => u.expiresAt && Date.now() > u.expiresAt;
const canUse = u => u.role === 'admin' || (u.approved && !expired(u));
const allowedSubjects = u => {
  if (u.role === 'admin') return SUBJECT_IDS;
  if (!canUse(u)) return [];
  return (u.access || []).includes('all') ? SUBJECT_IDS : (u.access || []).filter(s => SUBJECT_IDS.includes(s));
};
const hasSubject = (u, sid) => allowedSubjects(u).includes(sid);
const cleanAccess = a => Array.isArray(a) ? (a.includes('all') ? ['all'] : [...new Set(a.filter(s => SUBJECT_IDS.includes(s)))]) : [];

const publicUser = u => ({
  id: u.id, name: u.name, email: u.email, phone: u.phone || '', role: u.role, createdAt: u.createdAt,
  approved: !!u.approved, access: u.access || [], expiresAt: u.expiresAt || null,
  expired: !!expired(u), allowed: allowedSubjects(u),
});
// ---------- one device per student ----------
// DEVICE_LIMIT=block   (default) a student logged in on one device cannot log in on another until they
//                      log out there, or an admin clicks "Reset device".
// DEVICE_LIMIT=replace logging in on a new device signs the old device out.
// DEVICE_LIMIT=off     no limit. Admins are never limited.
const DEVICE_LIMIT = ['block', 'replace', 'off'].includes(process.env.DEVICE_LIMIT) ? process.env.DEVICE_LIMIT : 'block';
const SESSION_DAYS = 30;
const limited = u => DEVICE_LIMIT !== 'off' && u.role !== 'admin';
const sessionLive = u => u.session && Date.now() - (u.session.lastSeen || u.session.at) < SESSION_DAYS * 864e5;
function deviceName(ua = '') {
  const os = /Android/i.test(ua) ? 'Android' : /iPhone/i.test(ua) ? 'iPhone' : /iPad/i.test(ua) ? 'iPad' : /Windows/i.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/i.test(ua) ? 'Mac' : /CrOS/i.test(ua) ? 'Chromebook' : /Linux/i.test(ua) ? 'Linux' : 'Unknown device';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'browser';
  return `${br} on ${os}`;
}
function deviceId(req, res) {
  let did = req.cookies.did;
  if (!did || !/^[a-f0-9]{32}$/.test(did)) {
    did = crypto.randomBytes(16).toString('hex');
    res.cookie('did', did, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 400 * 864e5 });
  }
  return did;
}
function startSession(req, res, u) {
  const did = deviceId(req, res);
  u.session = { id: crypto.randomBytes(12).toString('hex'), did, device: deviceName(req.get('user-agent')), at: Date.now(), lastSeen: Date.now() };
  return u.session.id;
}
const sign = (u, sid) => jwt.sign({ id: u.id, sid }, JWT_SECRET, { expiresIn: SESSION_DAYS + 'd' });
const setCookie = (res, token) => res.cookie('token', token, {
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 30 * 864e5,
});

function auth(req, res, next) {
  try {
    const { id, sid } = jwt.verify(req.cookies.token || '', JWT_SECRET);
    const u = D().users.find(x => x.id === id && x.active !== false);
    if (!u) throw 0;
    if (limited(u) && (!u.session || u.session.id !== sid)) {
      res.clearCookie('token');
      return res.status(401).json({ code: 'SESSION_ENDED', error: DEVICE_LIMIT === 'replace'
        ? 'You were logged out because your account was used on another device.'
        : 'You have been logged out on this device. Log in again to continue.' });
    }
    if (u.session && Date.now() - u.session.lastSeen > 60e3) { u.session.lastSeen = Date.now(); db.save(); }
    req.user = u; next();
  } catch { res.status(401).json({ error: 'Please log in' }); }
}
const admin = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' });
const approved = (req, res, next) => canUse(req.user) ? next()
  : res.status(403).json({ error: expired(req.user) ? 'Your access has expired. Contact your institute to renew it.' : 'Your account is waiting for approval from the admin.', code: 'PENDING' });
const locked = res => res.status(403).json({ error: 'You do not have access to this subject yet. Ask your institute to unlock it.', code: 'LOCKED' });
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });

// crude login rate limit
const attemptsByIp = new Map();
function limit(req, res, next) {
  const k = req.ip, now = Date.now();
  const a = (attemptsByIp.get(k) || []).filter(t => now - t < 15 * 60e3);
  if (a.length >= 20) return bad(res, 'Too many attempts, try again in 15 minutes', 429);
  a.push(now); attemptsByIp.set(k, a); next();
}

// ---------- auth ----------
app.get('/api/config', (_, res) => res.json({ allowRegistration: ALLOW_REGISTRATION, deviceLimit: DEVICE_LIMIT }));

app.post('/api/auth/register', limit, (req, res) => {
  if (!ALLOW_REGISTRATION) return bad(res, 'Registration is closed. Ask the admin for an account.', 403);
  const { name, email, password, phone = '' } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) return bad(res, 'Name, email and password are required');
  if (!/^\S+@\S+\.\S+$/.test(email)) return bad(res, 'Enter a valid email');
  if (password.length < 6) return bad(res, 'Password must be at least 6 characters');
  const e = email.trim().toLowerCase();
  if (D().users.some(u => u.email === e)) return bad(res, 'An account with this email already exists');
  const u = { id: db.id(), name: name.trim().slice(0, 60), email: e, phone: String(phone).trim().slice(0, 20), hash: bcrypt.hashSync(password, 10),
    role: 'student', active: true, approved: false, access: [], expiresAt: null, createdAt: Date.now() };
  const sid = startSession(req, res, u);
  D().users.push(u); db.save();
  setCookie(res, sign(u, sid)); res.json({ user: publicUser(u) });
});

app.post('/api/auth/login', limit, (req, res) => {
  const { email, password } = req.body || {};
  const u = D().users.find(x => x.email === String(email || '').trim().toLowerCase());
  if (!u || !bcrypt.compareSync(String(password || ''), u.hash)) return bad(res, 'Wrong email or password', 401);
  if (u.active === false) return bad(res, 'This account has been disabled', 403);
  if (limited(u) && DEVICE_LIMIT === 'block' && sessionLive(u) && u.session.did !== req.cookies.did) {
    return res.status(403).json({ code: 'OTHER_DEVICE', error:
      `This account is already logged in on another device (${u.session.device}). Log out on that device first, or ask your institute to reset your device.` });
  }
  const sid = startSession(req, res, u);
  u.lastLogin = Date.now(); db.save();
  setCookie(res, sign(u, sid)); res.json({ user: publicUser(u) });
});

app.post('/api/auth/logout', (req, res) => {
  // free the device slot, but only if this browser holds the current session
  try {
    const { id, sid } = jwt.verify(req.cookies.token || '', JWT_SECRET);
    const u = D().users.find(x => x.id === id);
    if (u?.session?.id === sid) { u.session = null; db.save(); }
  } catch {}
  res.clearCookie('token'); res.json({ ok: true });
});
app.get('/api/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

app.post('/api/auth/password', auth, (req, res) => {
  const { current, next } = req.body || {};
  if (!bcrypt.compareSync(String(current || ''), req.user.hash)) return bad(res, 'Current password is wrong');
  if (!next || next.length < 6) return bad(res, 'New password must be at least 6 characters');
  req.user.hash = bcrypt.hashSync(next, 10); db.save(); res.json({ ok: true });
});

// ---------- content ----------
function counts(unitId) {
  return {
    videos: D().videos.filter(v => v.unitId === unitId).length,
    notes: D().notes.filter(n => n.unitId === unitId).length,
    mcqs: D().mcqs.filter(q => q.unitId === unitId).length,
  };
}

app.get('/api/syllabus', auth, (req, res) => {
  res.json({ subjects, units: units.map(u => ({ ...u, counts: counts(u.id) })) });
});

app.get('/api/units/:id', auth, approved, (req, res) => {
  const u = unitById[req.params.id];
  if (!u) return bad(res, 'Unit not found', 404);
  if (!hasSubject(req.user, u.subject)) return locked(res);
  const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.createdAt - b.createdAt;
  res.json({
    unit: { ...u, counts: counts(u.id) },
    subject: subjects.find(s => s.id === u.subject),
    videos: D().videos.filter(v => v.unitId === u.id).sort(byOrder),
    notes: D().notes.filter(n => n.unitId === u.id).sort(byOrder),
  });
});

app.get('/api/videos/recent', auth, (req, res) => {
  const ok = allowedSubjects(req.user);
  res.json(D().videos.filter(v => ok.includes(unitById[v.unitId]?.subject)).slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 8)
    .map(v => ({ ...v, unitName: unitById[v.unitId]?.name, subject: unitById[v.unitId]?.subject })));
});

app.get('/api/search', auth, approved, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (q.length < 2) return res.json([]);
  const ok = allowedSubjects(req.user), vis = x => ok.includes(unitById[x.unitId]?.subject);
  const out = [];
  units.forEach(u => {
    if (u.name.toLowerCase().includes(q)) out.push({ type: 'unit', title: u.name, unitId: u.id });
    u.topics.forEach(t => t.toLowerCase().includes(q) && out.push({ type: 'topic', title: t, unitId: u.id, unitName: u.name }));
  });
  D().videos.filter(vis).forEach(v => v.title.toLowerCase().includes(q) && out.push({ type: 'video', title: v.title, unitId: v.unitId, unitName: unitById[v.unitId]?.name }));
  D().notes.filter(vis).forEach(n => n.title.toLowerCase().includes(q) && out.push({ type: 'note', title: n.title, unitId: n.unitId, unitName: unitById[n.unitId]?.name }));
  res.json(out.slice(0, 30));
});

// protected file download (notes PDFs / images)
app.get('/api/files/:name', auth, approved, (req, res) => {
  const name = path.basename(req.params.name);
  const note = D().notes.find(n => n.file === name);
  if (!note || !hasSubject(req.user, unitById[note.unitId]?.subject)) return locked(res);
  const p = path.join(uploadDir, name);
  if (!fs.existsSync(p)) return bad(res, 'File not found', 404);
  res.sendFile(p);
});

// ---------- progress tracker ----------
app.get('/api/progress', auth, (req, res) => {
  res.json({ topics: D().progress[req.user.id] || {}, watched: D().watched[req.user.id] || {} });
});

app.put('/api/progress', auth, approved, (req, res) => {
  const { key, done } = req.body || {};
  if (!topicKeys.includes(key)) return bad(res, 'Unknown topic');
  const p = (D().progress[req.user.id] ||= {});
  if (done) p[key] = Date.now(); else delete p[key];
  db.save(); res.json({ ok: true });
});

app.put('/api/watched/:videoId', auth, approved, (req, res) => {
  const w = (D().watched[req.user.id] ||= {});
  if (req.body?.watched) w[req.params.videoId] = Date.now(); else delete w[req.params.videoId];
  db.save(); res.json({ ok: true });
});

// ---------- MCQ practice ----------
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const stripAnswer = q => ({ id: q.id, unitId: q.unitId, question: q.question, options: q.options, image: q.image });

app.get('/api/quiz', auth, approved, (req, res) => {
  const { unit, subject, mode } = req.query;
  let count = Math.min(Math.max(parseInt(req.query.count) || 20, 1), 200);
  const ok = allowedSubjects(req.user);
  if ((unit && !ok.includes(unitById[unit]?.subject)) || (subject && !ok.includes(subject))) return locked(res);
  let pool = D().mcqs.filter(q => ok.includes(unitById[q.unitId]?.subject));
  let picked;
  if (mode === 'mock') {
    // full mock: pick per-unit following official weightage, scaled to available questions
    picked = [];
    units.filter(u => ok.includes(u.subject)).forEach(u => picked.push(...shuffle(pool.filter(q => q.unitId === u.id)).slice(0, u.questions)));
    picked = shuffle(picked);
  } else {
    if (unit) pool = pool.filter(q => q.unitId === unit);
    else if (subject) pool = pool.filter(q => unitById[q.unitId]?.subject === subject);
    picked = shuffle(pool.slice()).slice(0, count);
  }
  res.json({ questions: picked.map(stripAnswer), negative: NEGATIVE });
});

app.post('/api/quiz/submit', auth, approved, (req, res) => {
  const { answers = {}, scope = 'Practice', seconds = 0 } = req.body || {};
  const ids = Object.keys(answers);
  let correct = 0, wrong = 0, skipped = 0;
  const review = ids.map(id => {
    const q = D().mcqs.find(x => x.id === id);
    if (!q) return null;
    const a = answers[id];
    if (a === null || a === undefined) skipped++;
    else if (a === q.answer) correct++;
    else wrong++;
    return { id, answer: q.answer, chosen: a, explanation: q.explanation, unitId: q.unitId };
  }).filter(Boolean);
  const total = review.length;
  const score = +(correct - wrong * NEGATIVE).toFixed(2);
  const attempt = { id: db.id(), userId: req.user.id, scope: String(scope).slice(0, 80), total, correct, wrong, skipped, score, seconds, at: Date.now(),
    byUnit: review.reduce((m, r) => { const x = (m[r.unitId] ||= { c: 0, t: 0 }); x.t++; if (r.chosen === r.answer) x.c++; return m; }, {}) };
  D().attempts.push(attempt); db.save();
  res.json({ attempt, review });
});

app.get('/api/stats', auth, (req, res) => {
  const mine = D().attempts.filter(a => a.userId === req.user.id).sort((a, b) => b.at - a.at);
  res.json({ attempts: mine.slice(0, 50) });
});

// ---------- admin ----------
const A = express.Router();
A.use(auth, admin);

function youtubeId(input) {
  const s = String(input || '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/);
  return m ? m[1] : null;
}

A.get('/overview', (req, res) => {
  res.json({
    users: D().users.length, students: D().users.filter(u => u.role === 'student').length,
    pending: D().users.filter(u => u.role === 'student' && !u.approved && u.active !== false).length,
    videos: D().videos.length, notes: D().notes.length, mcqs: D().mcqs.length, attempts: D().attempts.length,
  });
});

// videos
A.post('/videos', (req, res) => {
  const { unitId, title, url, description = '', order = 0 } = req.body || {};
  if (!unitById[unitId]) return bad(res, 'Choose a chapter/unit');
  const yt = youtubeId(url);
  if (!yt) return bad(res, 'That does not look like a YouTube link');
  if (!title?.trim()) return bad(res, 'Title is required');
  const v = { id: db.id(), unitId, title: title.trim(), youtubeId: yt, description, order: +order || 0, createdAt: Date.now() };
  D().videos.push(v); db.save(); res.json(v);
});
A.put('/videos/:id', (req, res) => {
  const v = D().videos.find(x => x.id === req.params.id);
  if (!v) return bad(res, 'Not found', 404);
  const { unitId, title, url, description, order } = req.body || {};
  if (unitId && unitById[unitId]) v.unitId = unitId;
  if (title) v.title = title.trim();
  if (url) { const yt = youtubeId(url); if (!yt) return bad(res, 'Invalid YouTube link'); v.youtubeId = yt; }
  if (description !== undefined) v.description = description;
  if (order !== undefined) v.order = +order || 0;
  db.save(); res.json(v);
});
A.delete('/videos/:id', (req, res) => {
  D().videos = D().videos.filter(x => x.id !== req.params.id); db.save(); res.json({ ok: true });
});
A.get('/videos', (req, res) => res.json(D().videos.slice().sort((a, b) => b.createdAt - a.createdAt)));

// notes (text and/or file)
A.post('/notes', upload.single('file'), (req, res) => {
  const { unitId, title, content = '' } = req.body || {};
  if (!unitById[unitId]) return bad(res, 'Choose a chapter/unit');
  if (!title?.trim()) return bad(res, 'Title is required');
  if (!content.trim() && !req.file) return bad(res, 'Write some notes or attach a PDF/image');
  const n = { id: db.id(), unitId, title: title.trim(), content, file: req.file ? req.file.filename : null,
    fileName: req.file ? req.file.originalname : null, createdAt: Date.now() };
  D().notes.push(n); db.save(); res.json(n);
});
A.delete('/notes/:id', (req, res) => {
  const n = D().notes.find(x => x.id === req.params.id);
  if (n?.file) fs.rm(path.join(uploadDir, n.file), () => {});
  D().notes = D().notes.filter(x => x.id !== req.params.id); db.save(); res.json({ ok: true });
});
A.get('/notes', (req, res) => res.json(D().notes.slice().sort((a, b) => b.createdAt - a.createdAt)));

// mcqs
function validMcq(q) {
  if (!unitById[q.unitId]) return 'Unknown unitId ' + q.unitId;
  if (!q.question || !String(q.question).trim()) return 'Question text missing';
  if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some(o => !String(o).trim())) return 'Exactly 4 options required';
  const a = Number(q.answer);
  if (!(a >= 0 && a <= 3)) return 'answer must be 0–3 (or A–D)';
  return null;
}
const normAnswer = a => typeof a === 'string' && /^[A-Da-d]$/.test(a.trim()) ? 'ABCD'.indexOf(a.trim().toUpperCase()) : Number(a);

A.get('/mcqs', (req, res) => {
  let list = D().mcqs;
  if (req.query.unit) list = list.filter(q => q.unitId === req.query.unit);
  res.json(list.slice().sort((a, b) => b.createdAt - a.createdAt));
});
A.post('/mcqs', (req, res) => {
  const q = { ...req.body, answer: normAnswer(req.body?.answer) };
  const err = validMcq(q); if (err) return bad(res, err);
  const m = { id: db.id(), unitId: q.unitId, question: String(q.question).trim(), options: q.options.map(o => String(o).trim()),
    answer: q.answer, explanation: q.explanation || '', createdAt: Date.now() };
  D().mcqs.push(m); db.save(); res.json(m);
});
A.post('/mcqs/bulk', (req, res) => {
  const list = Array.isArray(req.body?.items) ? req.body.items : [];
  const added = [], errors = [];
  list.forEach((raw, i) => {
    const q = { ...raw, unitId: raw.unitId || req.body.unitId, answer: normAnswer(raw.answer) };
    const err = validMcq(q);
    if (err) return errors.push(`Row ${i + 1}: ${err}`);
    const m = { id: db.id(), unitId: q.unitId, question: String(q.question).trim(), options: q.options.map(o => String(o).trim()),
      answer: q.answer, explanation: q.explanation || '', createdAt: Date.now() };
    D().mcqs.push(m); added.push(m.id);
  });
  db.save(); res.json({ added: added.length, errors });
});
A.delete('/mcqs/:id', (req, res) => {
  D().mcqs = D().mcqs.filter(x => x.id !== req.params.id); db.save(); res.json({ ok: true });
});

// users
A.get('/users', (req, res) => res.json(D().users.map(u => {
  const att = D().attempts.filter(a => a.userId === u.id);
  return { ...publicUser(u), active: u.active !== false, lastLogin: u.lastLogin || null,
    device: sessionLive(u) ? { name: u.session.device, lastSeen: u.session.lastSeen } : null,
    topicsDone: Object.keys(D().progress[u.id] || {}).length, totalTopics: topicKeys.length,
    tests: att.length, avg: att.length ? Math.round(att.reduce((s, a) => s + (a.total ? a.correct / a.total : 0), 0) / att.length * 100) : null };
})));
A.patch('/users/:id', (req, res) => {
  const u = D().users.find(x => x.id === req.params.id);
  if (!u) return bad(res, 'Not found', 404);
  if (u.id === req.user.id && (req.body.role || req.body.active !== undefined)) return bad(res, 'You cannot change your own role or status');
  if (req.body.role && ['admin', 'student'].includes(req.body.role)) u.role = req.body.role;
  if (typeof req.body.active === 'boolean') u.active = req.body.active;
  if (req.body.password && req.body.password.length < 6) return bad(res, 'Password too short');
  // validate everything first, then apply, so a rejected request changes nothing
  const nextApproved = typeof req.body.approved === 'boolean' ? req.body.approved : u.approved;
  const nextAccess = req.body.access !== undefined ? cleanAccess(req.body.access) : (u.access || []);
  let nextExp = u.expiresAt;
  if (req.body.expiresAt !== undefined) {
    nextExp = req.body.expiresAt ? new Date(req.body.expiresAt + (String(req.body.expiresAt).length === 10 ? 'T23:59:59' : '')).getTime() : null;
    if (req.body.expiresAt && !nextExp) return bad(res, 'Invalid expiry date');
  }
  if (u.role === 'student' && nextApproved && !nextAccess.length) return bad(res, 'Choose at least one subject to give access to');
  u.approved = nextApproved; u.access = nextAccess; u.expiresAt = nextExp;
  if (req.body.password) { u.hash = bcrypt.hashSync(req.body.password, 10); u.session = null; }
  if (req.body.resetDevice) u.session = null;
  if (req.body.active === false) u.session = null;
  db.save(); res.json(publicUser(u));
});
A.post('/users', (req, res) => {
  const { name, email, password, role = 'student', phone = '', access = ['all'], expiresAt = null } = req.body || {};
  if (!name || !email || !password || password.length < 6) return bad(res, 'Name, email and a 6+ character password are required');
  const e = email.trim().toLowerCase();
  if (D().users.some(u => u.email === e)) return bad(res, 'Email already used');
  const acc = cleanAccess(access);
  if (!acc.length) return bad(res, 'Choose at least one subject to give access to');
  const u = { id: db.id(), name, email: e, phone: String(phone).slice(0, 20), hash: bcrypt.hashSync(password, 10), role: role === 'admin' ? 'admin' : 'student',
    active: true, approved: true, access: acc, expiresAt: expiresAt ? new Date(expiresAt + 'T23:59:59').getTime() : null, createdAt: Date.now() };
  D().users.push(u); db.save(); res.json(publicUser(u));
});
A.delete('/users/:id', (req, res) => {
  if (req.params.id === req.user.id) return bad(res, 'You cannot delete yourself');
  D().users = D().users.filter(x => x.id !== req.params.id);
  delete D().progress[req.params.id]; delete D().watched[req.params.id];
  D().attempts = D().attempts.filter(a => a.userId !== req.params.id);
  db.save(); res.json({ ok: true });
});

app.use('/api/admin', A);
app.use('/api', (_, res) => bad(res, 'Not found', 404));

// ---------- frontend ----------
const pub = path.join(__dirname, '..', 'public');
app.use(express.static(pub));
app.get('*', (_, res) => res.sendFile(path.join(pub, 'index.html')));

app.use((err, req, res, _next) => { console.error(err); bad(res, err.message || 'Server error', 500); });

process.on('SIGINT', () => { db.flush(); process.exit(0); });
process.on('SIGTERM', () => { db.flush(); process.exit(0); });

app.listen(PORT, () => console.log(`CEE Hub running → http://localhost:${PORT}`));
