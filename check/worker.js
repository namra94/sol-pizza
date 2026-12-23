// The Worker's own code (worker/index.js and what it imports), for a check to ask it
// something here, with no server:
//   const {load, d1, r2} = require('./worker.js');
//   const worker = await load();                 // worker.fetch(request, env, ctx), worker.scheduled(…)
//   const guard = await load('guard.js');        // any one file of worker/, with its exports
// The Worker's files are modules and this folder's scripts aren't, so each is loaded from
// its text, as a data: address, with every import in it pointed at the text of the file
// it names: another file of worker/, or a JSON file (build/jobs-data.json), which
// becomes a module whose default is the data. The same text gives the same address, so
// two files that import a third share it, as they do in the Worker. Only a line that
// begins an import or an export is rewritten: these files' comments explain a good deal,
// and one that quoted an import would otherwise be read as one.
// load(name, {fresh: true}) gives a copy of its own: worker/index.js remembers which
// databases it has made its tables in, and a check that starts with an empty database
// needs a Worker that hasn't seen one.
// load(name, {data: {'build/jobs-data.json': {…}}}) gives the Worker that data in place
// of the file's (the path from the repo's root): a round of roles that close when the
// check says, whatever this month's round is.
// d1() is a real SQLite database (node:sqlite, in memory) behind the part of
// Cloudflare D1's interface the Worker uses, so what the Worker asks of its database
// here is what SQLite makes of it, not what a stand-in was written to answer.
// r2() is a bucket in memory behind the part of Cloudflare R2's the Worker uses (the
// CVs): put, get, delete and list.
const fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WORKER = path.join(ROOT, 'worker');
const data = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
let copies = 0;

// A file of the Worker as a data: address, its imports pointed at theirs. given: data
// to use in place of a JSON file's own, by the file's path from the repo's root.
function address(file, salt, given) {
  const source = fs.readFileSync(file, 'utf8').replace(
    /^(\s*(?:import|export)\b[^'";]*?\bfrom\s*)(['"])(\.{1,2}\/[^'"]+)\2(\s*with\s*\{[^}]*\})?/gm, (whole, from, quote, relative) => {
      const target = path.resolve(path.dirname(file), relative);
      if (!relative.endsWith('.json')) return from + JSON.stringify(address(target, 0, given));
      const name = path.relative(ROOT, target).split(path.sep).join('/');
      const json = Object.hasOwn(given, name) ? JSON.stringify(given[name]) : fs.readFileSync(target, 'utf8').trim();
      return from + JSON.stringify(data('export default ' + json + ';'));
    });
  return data(salt ? source + '\n// copy ' + salt + '\n' : source);
}

async function load(name = 'index.js', {fresh = false, data: given = {}} = {}) {
  const module = await import(address(path.join(WORKER, name), fresh ? ++copies : 0, given));
  return name === 'index.js' ? module.default : module;
}

// Cloudflare D1, as far as the Worker uses it, over a real SQLite database:
// prepare(sql).bind(…).first() / .all() / .run(), and batch([…]), which is all of it or
// none. However a statement is run, it gives its rows (a SELECT's, or what RETURNING
// hands back) and how many rows it changed, as D1 does. As in D1, true and false are
// kept as 1 and 0, a whole number is an INTEGER, and a value that isn't there
// (undefined) is refused. sqlite is the database itself, for a check to look inside.
function d1() {
  const {DatabaseSync} = require('node:sqlite');
  const sqlite = new DatabaseSync(':memory:');
  const value = v => {
    if (v === undefined) throw new TypeError('D1_TYPE_ERROR: Type \'undefined\' not supported for value \'undefined\'');
    if (typeof v === 'boolean') return BigInt(Number(v));
    return typeof v === 'number' && Number.isInteger(v) ? BigInt(v) : v;
  };
  const number = sql => Number(sqlite.prepare(sql).get().n);
  const go = (sql, args) => {
    const before = number('SELECT total_changes() AS n');
    const results = sqlite.prepare(sql).all(...args).map(row => ({...row}));
    return {success: true, results, meta: {changes: number('SELECT total_changes() AS n') - before, last_row_id: number('SELECT last_insert_rowid() AS n')}};
  };
  const prepare = sql => {
    const statement = args => ({
      bind: (...next) => statement(next.map(value)),
      first: async column => {
        const row = go(sql, args).results[0];
        return row === undefined ? null : column === undefined ? row : row[column];
      },
      all: async () => go(sql, args),
      run: async () => go(sql, args),
      now: () => go(sql, args),               // for batch()
    });
    return statement([]);
  };
  const batch = async statements => {
    sqlite.exec('BEGIN');
    try {
      const out = statements.map(st => st.now());
      sqlite.exec('COMMIT');
      return out;
    } catch (err) {
      sqlite.exec('ROLLBACK');
      throw err;
    }
  };
  return {prepare, batch, sqlite};
}

// Cloudflare R2, as far as the Worker uses it, in memory: put, get, delete (one name or
// several) and list. files is what it holds, for a check to look inside; broken makes
// every call fail, with an error whose own sentence names the file.
function r2() {
  const files = new Map();
  const b = {
    files, broken: false,
    reach(what) { if (b.broken) throw new Error('R2: could not reach the bucket for ' + what + ' (10001)'); },
    async put(key, value, options = {}) {
      b.reach(key);
      files.set(key, {bytes: new Uint8Array(value), type: (options.httpMetadata || {}).contentType || '', uploaded: new Date(Date.now())});
    },
    async get(key) {
      b.reach(key);
      const f = files.get(key);
      return f ? {body: new Blob([f.bytes]).stream(), size: f.bytes.length} : null;
    },
    async delete(keys) {
      b.reach(keys);
      for (const key of [].concat(keys)) files.delete(key);
    },
    async list({limit = 1000, cursor} = {}) {
      b.reach('its list');
      const all = [...files.keys()].sort(), from = Number(cursor) || 0, more = from + limit < all.length;
      return {objects: all.slice(from, from + limit).map(key => ({key, size: files.get(key).bytes.length, uploaded: files.get(key).uploaded})),
        truncated: more, cursor: more ? String(from + limit) : undefined};
    },
  };
  return b;
}

module.exports = {load, d1, r2};
