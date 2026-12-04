/* CEE Hub — single-page frontend (vanilla JS, no build step) */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { user: null, subjects: [], units: [], progress: {}, watched: {}, config: {}, quiz: null };

// ---------- icons (inline line icons) ----------
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  tracker: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/>',
  practice: '<path d="M9 3h6v3H9z"/><path d="M9 4.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-3"/><path d="M9 12h6M9 16h4"/>',
  results: '<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',
  admin: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 13.5A8.5 8.5 0 1 1 10.5 3.5a6.5 6.5 0 0 0 10 10z"/>',
  system: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
  video: '<rect x="2.5" y="5.5" width="14" height="13" rx="2"/><path d="M16.5 10l5-3v10l-5-3z"/>',
  note: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  mcq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4V14M12 17.5v.01"/>',
  topics: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clip: '<path d="M20.5 11.5l-8.2 8.2a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// subject presentation (periodic-table style symbols)
const SYM = { physics: 'Ph', chemistry: 'Ch', zoology: 'Zo', botany: 'Bo', mat: 'Ma' };
const SHORT = { physics: 'Physics', chemistry: 'Chemistry', zoology: 'Zoology', botany: 'Botany', mat: 'MAT' };
const col = sid => `var(--s-${sid})`;
const isAdmin = () => S.user?.role === 'admin';
const canUse = () => isAdmin() || (S.user?.approved && !S.user?.expired);
const allowed = sid => (S.user?.allowed || []).includes(sid);
const accessLabel = u => !u.approved ? 'None' : (u.access || []).includes('all') ? 'All subjects' : (u.access || []).map(a => SHORT[a]).join(', ');

// ---------- theme ----------
const THEME_KEY = 'cee-theme';
function getTheme() { try { return localStorage.getItem(THEME_KEY) || 'system'; } catch { return 'system'; } }
function setTheme(t) {
  try { t === 'system' ? localStorage.removeItem(THEME_KEY) : localStorage.setItem(THEME_KEY, t); } catch {}
  if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  $$('.theme button').forEach(b => { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-pressed', b.dataset.t === t); });
}
const themeSwitch = () => `<div class="theme" role="group" aria-label="Colour theme">${[['light', 'sun', 'Light'], ['system', 'system', 'Match device'], ['dark', 'moon', 'Dark']]
  .map(([t, i, l]) => `<button type="button" data-t="${t}" title="${l}" aria-label="${l}" aria-pressed="${getTheme() === t}" class="${getTheme() === t ? 'on' : ''}">${ic(i)}</button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('.theme button'); if (b) setTheme(b.dataset.t); });
// "More" menus inside scrolling tables: float them above the page and close others
document.addEventListener('toggle', e => {
  const d = e.target; if (!d.matches?.('details.more') || !d.open) return;
  $$('details.more[open]').forEach(x => x !== d && x.removeAttribute('open'));
  const r = d.querySelector('summary').getBoundingClientRect(), m = d.querySelector('.menu');
  m.style.position = 'fixed'; m.style.right = 'auto';
  m.style.left = Math.max(8, r.right - 190) + 'px';
  m.style.top = (r.bottom + 190 > innerHeight ? r.top - m.offsetHeight - 4 : r.bottom + 4) + 'px';
}, true);
document.addEventListener('click', e => { if (!e.target.closest('details.more')) $$('details.more[open]').forEach(x => x.removeAttribute('open')); });
addEventListener('scroll', () => $$('details.more[open]').forEach(x => x.removeAttribute('open')), true);

// ---------- api ----------
async function api(method, url, body) {
  const opt = { method, headers: {}, credentials: 'same-origin' };
  if (body instanceof FormData) opt.body = body;
  else if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  const r = await fetch(url, opt);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && data.code === 'SESSION_ENDED') { S.user = null; S.flash = data.error; clearInterval(quizTimer); if (location.hash === '#/login') route(); else location.hash = '#/login'; throw new Error(data.error); }
  if (r.status === 401 && !url.startsWith('/api/auth')) { S.user = null; location.hash = '#/login'; }
  if (r.status === 403 && data.code === 'PENDING' && S.user) { await refreshMe(); route(); throw new Error(data.error); }
  if (!r.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
const fmtDate = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); };

