// Tiny JSON-file database. No native modules, so it installs anywhere (Windows, Mac, Linux, Render, Railway).
// Writes are atomic (temp file + rename). Fine for a coaching hub with thousands of students;
// swap for Postgres/MongoDB later if you outgrow it.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'db.json');

const empty = { users: [], videos: [], notes: [], mcqs: [], progress: {}, attempts: [], watched: {} };
let state;

function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(FILE)) {
    state = { ...empty, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) };
  } else {
    state = JSON.parse(JSON.stringify(empty));
  }
  return state;
}

let timer = null;
function save() {
  clearTimeout(timer);
  timer = setTimeout(flush, 50);
}
function flush() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 1));
  fs.renameSync(tmp, FILE);
}

const id = () => crypto.randomBytes(8).toString('hex');

module.exports = { load, save, flush, id, get data() { return state; }, DATA_DIR };
