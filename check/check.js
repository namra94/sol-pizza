// npm run check (from the repo's root): everything that keeps sol.pizza right.
//   1. both builds: the full one (every page, noindex) and the public one, each with
//      its own checks (wine counts, job data, share cards, languages, gates; the
//      public one also checks every link)
//   2. the back office's message: the purchase request as the Worker writes it for
//      Google Chat, that nothing a person types makes a mention or a link in it, and
//      that a failed post never shows the webhook's address (backoffice.js; no browser)
//   3. the forms that save what people send, the newsletter's and the application form:
//      the Worker's own code against a real SQLite database: what it refuses, that a
//      sign-up or an application sent twice is kept once, the CV's size and kind, the
//      closing time, that no password opens another section, the nightly deletion, that
//      nothing typed reaches a log or Google Chat, and that wrangler.jsonc binds what the
//      forms need (forms.js; no browser)
//   4. behaviour: languages, cookies, header, phone bar, events, the Reservations page
//      and its booking frame, the newsletter's form, the window for applying, and that
//      no two lines sit together on any page (behaviour.js)
//   5. events: the site built twice more, in a copy, with a test Eclipse edition: the home
//      page's block and the links to Events come with one that is coming up, and go with
//      its last night, in the browser at once and from the next build (events.js)
//   6. accessibility: axe on every page in both languages, and on an open role's page
//      with the window for applying open (axe.js)
//   with a URL (npm run check -- https://…): behaviour and axe there too,
//   Lighthouse against the budgets (lighthouse.js), and every photo in
//   build/media.json loading from R2 and through Cloudflare (media.js)
//   7. screenshots at 360, 390, 768, 1,024 and 1,440 px in both languages, of the URL
//      or of dist/ (screens.js; out/screens/index.html)
// The public build is left in dist/ at the end. Nothing here is committed: reports go
// to check/out/. First time: npm --prefix check ci (and, outside Claude's cloud,
// npx --prefix check playwright install chromium).
const {spawnSync} = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const url = process.argv[2];
const steps = [
  ['full build', 'python3', ['build/gen.py', '--full'], ROOT],
  ['public build', 'python3', ['build/gen.py', '--public'], ROOT],
  ['the back office’s message', 'node', ['backoffice.js'], __dirname],
  ['the forms that save what people send', 'node', ['forms.js'], __dirname],
  ['behaviour', 'node', ['behaviour.js'], __dirname],
  ['events, with a test edition', 'node', ['events.js'], __dirname],
  ['accessibility', 'node', ['axe.js'], __dirname],
];
if (url) {
  steps.push(['behaviour at ' + url, 'node', ['behaviour.js', url], __dirname],
             ['accessibility at ' + url, 'node', ['axe.js', url], __dirname],
             ['Lighthouse at ' + url, 'node', ['lighthouse.js', url], __dirname],
             ['photos online', 'node', ['media.js'], __dirname]);
}
// screenshots at five widths in both languages: of the URL if there is one, else of dist/
steps.push(['screenshots' + (url ? ' of ' + url : ''), 'node', ['screens.js'].concat(url ? [url] : []), __dirname]);
const results = [];
for (const [name, cmd, args, cwd] of steps) {
  console.log('\n== ' + name);
  const r = spawnSync(cmd, args, {cwd, stdio: 'inherit'});
  results.push([name, r.status === 0]);
  if (r.status !== 0 && name.endsWith('build')) break;      // nothing to check without a build
}
console.log('\n' + results.map(([n, good]) => (good ? 'ok    ' : 'FAIL  ') + n).join('\n'));
process.exit(results.every(([, good]) => good) && results.length === steps.length ? 0 : 1);