// ---------- data helpers ----------
const subjectOf = id => S.subjects.find(s => s.id === id);
const unitOf = id => S.units.find(u => u.id === id);
const unitsOf = sid => S.units.filter(u => u.subject === sid);
function prog(unitList) {
  let done = 0, total = 0;
  unitList.forEach(u => u.topics.forEach((_, i) => { total++; if (S.progress[`${u.id}:${i}`]) done++; }));
  return { done, total, pct: total ? Math.round(done / total * 100) : 0 };
}
const bar = (pct, c) => `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" ${c ? `style="--c:${c}"` : ''}><i style="width:${pct}%"></i></div>`;
function strip() {
  return `<div class="strip" aria-label="CEE paper: 200 questions by subject">${S.subjects.map(s =>
    `<div style="flex:${s.questions};--c:${col(s.id)}" title="${esc(SHORT[s.id])}: ${s.questions} questions, ${prog(unitsOf(s.id)).pct}% of topics done"><i style="width:${prog(unitsOf(s.id)).pct}%"></i></div>`).join('')}</div>
    <div class="strip-legend">${S.subjects.map(s => `<div style="flex:${s.questions}"><b>${SHORT[s.id]}</b> <span>${s.questions}Q</span></div>`).join('')}</div>`;
}
function unitOptions(selected = '') {
  return S.subjects.map(s => `<optgroup label="${esc(s.name)}">${unitsOf(s.id).map(u =>
    `<option value="${u.id}" ${u.id === selected ? 'selected' : ''}>${esc(u.name)} (${u.questions} Q)</option>`).join('')}</optgroup>`).join('');
}
function md(src) {
  const lines = esc(src).split(/\r?\n/);
  let html = '', list = null;
  const inline = s => s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
  const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const l of lines) {
    let m;
    if ((m = l.match(/^(#{1,3})\s+(.*)/))) { close(); html += `<h${m[1].length + 1}>${inline(m[2])}</h${m[1].length + 1}>`; }
    else if ((m = l.match(/^\s*[-*]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
    else if (!l.trim()) { close(); }
    else { close(); html += `<p>${inline(l)}</p>`; }
  }
  close(); return html;
}
const crumbs = (...items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([h, l]) => h ? `<a href="${h}">${esc(l)}</a>` : `<span>${esc(l)}</span>`).join('')}</nav>`;

// ---------- shell ----------
function shell(active, content) {
  const isAdmin = S.user.role === 'admin';
  const link = (href, label, key, icon) => `<a href="${href}" class="${active === key ? 'on' : ''}" ${active === key ? 'aria-current="page"' : ''}>${icon}${label}</a>`;
  const initials = S.user.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  $('#app').innerHTML = `
    <div class="shell">
      <aside class="side" id="side">
        <a class="logo" href="#/"><i>${ic('plus')}</i><span>CEE Hub<small>MECEE-BL preparation</small></span></a>
        <nav class="nav" aria-label="Main">
          ${link('#/', 'Dashboard', 'home', ic('home'))}
          ${link('#/tracker', 'Syllabus tracker', 'tracker', ic('tracker'))}
          ${link('#/practice', 'MCQ practice', 'practice', ic('practice'))}
          ${link('#/results', 'My results', 'results', ic('results'))}
          <div class="nav-label">Subjects</div>
          ${S.subjects.map(s => link('#/subject/' + s.id, `${esc(SHORT[s.id])}<span class="pct">${allowed(s.id) ? prog(unitsOf(s.id)).pct + '%' : ic('lock')}</span>`, 's-' + s.id,
            `<span class="sym" style="--c:${col(s.id)}">${SYM[s.id]}</span>`)).join('')}
          ${isAdmin ? `<div class="nav-label">Manage</div>${link('#/admin', 'Admin panel', 'admin', ic('admin'))}` : ''}
        </nav>
        <div class="side-foot">
          <div class="who"><span class="avatar">${esc(initials)}</span><div><b>${esc(S.user.name)}</b><span>${esc(S.user.email)}</span></div></div>
          <div class="row spread">
            ${themeSwitch()}
            <div class="row" style="gap:2px">
              <a class="icon-btn" href="#/account" title="Account" aria-label="Account">${ic('key')}</a>
              <button class="icon-btn" id="logout" title="Log out" aria-label="Log out">${ic('logout')}</button>
            </div>
          </div>
        </div>
      </aside>
      <div>
        <header class="topbar"><button class="icon-btn" id="menu" aria-label="Open menu">${ic('menu')}</button><a class="logo" href="#/"><i>${ic('plus')}</i>CEE Hub</a>${themeSwitch()}</header>
        <main class="main" id="main">${content}</main>
      </div>
    </div>`;
  $('#logout').onclick = async () => { await api('POST', '/api/auth/logout'); S.user = null; location.hash = '#/login'; };
  $('#menu').onclick = () => {
    $('#side').classList.add('open');
    const sc = document.createElement('div'); sc.className = 'scrim'; document.body.append(sc);
    sc.onclick = () => { $('#side').classList.remove('open'); sc.remove(); };
  };
}

// ---------- auth pages ----------
function authPage(mode) {
  const reg = mode === 'register';
  const paper = [['physics', 50, 'Ph'], ['chemistry', 50, 'Ch'], ['zoology', 40, 'Zo'], ['botany', 40, 'Bo'], ['mat', 20, 'Ma']];
  $('#app').innerHTML = `
    <div class="auth">
      <section class="auth-art">
        <div class="logo"><i>${ic('plus')}</i><span>CEE Hub<small>MECEE-BL preparation</small></span></div>
        <div>
          <h1>Prepare for all 200 questions of the CEE.</h1>
          <p>Lectures, notes and practice tests for every unit of the official MEC syllabus. Your progress is saved as you go.</p>
        </div>
        <div class="paper">
          <div class="head"><span>MECEE-BL · Group 1</span><b>200 questions · 3 hours</b></div>
          <div class="strip">${paper.map(([s, n, y]) => `<div style="flex:${n};--c:var(--s-${s})">${y}</div>`).join('')}</div>
          <div class="strip-legend">${paper.map(([s, n]) => `<div style="flex:${n}">${n}</div>`).join('')}</div>
        </div>
      </section>
      <section class="auth-form">
        ${themeSwitch()}
        <form id="af">
          <h2>${reg ? 'Create your account' : 'Log in'}</h2>
          <p class="muted">${reg ? 'After you sign up, your institute approves your account and unlocks your subjects.' : 'Welcome back. Continue where you left off.'}</p>
          ${reg ? '<label class="f">Full name<input name="name" required autocomplete="name"></label><label class="f">Phone number (optional)<input name="phone" type="tel" autocomplete="tel" placeholder="98XXXXXXXX"></label>' : ''}
          <label class="f">Email<input name="email" type="email" required autocomplete="email"></label>
          <label class="f">Password<input name="password" type="password" required minlength="${reg ? 6 : 1}" autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
          <div class="err" id="aerr" role="alert">${esc(S.flash || '')}</div>
          <button class="btn primary block">${reg ? 'Create account' : 'Log in'}</button>
          ${S.config.deviceLimit && S.config.deviceLimit !== 'off' ? `<p class="small muted device-note">${ic('lock')}Each student account works on one device at a time. Log out before switching devices.</p>` : ''}
          <p class="small muted" style="margin-top:18px">
            ${reg ? 'Already have an account? <a href="#/login">Log in</a>'
              : (S.config.allowRegistration ? 'New here? <a href="#/register">Create an account</a>' : 'Accounts are created by your institute.')}
          </p>
        </form>
      </section>
    </div>`;
  $('#af').onsubmit = async e => {
    e.preventDefault(); S.flash = '';
    const body = Object.fromEntries(new FormData(e.target));
    try { const r = await api('POST', reg ? '/api/auth/register' : '/api/auth/login', body); S.user = r.user; await loadSyllabus(); if (canUse()) await loadAll(); if (location.hash === '#/') route(); else location.hash = '#/'; }
    catch (err) { $('#aerr').textContent = err.message; }
  };
}

// ---------- dashboard ----------
const myUnits = () => S.units.filter(u => allowed(u.subject));
const scopeWord = () => S.user.allowed.length < S.subjects.length ? 'of your subjects' : 'of the syllabus';
async function dashboard() {
  const all = prog(myUnits());
  const [recent, stats, ov] = await Promise.all([api('GET', '/api/videos/recent'), api('GET', '/api/stats'), isAdmin() ? api('GET', '/api/admin/overview') : null]);
  const last = stats.attempts[0];
  const watchedCount = Object.keys(S.watched).length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  shell('home', `
    <div class="page-head">
      <div><h1>${greet}, ${esc(S.user.name.split(' ')[0])}</h1><p>Here's how much of the CEE syllabus you've covered.</p></div>
      <div class="search">${ic('search')}<input class="input" id="q" type="search" placeholder="Search chapters, topics, lectures" autocomplete="off" aria-label="Search"><div class="search-results card" id="qr" hidden></div></div>
    </div>
    ${ov?.pending ? `<a class="card notice" href="#/admin/users">${ic('users')}<span><b>${ov.pending} student${ov.pending > 1 ? 's are' : ' is'} waiting for approval.</b> Review and unlock their subjects.</span></a>` : ''}
    ${!isAdmin() && S.user.allowed.length < S.subjects.length ? `<div class="card notice muted-notice">${ic('lock')}<span>You have access to ${S.user.allowed.map(a => SHORT[a]).join(', ')}.${S.user.expiresAt ? ` Access lasts until ${fmtDate(S.user.expiresAt)}.` : ''} Ask your institute to unlock other subjects.</span></div>` : ''}
    <div class="card overview">
      <div><div class="big">${all.pct}%<small>${scopeWord()}</small></div><div class="muted small" style="margin-top:6px">${all.done} of ${all.total} topics ticked off</div></div>
      <div class="facts">
        <div><b>${watchedCount}</b>lectures watched</div>
        <div><b>${stats.attempts.length}</b>tests taken</div>
        <div><b>${last ? `${last.score}/${last.total}` : '–'}</b>last score</div>
      </div>
      <div class="strip-wrap">${strip()}</div>
    </div>
    <section class="section">
      <div class="section-title"><h2>Subjects</h2><span class="small muted">Number shows CEE questions</span></div>
      <div class="tiles">${S.subjects.map(s => { const p = prog(unitsOf(s.id)); return `
        <a class="tile ${allowed(s.id) ? '' : 'locked'}" href="#/subject/${s.id}" style="--c:${col(s.id)}">
          <span class="n">${allowed(s.id) ? s.questions : ic('lock')}</span>
          <span class="sym">${SYM[s.id]}</span>
          <span class="nm">${esc(SHORT[s.id])}</span>
          <span class="sub">${allowed(s.id) ? `${unitsOf(s.id).length} units, ${p.pct}% done` : 'Locked'}</span>
          ${bar(p.pct, col(s.id))}
        </a>`; }).join('')}
      </div>
    </section>
    <section class="section">
      <div class="section-title"><h2>Latest lectures</h2></div>
      ${recent.length ? `<div class="grid g3">${recent.map(v => `
        <a class="card lecture-link" href="#/unit/${v.unitId}">
          <div class="yt"><img loading="lazy" src="https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg" alt=""></div>
          <h3>${esc(v.title)}</h3>
          <p class="small muted">${esc(SHORT[v.subject] || '')}, ${esc(v.unitName)}</p>
        </a>`).join('')}</div>`
        : `<div class="empty"><b>No lectures yet</b>${S.user.role === 'admin' ? 'Paste a YouTube link in the admin panel to publish the first one.<br><a class="btn primary" href="#/admin/videos">Add a lecture</a>' : 'New lectures will show up here.'}</div>`}
    </section>
  `);
  let st;
  $('#q').oninput = e => {
    clearTimeout(st);
    st = setTimeout(async () => {
      const q = e.target.value.trim(), box = $('#qr');
      if (q.length < 2) { box.hidden = true; return; }
      const res = await api('GET', '/api/search?q=' + encodeURIComponent(q));
      box.hidden = false;
      box.innerHTML = res.length ? res.map(r => `<a href="#/unit/${r.unitId}"><span class="pill">${r.type}</span><span>${esc(r.title)}${r.unitName ? ` <span class="small muted">in ${esc(r.unitName)}</span>` : ''}</span></a>`).join('') : '<p class="muted small" style="padding:8px;margin:0">No matches</p>';
    }, 200);
  };
}

// ---------- subject ----------
function subjectPage(sid) {
  const s = subjectOf(sid); if (!s) return notFound();
  const list = unitsOf(sid), p = prog(list);
  if (!allowed(sid)) return shell('s-' + sid, `${crumbs(['#/', 'Dashboard'], [null, SHORT[sid]])}${lockedBox(s.name)}
    <div class="section-title section"><h2>What's in ${esc(SHORT[sid])}</h2><span class="small muted">${s.questions} CEE questions</span></div>
    <div class="units">${list.map((u, i) => `<div class="card unit" style="--c:${col(sid)}"><span class="idx">${i + 1}</span><h3>${esc(u.name)}</h3><span class="q">${u.questions} Q</span><div class="meta"><span>${u.topics.length} topics</span></div></div>`).join('')}</div>`);
  shell('s-' + sid, `
    ${crumbs(['#/', 'Dashboard'], [null, SHORT[sid]])}
    <div class="page-head">
      <div><h1>${esc(s.name)}</h1><p>${s.questions} questions in the CEE across ${list.length} units. You've covered ${p.done} of ${p.total} topics.</p></div>
      <a class="btn primary" href="#/practice?subject=${sid}">${ic('practice')}Practise ${esc(SHORT[sid])}</a>
    </div>
    <div style="margin-bottom:22px">${bar(p.pct, col(sid))}</div>
    <div class="units">
      ${list.map((u, i) => { const up = prog([u]); return `
        <a class="card unit" href="#/unit/${u.id}" style="--c:${col(sid)}">
          <span class="idx">${i + 1}</span>
          <h3>${esc(u.name)}</h3>
          <span class="q">${u.questions} Q</span>
          <div class="meta"><span>${ic('video')}${u.counts.videos}</span><span>${ic('note')}${u.counts.notes}</span><span>${ic('mcq')}${u.counts.mcqs}</span><span>${ic('topics')}${up.done}/${up.total}</span></div>
          ${bar(up.pct, col(sid))}
        </a>`; }).join('')}
    </div>`);
}

// ---------- unit ----------
async function unitPage(uid, tab = 'videos') {
  let d;
  try { d = await api('GET', '/api/units/' + uid); }
  catch (e) { const u = unitOf(uid); if (u && !allowed(u.subject)) return shell('s-' + u.subject, `${crumbs(['#/', 'Dashboard'], ['#/subject/' + u.subject, SHORT[u.subject]], [null, u.name])}${lockedBox(subjectOf(u.subject).name)}`); return notFound(); }
  const { unit: u, subject: s, videos, notes } = d;
  const render = () => {
    const up = prog([unitOf(u.id)]);
    shell('s-' + s.id, `
      ${crumbs(['#/', 'Dashboard'], ['#/subject/' + s.id, SHORT[s.id]], [null, u.name])}
      <div class="page-head">
        <div><h1>${esc(u.name)}</h1><p>${u.questions} questions in the CEE. ${up.done} of ${up.total} topics done.</p></div>
        <div style="width:min(240px,100%)">${bar(up.pct, col(s.id))}</div>
      </div>
      <div class="tabs" role="tablist">
        ${[['videos', 'video', 'Lectures', videos.length], ['notes', 'note', 'Notes', notes.length], ['topics', 'topics', 'Topics', u.topics.length], ['mcq', 'mcq', 'Practice', u.counts.mcqs]]
          .map(([k, i, l, n]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}" class="${tab === k ? 'on' : ''}">${ic(i)}${l}<span class="count">${n}</span></button>`).join('')}
      </div>
      <div id="tab"></div>`);
    $$('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    const T = $('#tab');
    if (tab === 'videos') {
      T.innerHTML = videos.length ? `<div class="grid g2">${videos.map(v => `
        <div class="card video-card">
          <div class="yt" data-id="${v.youtubeId}"><img loading="lazy" src="https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg" alt=""><button aria-label="Play ${esc(v.title)}"></button></div>
          <h3>${esc(v.title)}</h3>
          ${v.description ? `<p class="small muted desc">${esc(v.description)}</p>` : ''}
          <label class="check w ${S.watched[v.id] ? 'done watched' : ''}" style="border:0;padding:6px 0 2px"><input type="checkbox" data-w="${v.id}" ${S.watched[v.id] ? 'checked' : ''}><span class="small">Watched</span></label>
        </div>`).join('')}</div>` : `<div class="empty"><b>No lectures for this unit yet</b>${S.user.role === 'admin' ? 'Add a YouTube lecture from the admin panel.<br><a class="btn primary" href="#/admin/videos">Add a lecture</a>' : 'Check back soon.'}</div>`;
      $$('.yt button', T).forEach(b => b.onclick = () => {
        const box = b.parentElement;
        box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1&rel=0&modestbranding=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen title="Lecture"></iframe>`;
      });
      $$('[data-w]', T).forEach(c => c.onchange = async () => {
        await api('PUT', '/api/watched/' + c.dataset.w, { watched: c.checked });
        if (c.checked) S.watched[c.dataset.w] = Date.now(); else delete S.watched[c.dataset.w];
        c.parentElement.classList.toggle('watched', c.checked);
      });
    } else if (tab === 'notes') {
      T.innerHTML = notes.length ? `<div class="stack">${notes.map(n => `
        <article class="card">
          <div class="row spread" style="margin-bottom:6px"><h2 style="margin:0">${esc(n.title)}</h2><span class="small muted">${fmtDate(n.createdAt)}</span></div>
          ${n.content ? `<div class="note-body">${md(n.content)}</div>` : ''}
          ${n.file ? `<a class="btn sm" href="/api/files/${n.file}" target="_blank" rel="noopener">${ic('clip')}Open ${esc(n.fileName || 'attachment')}</a>` : ''}
        </article>`).join('')}</div>` : `<div class="empty"><b>No notes for this unit yet</b>Notes and PDFs will appear here.</div>`;
    } else if (tab === 'topics') {
      T.innerHTML = `<div class="card track-card">${u.topics.map((t, i) => { const k = `${u.id}:${i}`; return `
        <label class="check ${S.progress[k] ? 'done' : ''}"><input type="checkbox" data-k="${k}" ${S.progress[k] ? 'checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div>`;
      bindChecks(T, render);
    } else {
      T.innerHTML = `<div class="card" style="max-width:560px"><h2>Test yourself on ${esc(u.name)}</h2><p class="muted">${u.counts.mcqs} questions available. Marking follows the CEE: +1 for a correct answer, −0.25 for a wrong one, 0 if you skip.</p>
        ${u.counts.mcqs ? `<a class="btn primary" href="#/practice?unit=${u.id}">Start unit test</a>` : '<p class="muted" style="margin:0">No questions for this unit yet.</p>'}</div>`;
    }
  };
  render();
}

function bindChecks(root, after) {
  $$('input[data-k]', root).forEach(c => c.onchange = async () => {
    const k = c.dataset.k;
    if (c.checked) S.progress[k] = Date.now(); else delete S.progress[k];
    c.closest('.check').classList.toggle('done', c.checked);
    try { await api('PUT', '/api/progress', { key: k, done: c.checked }); } catch (e) { toast(e.message); }
    after && after();
  });
}

// ---------- tracker ----------
function tracker() {
  const open = new Set($$('details.unit-track[open]').map(d => d.dataset.u));
  const all = prog(myUnits());
  shell('tracker', `
    <div class="page-head"><div><h1>Syllabus tracker</h1>
      <p>The official MECEE-BL Group 1 syllabus for MBBS, BDS, BSc Nursing and BASLP. Tick each topic when you've finished it. Your progress saves automatically.</p></div></div>
    <div class="card overview">
      <div><div class="big">${all.pct}%<small>covered</small></div><div class="muted small" style="margin-top:6px">${all.done} of ${all.total} topics</div></div>
      <div class="facts">${S.subjects.filter(s => allowed(s.id)).map(s => `<div><b>${prog(unitsOf(s.id)).pct}%</b>${SHORT[s.id]}</div>`).join('')}</div>
      <div class="strip-wrap">${strip()}</div>
    </div>
    ${S.subjects.filter(s => allowed(s.id)).map(s => { const p = prog(unitsOf(s.id)); return `
      <section class="section">
        <div class="section-title"><h2><span class="pill" style="background:${col(s.id)};color:var(--panel);border:0;margin-right:8px;font-weight:800">${SYM[s.id]}</span>${esc(s.name)}</h2><span class="small muted">${s.questions} questions, ${p.done}/${p.total} topics</span></div>
        <div class="card track-card">
          ${unitsOf(s.id).map(u => { const up = prog([u]); return `
            <details class="unit-track" data-u="${u.id}" ${open.has(u.id) ? 'open' : ''}>
              <summary><span>${esc(u.name)} <span class="small muted">${u.questions} Q</span></span>${bar(up.pct, col(s.id))}<span class="small muted num">${up.done}/${up.total}</span></summary>
              <div class="track-body">
                ${u.topics.map((t, i) => { const k = `${u.id}:${i}`; return `<label class="check ${S.progress[k] ? 'done' : ''}"><input type="checkbox" data-k="${k}" ${S.progress[k] ? 'checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}
                <a class="btn sm" style="margin-top:8px" href="#/unit/${u.id}">Open lectures, notes and practice</a>
              </div>
            </details>`; }).join('')}
        </div>
      </section>`; }).join('')}`);
  const y = scrollY;
  bindChecks($('#main'), () => { tracker(); scrollTo(0, y); });
}

// ---------- practice setup ----------
function practice(params) {
  const pre = new URLSearchParams(params || '');
  const total = S.units.reduce((n, u) => n + u.counts.mcqs, 0);
  shell('practice', `
    <div class="page-head"><div><h1>MCQ practice</h1><p>${total} questions in the bank. Marking follows the CEE: +1 for a correct answer, −0.25 for a wrong one, 0 if you skip.</p></div></div>
    <div class="grid admin2">
      <form class="card" id="pf">
        <h2>Custom test</h2>
        <p class="small muted">Choose a subject or a single unit and set your own length.</p>
        <label class="f">Subject<select name="subject" id="ps"><option value="">All my subjects</option>${S.subjects.filter(s => allowed(s.id)).map(s => `<option value="${s.id}" ${pre.get('subject') === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
        <label class="f">Unit<select name="unit" id="pu"></select></label>
        <div class="row" style="gap:12px;align-items:flex-start">
          <label class="f" style="flex:1">Questions<input name="count" type="number" min="1" max="200" value="20"></label>
          <label class="f" style="flex:1">Time limit (min)<input name="minutes" type="number" min="0" max="180" value="0" aria-describedby="tl"></label>
        </div>
        <p class="small muted" id="tl" style="margin-top:-6px">Use 0 for no time limit.</p>
        <button class="btn primary">Start test</button>
      </form>
      <div class="card">
        <h2>Full mock test</h2>
        <p class="muted">The same pattern as the real exam: each unit gets as many questions as the CEE gives it, up to 200 in total, with a 3-hour timer.${S.user.allowed.length < S.subjects.length ? ' Only your unlocked subjects are included.' : ''}</p>
        ${strip()}
        <button class="btn primary" id="mock" style="margin-top:20px">Start mock test</button>
      </div>
    </div>`);
  const fillUnits = () => {
    const sid = $('#ps').value;
    $('#pu').innerHTML = '<option value="">All units</option>' + S.units.filter(u => allowed(u.subject) && (!sid || u.subject === sid))
      .map(u => `<option value="${u.id}" ${pre.get('unit') === u.id ? 'selected' : ''}>${esc(u.name)} (${u.counts.mcqs})</option>`).join('');
  };
  if (pre.get('unit') && !pre.get('subject')) $('#ps').value = unitOf(pre.get('unit'))?.subject || '';
  fillUnits(); $('#ps').onchange = fillUnits;
  $('#pf').onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const qs = new URLSearchParams({ count: f.count }); if (f.unit) qs.set('unit', f.unit); else if (f.subject) qs.set('subject', f.subject);
    const scope = f.unit ? unitOf(f.unit).name : f.subject ? subjectOf(f.subject).name : 'Mixed practice';
    startQuiz('/api/quiz?' + qs, scope, (+f.minutes || 0) * 60);
  };
  $('#mock').onclick = () => startQuiz('/api/quiz?mode=mock', 'Full mock test', 3 * 3600);
}

async function startQuiz(url, scope, duration) {
  const r = await api('GET', url);
  if (!r.questions.length) return toast('No questions for that choice yet');
  S.quiz = { questions: r.questions, answers: {}, idx: 0, start: Date.now(), duration, scope, review: null };
  location.hash = '#/quiz';
}

// ---------- quiz ----------
let quizTimer;
function quizPage() {
  const Q = S.quiz;
  if (!Q) { location.hash = '#/practice'; return; }
  clearInterval(quizTimer);
  const reviewMap = Q.review ? Object.fromEntries(Q.review.map(r => [r.id, r])) : null;
  const q = Q.questions[Q.idx], u = unitOf(q.unitId);
  const chosen = Q.answers[q.id], rv = reviewMap?.[q.id];
  const answered = Object.values(Q.answers).filter(v => v !== null && v !== undefined).length;
  const isSkip = v => v === null || v === undefined;
  shell('practice', `
    ${crumbs(['#/practice', 'Practice'], [null, Q.scope])}
    ${Q.result ? resultBanner(Q.result) : ''}
    <div class="quiz-layout">
      <div class="card">
        <div class="row spread small muted"><span class="num">Question ${Q.idx + 1} of ${Q.questions.length}</span>
          <span class="row" style="gap:6px"><span class="pill" style="color:${col(u?.subject)}">${SYM[u?.subject] || ''}</span>${esc(u?.name || '')}</span></div>
        <p class="q-text">${esc(q.question)}</p>
        <div class="q-opts">${q.options.map((o, i) => {
          let cls = '';
          if (rv) cls = i === rv.answer ? 'right' : (i === rv.chosen ? 'wrong' : '');
          else if (chosen === i) cls = 'sel';
          return `<button class="opt ${cls}" data-i="${i}" ${rv ? 'disabled' : ''} aria-pressed="${chosen === i}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`;
        }).join('')}</div>
        ${rv ? `<div class="explain">${isSkip(rv.chosen) ? '<b>Skipped.</b> ' : rv.chosen === rv.answer ? '<b style="color:var(--ok)">Correct, +1.</b> ' : '<b style="color:var(--bad)">Wrong, −0.25.</b> '}${esc(rv.explanation || '')}</div>` : ''}
        <div class="row spread" style="margin-top:20px">
          <button class="btn" id="prev" ${Q.idx === 0 ? 'disabled' : ''}>Previous</button>
          ${!rv && !isSkip(chosen) ? '<button class="btn ghost" id="clear">Clear answer</button>' : ''}
          <button class="btn primary" id="next" ${Q.idx === Q.questions.length - 1 ? 'disabled' : ''}>Next</button>
        </div>
      </div>
      <aside class="card">
        ${Q.review ? `<h3>Review</h3><p class="small muted">Green is correct, red is wrong. Blank ones were skipped.</p>`
          : `<div class="row spread"><span class="small muted">${Q.duration ? 'Time left' : 'Time'}</span><span class="timer" id="tm"></span></div>
             <div style="margin:10px 0 4px">${bar(Math.round(answered / Q.questions.length * 100))}</div>
             <p class="small muted num">${answered} of ${Q.questions.length} answered</p>`}
        <div class="qnav" style="margin:12px 0 16px">${Q.questions.map((x, i) => {
          let cls = i === Q.idx ? 'cur ' : '';
          if (reviewMap) { const r = reviewMap[x.id]; cls += isSkip(r.chosen) ? '' : r.chosen === r.answer ? 'r-ok' : 'r-bad'; }
          else if (!isSkip(Q.answers[x.id])) cls += 'ans';
          return `<button data-j="${i}" class="${cls}" aria-label="Question ${i + 1}">${i + 1}</button>`;
        }).join('')}</div>
        ${Q.review ? `<a class="btn primary block" href="#/practice">Start a new test</a>` : `<button class="btn primary block" id="submit">Submit test</button>`}
      </aside>
    </div>`);
  const go = i => { Q.idx = i; quizPage(); scrollTo(0, 0); };
  $('#prev').onclick = () => go(Q.idx - 1);
  $('#next').onclick = () => go(Q.idx + 1);
  $$('.qnav button').forEach(b => b.onclick = () => go(+b.dataset.j));
  if (!Q.review) {
    $$('.opt').forEach(b => b.onclick = () => { Q.answers[q.id] = +b.dataset.i; quizPage(); });
    $('#clear') && ($('#clear').onclick = () => { delete Q.answers[q.id]; quizPage(); });
    $('#submit').onclick = () => {
      const left = Q.questions.length - answered;
      if (confirm(left ? `${left} question(s) are unanswered. Submit anyway?` : 'Submit your test?')) submitQuiz();
    };
    const tick = () => {
      const el = $('#tm'); if (!el) return clearInterval(quizTimer);
      const used = (Date.now() - Q.start) / 1000;
      if (Q.duration) {
        el.textContent = fmtTime(Q.duration - used);
        el.classList.toggle('low', Q.duration - used < 300);
        if (used >= Q.duration) { clearInterval(quizTimer); toast('Time is up. Submitting your test.'); submitQuiz(); }
      } else el.textContent = fmtTime(used);
    };
    tick(); quizTimer = setInterval(tick, 1000);
  }
}
function resultBanner(a) {
  const pct = a.total ? Math.round(a.correct / a.total * 100) : 0;
  return `<div class="card score">
    <div><div class="small muted">Your score</div><div class="big">${a.score}<small> / ${a.total}</small></div></div>
    <div class="facts">
      <div><b style="color:var(--ok)">${a.correct}</b>correct</div><div><b style="color:var(--bad)">${a.wrong}</b>wrong</div>
      <div><b>${a.skipped}</b>skipped</div><div><b>${pct}%</b>accuracy</div><div><b>${fmtTime(a.seconds)}</b>time taken</div>
    </div></div>`;
}
async function submitQuiz() {
  const Q = S.quiz; clearInterval(quizTimer);
  const answers = {}; Q.questions.forEach(q => answers[q.id] = Q.answers[q.id] ?? null);
  try {
    const r = await api('POST', '/api/quiz/submit', { answers, scope: Q.scope, seconds: Math.round((Date.now() - Q.start) / 1000) });
    Q.review = r.review; Q.result = r.attempt; Q.idx = 0; quizPage(); scrollTo(0, 0);
  } catch (e) { toast(e.message); }
}

// ---------- results ----------
async function results() {
  const { attempts } = await api('GET', '/api/stats');
  const agg = {};
  attempts.forEach(a => Object.entries(a.byUnit || {}).forEach(([k, v]) => { const x = (agg[k] ||= { c: 0, t: 0 }); x.c += v.c; x.t += v.t; }));
  const weak = Object.entries(agg).filter(([, v]) => v.t >= 3).map(([k, v]) => ({ u: unitOf(k), pct: Math.round(v.c / v.t * 100), t: v.t })).filter(x => x.u).sort((a, b) => a.pct - b.pct).slice(0, 6);
  shell('results', `
    <div class="page-head"><div><h1>My results</h1><p>Every test you've taken, plus the units where you lose the most marks.</p></div></div>
    ${weak.length ? `<section><div class="section-title"><h2>Units to revise</h2><span class="small muted">Lowest accuracy first</span></div>
      <div class="units">${weak.map(w => `
      <a class="card unit" href="#/unit/${w.u.id}" style="--c:${col(w.u.subject)}"><span class="idx">${SYM[w.u.subject]}</span><h3>${esc(w.u.name)}</h3><span class="q">${w.pct}%</span>
        <div class="meta"><span>${w.t} questions attempted</span></div>${bar(w.pct, col(w.u.subject))}</a>`).join('')}</div></section>` : ''}
    <section class="section">
      <div class="section-title"><h2>Test history</h2></div>
      ${attempts.length ? `<div class="card flush tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Test</th><th class="num">Score</th><th class="num">Correct</th><th class="num">Wrong</th><th class="num">Skipped</th><th class="num">Time</th></tr></thead><tbody>
        ${attempts.map(a => `<tr><td>${fmtDate(a.at)}</td><td>${esc(a.scope)}</td><td class="num"><b>${a.score}/${a.total}</b></td><td class="num">${a.correct}</td><td class="num">${a.wrong}</td><td class="num">${a.skipped}</td><td class="num">${fmtTime(a.seconds)}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty"><b>No tests yet</b>Take a practice test to see your scores here.<br><a class="btn primary" href="#/practice">Start practising</a></div>'}
    </section>`);
}

// ---------- account ----------
function account() {
  shell('', `<div class="page-head"><div><h1>Account</h1><p>${esc(S.user.name)}, ${esc(S.user.email)}</p></div></div>
    <div class="grid admin2">
      <form class="card" id="pw"><h2>Change password</h2>
        <label class="f">Current password<input type="password" name="current" required autocomplete="current-password"></label>
        <label class="f">New password<input type="password" name="next" minlength="6" required autocomplete="new-password"></label>
        <div class="err" id="pe" role="alert"></div><button class="btn primary">Change password</button></form>
      <div class="card"><h2>Appearance</h2><p class="small muted">Light, dark, or match your device's setting.</p>${themeSwitch()}</div>
    </div>`);
  $('#pw').onsubmit = async e => {
    e.preventDefault();
    try { await api('POST', '/api/auth/password', Object.fromEntries(new FormData(e.target))); toast('Password changed'); e.target.reset(); $('#pe').textContent = ''; }
    catch (err) { $('#pe').textContent = err.message; }
  };
}

// ---------- admin ----------
async function adminPage(tab = 'overview') {
  if (S.user.role !== 'admin') return notFound();
  const ov0 = await api('GET', '/api/admin/overview');
  const tabs = [['overview', 'grid', 'Overview'], ['videos', 'video', 'Lectures'], ['notes', 'note', 'Notes'], ['mcqs', 'mcq', 'MCQs'], ['users', 'users', 'Students' + (ov0.pending ? `<span class="count badge">${ov0.pending} waiting</span>` : '')]];
  shell('admin', `<div class="page-head"><div><h1>Admin panel</h1><p>Publish lectures, notes and questions, and manage student accounts.</p></div></div>
    <div class="tabs">${tabs.map(([k, i, l]) => `<button onclick="location.hash='#/admin/${k}'" class="${tab === k ? 'on' : ''}">${ic(i)}${l}</button>`).join('')}</div>
    <div id="adm"></div>`);
  const el = $('#adm');
  const refresh = async () => { await loadSyllabus(); adminPage(tab); };

  if (tab === 'overview') {
    const o = await api('GET', '/api/admin/overview');
    el.innerHTML = `<div class="grid g4">${[['Waiting for approval', o.pending], ['Students', o.students], ['Lectures', o.videos], ['Notes', o.notes], ['MCQs', o.mcqs], ['Tests taken', o.attempts]]
      .map(([l, v]) => `<div class="card stat"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      <section class="section"><div class="section-title"><h2>Content by unit</h2><span class="small muted"><span class="warn">Red</span>: no lectures. <span class="low">Amber</span>: fewer MCQs than the unit's CEE share.</span></div>
      <div class="card flush tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th>Unit</th><th class="num">CEE Q</th><th class="num">Lectures</th><th class="num">Notes</th><th class="num">MCQs</th></tr></thead><tbody>
      ${S.units.map(u => `<tr><td><span class="pill" style="color:${col(u.subject)}">${SYM[u.subject]}</span></td><td><a href="#/unit/${u.id}">${esc(u.name)}</a></td><td class="num">${u.questions}</td>
        <td class="num ${!u.counts.videos ? 'warn' : ''}">${u.counts.videos}</td><td class="num">${u.counts.notes}</td><td class="num ${u.counts.mcqs < u.questions ? 'low' : ''}">${u.counts.mcqs}</td></tr>`).join('')}
      </tbody></table></div></section>`;
  }

  if (tab === 'videos') {
    const list = await api('GET', '/api/admin/videos');
    el.innerHTML = `<div class="grid admin2">
      <form class="card" id="vf"><h2>Add a lecture</h2>
        <p class="small muted">Unlisted YouTube videos work too, so students can watch them here without them appearing on your public channel.</p>
        <label class="f">Unit<select name="unitId" required><option value="">Choose a unit</option>${unitOptions()}</select></label>
        <label class="f">YouTube link<input name="url" required placeholder="https://youtu.be/…"></label>
        <div id="vprev"></div>
        <label class="f">Title<input name="title" required placeholder="Projectile motion, part 1"></label>
        <label class="f">Description (optional)<textarea name="description" style="min-height:70px"></textarea></label>
        <label class="f">Position in unit<input name="order" type="number" value="0"></label>
        <div class="err" id="ve" role="alert"></div><button class="btn primary">Add lecture</button>
      </form>
      <div class="card flush"><div class="card-head"><h2>All lectures</h2><span class="pill">${list.length}</span></div>${list.length ? list.map(v => `
        <div class="list-row"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:14px;min-width:0"><img src="https://i.ytimg.com/vi/${v.youtubeId}/default.jpg" alt="" style="width:96px;border-radius:6px;flex:none;aspect-ratio:4/3;object-fit:cover;background:var(--sunk)">
        <div style="min-width:0"><b>${esc(v.title)}</b><div class="small muted">${esc(SHORT[unitOf(v.unitId)?.subject] || '')}, ${esc(unitOf(v.unitId)?.name || '')}</div></div></div>
        <button class="btn sm danger" data-del="${v.id}">Delete</button></div>`).join('') : '<div class="list-row muted">Lectures you add will be listed here.</div>'}</div></div>`;
    const ytId = s => (s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/) || [])[1];
    $('[name=url]', el).oninput = e => { const id = ytId(e.target.value.trim()); $('#vprev').innerHTML = id ? `<div class="yt" style="margin:-4px 0 14px"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="Video preview"></div>` : ''; };
    $('#vf').onsubmit = async e => {
      e.preventDefault();
      try { await api('POST', '/api/admin/videos', Object.fromEntries(new FormData(e.target))); toast('Lecture added'); refresh(); }
      catch (err) { $('#ve').textContent = err.message; }
    };
    $$('[data-del]', el).forEach(b => b.onclick = async () => { if (confirm('Delete this lecture?')) { await api('DELETE', '/api/admin/videos/' + b.dataset.del); toast('Lecture deleted'); refresh(); } });
  }

  if (tab === 'notes') {
    const list = await api('GET', '/api/admin/notes');
    el.innerHTML = `<div class="grid admin2">
      <form class="card" id="nf"><h2>Add notes</h2>
        <label class="f">Unit<select name="unitId" required><option value="">Choose a unit</option>${unitOptions()}</select></label>
        <label class="f">Title<input name="title" required placeholder="Kinematics: key formulas"></label>
        <label class="f">Notes<textarea name="content" style="min-height:200px" placeholder="# Key formulas&#10;- v = u + at&#10;- s = ut + ½at²"></textarea></label>
        <p class="small muted" style="margin-top:-8px">Use # for headings, **text** for bold and - for lists.</p>
        <label class="f">Attach a PDF or image (optional, up to 25 MB)<input type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.webp"></label>
        <div class="err" id="ne" role="alert"></div><button class="btn primary">Save notes</button>
      </form>
      <div class="card flush"><div class="card-head"><h2>All notes</h2><span class="pill">${list.length}</span></div>${list.length ? list.map(n => `
        <div class="list-row"><div style="min-width:0"><b>${esc(n.title)}</b>${n.file ? ` <span class="muted">${ic('clip')}</span>` : ''}<div class="small muted">${esc(unitOf(n.unitId)?.name || '')}, ${fmtDate(n.createdAt)}</div></div>
        <button class="btn sm danger" data-del="${n.id}">Delete</button></div>`).join('') : '<div class="list-row muted">Notes you add will be listed here.</div>'}</div></div>`;
    $('#nf').onsubmit = async e => {
      e.preventDefault();
      try { await api('POST', '/api/admin/notes', new FormData(e.target)); toast('Notes saved'); refresh(); }
      catch (err) { $('#ne').textContent = err.message; }
    };
    $$('[data-del]', el).forEach(b => b.onclick = async () => { if (confirm('Delete these notes?')) { await api('DELETE', '/api/admin/notes/' + b.dataset.del); toast('Notes deleted'); refresh(); } });
  }

  if (tab === 'mcqs') {
    let filter = ''; try { filter = sessionStorage.getItem('mcqFilter') || ''; } catch {}
    const list = await api('GET', '/api/admin/mcqs' + (filter ? '?unit=' + filter : ''));
    el.innerHTML = `<div class="grid admin2">
      <div class="stack">
        <form class="card" id="mf"><h2>Add a question</h2>
          <label class="f">Unit<select name="unitId" required><option value="">Choose a unit</option>${unitOptions(filter)}</select></label>
          <label class="f">Question<textarea name="question" required style="min-height:80px"></textarea></label>
          ${[0, 1, 2, 3].map(i => `<label class="f">Option ${'ABCD'[i]}<input name="o${i}" required></label>`).join('')}
          <label class="f">Correct answer<select name="answer">${[0, 1, 2, 3].map(i => `<option value="${i}">${'ABCD'[i]}</option>`).join('')}</select></label>
          <label class="f">Explanation (shown after the test)<textarea name="explanation" style="min-height:60px"></textarea></label>
          <div class="err" id="me" role="alert"></div><button class="btn primary">Add question</button>
        </form>
        <form class="card" id="bf"><h2>Import many questions</h2>
          <p class="small muted">Paste rows from Excel or a CSV file with the columns <code>question, A, B, C, D, answer, explanation</code>. Write the answer as A, B, C or D. A JSON array also works.</p>
          <label class="f">Unit for these questions<select name="unitId"><option value="">Choose a unit</option>${unitOptions(filter)}</select></label>
          <label class="f">Rows<textarea name="data" style="min-height:160px" placeholder='"SI unit of force is:",Joule,Newton,Watt,Pascal,B,"F = ma"'></textarea></label>
          <div class="err" id="be" role="alert"></div><button class="btn primary">Import questions</button>
        </form>
      </div>
      <div class="card flush"><div class="card-head"><h2>Question bank <span class="pill">${list.length}</span></h2>
        <select class="input" id="mfil" style="width:auto;max-width:100%;margin:0" aria-label="Filter by unit"><option value="">All units</option>${unitOptions(filter)}</select></div>
        ${list.slice(0, 300).map(q => `<div class="list-row"><div style="min-width:0"><b>${esc(q.question)}</b>
          <div class="opts">${q.options.map((o, i) => `<span class="${i === q.answer ? 'ok' : ''}">${'ABCD'[i]}. ${esc(o)}</span>`).join('')}</div>
          <div class="small muted" style="margin-top:4px">${esc(unitOf(q.unitId)?.name || '')}</div></div>
          <button class="btn sm danger" data-del="${q.id}">Delete</button></div>`).join('') || '<div class="list-row muted">No questions in this unit yet.</div>'}
        ${list.length > 300 ? '<div class="list-row small muted">Showing the latest 300. Filter by unit to see the rest.</div>' : ''}</div></div>`;
    $('#mfil').onchange = e => { try { sessionStorage.setItem('mcqFilter', e.target.value); } catch {} adminPage('mcqs'); };
    $('#mf').onsubmit = async e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      try {
        await api('POST', '/api/admin/mcqs', { unitId: f.unitId, question: f.question, options: [f.o0, f.o1, f.o2, f.o3], answer: +f.answer, explanation: f.explanation });
        toast('Question added'); try { sessionStorage.setItem('mcqFilter', f.unitId); } catch {} refresh();
      } catch (err) { $('#me').textContent = err.message; }
    };
    $('#bf').onsubmit = async e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      let items;
      try {
        const t = f.data.trim();
        if (t.startsWith('[')) items = JSON.parse(t);
        else items = parseCSV(t).filter(r => r.length >= 6 && !/^question$/i.test(r[0].trim()))
          .map(r => ({ question: r[0], options: r.slice(1, 5), answer: r[5], explanation: r[6] || '' }));
        if (!items.length) throw new Error('No rows found. Each row needs a question, 4 options and an answer.');
        const r = await api('POST', '/api/admin/mcqs/bulk', { unitId: f.unitId, items });
        toast(`Imported ${r.added} question(s)`);
        if (r.errors.length) alert('Some rows were skipped:\n' + r.errors.slice(0, 20).join('\n'));
        refresh();
      } catch (err) { $('#be').textContent = err.message; }
    };
    $$('[data-del]', el).forEach(b => b.onclick = async () => { if (confirm('Delete this question?')) { await api('DELETE', '/api/admin/mcqs/' + b.dataset.del); toast('Question deleted'); refresh(); } });
  }

  if (tab === 'users') {
    const list = await api('GET', '/api/admin/users');
    const students = list.filter(u => u.role === 'student');
    const pending = students.filter(u => !u.approved && u.active);
    const others = list.filter(u => !pending.includes(u));
    const status = u => !u.active ? '<span class="pill st-off">Disabled</span>' : u.role === 'admin' ? '<span class="pill st-admin">Admin</span>'
      : !u.approved ? '<span class="pill st-wait">Waiting</span>' : u.expired ? '<span class="pill st-off">Expired</span>' : '<span class="pill st-ok">Active</span>';
    el.innerHTML = `<div class="stack">
      <div class="card flush">
        <div class="card-head"><h2>Waiting for approval</h2><span class="pill ${pending.length ? 'st-wait' : ''}">${pending.length}</span></div>
        ${pending.length ? pending.map(u => `<div class="list-row">
          <div style="min-width:0"><b>${esc(u.name)}</b><div class="small muted">${esc(u.email)}${u.phone ? `, ${esc(u.phone)}` : ''}</div><div class="small muted">Signed up ${fmtDate(u.createdAt)}</div></div>
          <div class="row" style="gap:6px;justify-content:flex-end">
            <button class="btn sm primary" data-quick="${u.id}">Approve all subjects</button>
            <button class="btn sm" data-edit="${u.id}">Choose subjects</button>
            <button class="btn sm danger" data-del="${u.id}">Reject</button>
          </div></div>`).join('') : '<div class="list-row muted">No one is waiting. New sign-ups appear here and can\'t open anything until you approve them.</div>'}
      </div>
      <div class="card flush">
        <div class="card-head"><h2>All users</h2><span class="pill">${others.length}</span></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Status</th><th>Access</th><th>Expires</th><th>Device</th><th class="num">Syllabus</th><th class="num">Tests</th><th class="num">Average</th><th></th></tr></thead><tbody>
        ${others.map(u => `<tr><td><b>${esc(u.name)}</b><br><span class="small muted">${esc(u.email)}${u.phone ? `, ${esc(u.phone)}` : ''}</span></td>
          <td>${status(u)}</td><td class="small">${u.role === 'admin' ? 'Everything' : esc(accessLabel(u))}</td>
          <td class="small">${u.role === 'admin' ? '–' : u.expiresAt ? fmtDate(u.expiresAt) : 'Never'}</td>
          <td class="small">${u.device ? `${esc(u.device.name)}<br><span class="muted">active ${fmtDate(u.device.lastSeen)}</span>` : '<span class="muted">Not logged in</span>'}</td>
          <td class="num">${Math.round(u.topicsDone / u.totalTopics * 100)}%</td><td class="num">${u.tests}</td><td class="num">${u.avg != null ? u.avg + '%' : '–'}</td>
          <td>${u.id === S.user.id ? '<span class="small muted">You</span>' : `<div class="row" style="flex-wrap:nowrap;gap:6px">
            ${u.role === 'student' ? `<button class="btn sm primary" data-edit="${u.id}">Access</button>` : ''}
            <details class="more"><summary class="btn sm">More</summary><div class="menu card">
              <button data-role="${u.id}" data-to="${u.role === 'admin' ? 'student' : 'admin'}">${u.role === 'admin' ? 'Make student' : 'Make admin'}</button>
              <button data-act="${u.id}" data-to="${!u.active}">${u.active ? 'Disable account' : 'Enable account'}</button>
              ${u.device && u.role === 'student' ? `<button data-reset="${u.id}">Reset device</button>` : ''}
              <button data-pw="${u.id}">Reset password</button>
              <button class="danger" data-del="${u.id}">Delete user</button>
            </div></details></div>`}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <form class="card" id="uf"><h2>Add a student yourself</h2>
        <p class="small muted">Accounts you create here are approved straight away with the access you choose.</p>
        <div class="row" style="align-items:flex-end;gap:12px">
          <label class="f" style="flex:1;min-width:160px;margin:0">Name<input name="name" required></label>
          <label class="f" style="flex:1;min-width:180px;margin:0">Email<input name="email" type="email" required></label>
          <label class="f" style="flex:1;min-width:130px;margin:0">Phone<input name="phone" type="tel"></label>
          <label class="f" style="flex:1;min-width:140px;margin:0">Password<input name="password" required minlength="6"></label>
          <label class="f" style="margin:0">Role<select name="role"><option value="student">Student</option><option value="admin">Admin</option></select></label>
        </div>
        <div style="margin-top:14px">${accessFields({ access: ['all'] })}</div>
        <div class="err" id="ue" role="alert"></div><button class="btn primary">Add user</button>
      </form>
    </div>
    <dialog id="accDlg" class="dlg"></dialog>`;
    bindAccessFields($('#uf'));
    $('#uf').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target);
      const body = Object.fromEntries(f); body.access = readAccess(e.target);
      try { await api('POST', '/api/admin/users', body); toast('User added'); refresh(); } catch (err) { $('#ue').textContent = err.message; }
    };
    $$('[data-quick]', el).forEach(b => b.onclick = async () => {
      try { await api('PATCH', '/api/admin/users/' + b.dataset.quick, { approved: true, access: ['all'] }); toast('Approved with access to all subjects'); refresh(); } catch (e) { toast(e.message); }
    });
    $$('[data-edit]', el).forEach(b => b.onclick = () => openAccess(list.find(u => u.id === b.dataset.edit), refresh));
    $$('[data-role]', el).forEach(b => b.onclick = async () => { try { await api('PATCH', '/api/admin/users/' + b.dataset.role, { role: b.dataset.to }); toast('Role changed'); refresh(); } catch (e) { toast(e.message); } });
    $$('[data-act]', el).forEach(b => b.onclick = async () => { await api('PATCH', '/api/admin/users/' + b.dataset.act, { active: b.dataset.to === 'true' }); toast(b.dataset.to === 'true' ? 'Account enabled' : 'Account disabled'); refresh(); });
    $$('[data-pw]', el).forEach(b => b.onclick = async () => { const p = prompt('New password (at least 6 characters). This also logs the student out of their device:'); if (p) { try { await api('PATCH', '/api/admin/users/' + b.dataset.pw, { password: p }); toast('Password reset'); refresh(); } catch (e) { toast(e.message); } } });
    $$('[data-reset]', el).forEach(b => b.onclick = async () => {
      const u = list.find(x => x.id === b.dataset.reset);
      if (!confirm(`Log ${u.name} out of ${u.device.name}? They can then log in on a new device.`)) return;
      try { await api('PATCH', '/api/admin/users/' + u.id, { resetDevice: true }); toast('Device reset'); refresh(); } catch (e) { toast(e.message); }
    });
    $$('[data-del]', el).forEach(b => b.onclick = async () => { if (confirm('Delete this account and all its progress?')) { await api('DELETE', '/api/admin/users/' + b.dataset.del); toast('Account deleted'); refresh(); } });
  }
}

// ---------- access editor ----------
function accessFields(u) {
  const all = (u.access || []).includes('all');
  const exp = u.expiresAt ? new Date(u.expiresAt).toISOString().slice(0, 10) : '';
  return `<fieldset class="access"><legend>Subjects this student can open</legend>
    <label class="check"><input type="checkbox" name="acc-all" ${all ? 'checked' : ''}><span><b>All subjects</b></span></label>
    <div class="acc-list">${S.subjects.map(s => `<label class="check"><input type="checkbox" name="acc" value="${s.id}" ${all || (u.access || []).includes(s.id) ? 'checked' : ''}><span><span class="pill" style="color:${col(s.id)}">${SYM[s.id]}</span> ${esc(s.name)}</span></label>`).join('')}</div>
    <label class="f" style="margin:12px 0 0;max-width:240px">Access ends on (optional)<input type="date" name="expiresAt" value="${exp}"></label>
    <p class="small muted" style="margin:6px 0 0">Leave the date empty for access with no end date.</p>
  </fieldset>`;
}
function bindAccessFields(root) {
  const allBox = $('[name=acc-all]', root), boxes = $$('[name=acc]', root);
  allBox.onchange = () => boxes.forEach(b => b.checked = allBox.checked);
  boxes.forEach(b => b.onchange = () => { allBox.checked = boxes.every(x => x.checked); });
}
function readAccess(root) {
  if ($('[name=acc-all]', root).checked) return ['all'];
  return $$('[name=acc]:checked', root).map(b => b.value);
}
function openAccess(u, done) {
  const dlg = $('#accDlg');
  dlg.innerHTML = `<form method="dialog" id="accForm">
    <h2>${u.approved ? 'Edit access' : 'Approve student'}</h2>
    <p class="small muted">${esc(u.name)}, ${esc(u.email)}${u.phone ? `, ${esc(u.phone)}` : ''}</p>
    ${accessFields(u)}
    <div class="err" id="ae" role="alert"></div>
    <div class="row spread" style="margin-top:8px">
      ${u.approved ? '<button type="button" class="btn danger" id="revoke">Remove all access</button>' : '<span></span>'}
      <div class="row"><button type="button" class="btn" id="cancel">Cancel</button><button class="btn primary">${u.approved ? 'Save access' : 'Approve'}</button></div>
    </div></form>`;
  bindAccessFields(dlg);
  $('#cancel', dlg).onclick = () => dlg.close();
  $('#revoke', dlg) && ($('#revoke', dlg).onclick = async () => {
    if (!confirm(`Remove all access for ${u.name}? They'll see the waiting screen until you approve them again.`)) return;
    await api('PATCH', '/api/admin/users/' + u.id, { approved: false, access: [] }); dlg.close(); toast('Access removed'); done();
  });
  $('#accForm', dlg).onsubmit = async e => {
    e.preventDefault();
    const access = readAccess(dlg);
    if (!access.length) { $('#ae', dlg).textContent = 'Choose at least one subject, or use Remove all access.'; return; }
    try {
      await api('PATCH', '/api/admin/users/' + u.id, { approved: true, access, expiresAt: $('[name=expiresAt]', dlg).value || null });
      dlg.close(); toast(u.approved ? 'Access saved' : 'Student approved'); done();
    } catch (err) { $('#ae', dlg).textContent = err.message; }
  };
  dlg.showModal();
}

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

function notFound() { shell('', '<div class="empty"><b>This page doesn\'t exist</b>It may have been moved or deleted.<br><a class="btn" href="#/">Go to dashboard</a></div>'); }

// ---------- boot & router ----------
async function refreshMe() { try { S.user = (await api('GET', '/api/auth/me')).user; } catch {} }
function lockedBox(name) {
  return `<div class="empty locked-box">${ic('lock')}<b>${esc(name)} is locked</b>Your institute hasn't given you access to this subject yet. Ask them to unlock it from the admin panel.</div>`;
}
function pendingPage() {
  const exp = S.user.approved && S.user.expired;
  $('#app').innerHTML = `<div class="pending">
    <div class="row spread" style="width:100%;max-width:520px"><a class="logo" href="#/"><i>${ic('plus')}</i><span>CEE Hub<small>MECEE-BL preparation</small></span></a>${themeSwitch()}</div>
    <div class="card pending-card">
      <span class="pending-ic">${ic(exp ? 'lock' : 'clock')}</span>
      <h1>${exp ? 'Your access has ended' : 'Waiting for approval'}</h1>
      <p class="muted">${exp ? `Your access ended on ${fmtDate(S.user.expiresAt)}. Contact your institute to renew it.`
        : 'Your account has been created. Your institute will approve it and choose which subjects you can open. You can then watch lectures, read notes and take tests.'}</p>
      <dl class="kv"><dt>Name</dt><dd>${esc(S.user.name)}</dd><dt>Email</dt><dd>${esc(S.user.email)}</dd>${S.user.phone ? `<dt>Phone</dt><dd>${esc(S.user.phone)}</dd>` : ''}</dl>
      <p class="small muted">Give these details to your institute so they can find your account.</p>
      <div class="row"><button class="btn primary" id="recheck">Check again</button><button class="btn" id="lo">Log out</button></div>
    </div></div>`;
  $('#recheck').onclick = async () => { await refreshMe(); if (canUse()) { await loadAll(); toast('Your account is approved'); location.hash = '#/'; route(); } else toast('Not approved yet'); };
  $('#lo').onclick = async () => { await api('POST', '/api/auth/logout'); S.user = null; location.hash = '#/login'; };
}

async function loadSyllabus() { const d = await api('GET', '/api/syllabus'); S.subjects = d.subjects; S.units = d.units; }
async function loadAll() {
  const [, p] = await Promise.all([loadSyllabus(), api('GET', '/api/progress')]);
  S.progress = p.topics; S.watched = p.watched;
}

async function route() {
  const h = location.hash || '#/';
  const [path, qs] = h.slice(1).split('?');
  if (!S.user && !['/login', '/register'].includes(path)) { location.hash = '#/login'; return; }
  if (S.user && ['/login', '/register'].includes(path)) { location.hash = '#/'; return; }
  if (path !== '/quiz') clearInterval(quizTimer);
  if (S.user && !canUse() && path !== '/account') return pendingPage();
  let m;
  try {
    if (path === '/login') return authPage('login');
    if (path === '/register') return authPage('register');
    if (path === '/' || path === '') return await dashboard();
    if ((m = path.match(/^\/subject\/([\w-]+)$/))) { await loadSyllabus(); return subjectPage(m[1]); }
    if ((m = path.match(/^\/unit\/([\w-]+)$/))) return await unitPage(m[1]);
    if (path === '/tracker') return tracker();
    if (path === '/practice') { await loadSyllabus(); return practice(qs); }
    if (path === '/quiz') return quizPage();
    if (path === '/results') return await results();
    if (path === '/account') return account();
    if ((m = path.match(/^\/admin(?:\/(\w+))?$/))) return await adminPage(m[1]);
    notFound();
  } catch (e) { toast(e.message); }
}

window.addEventListener('hashchange', () => { document.querySelector('.scrim')?.remove(); route(); });
window.addEventListener('beforeunload', e => { if (S.quiz && !S.quiz.review && location.hash === '#/quiz') { e.preventDefault(); e.returnValue = ''; } });

(async () => {
  S.config = await fetch('/api/config').then(r => r.json()).catch(() => ({}));
  try { S.user = (await api('GET', '/api/auth/me')).user; await loadSyllabus(); if (canUse()) await loadAll(); } catch { S.user = null; }
  route();
})();
