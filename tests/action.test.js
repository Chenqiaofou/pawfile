// The whole run, against a small GitHub made of a few objects.
import test from 'node:test';
import assert from 'node:assert/strict';
import { github } from './github.js';
import { hasPet, readable, readmeLine } from '../src/home.js';

const T0 = Date.parse('2026-06-15T12:00:00Z'), HOUR = 36e5, DAY = 864e5;

test('first day: two pictures, a diary, and one line on top of the README', async () => {
  const G = github(), r = await G.run(T0);
  assert.equal(r.ok, true); assert.equal(r.scene, 'arrive');
  assert.deepEqual(Object.keys(G.branch).sort(), ['README.md', 'pet-dark.svg', 'pet-light.svg', 'pet.json']);
  assert.equal(G.readme, `${readmeLine('mia/mia')}\n\n# Hello`); assert.equal(G.commits, 1);
  assert.match(r.summary, /top of your README/); assert.match(r.summary, /README 的最上面/);
  assert.ok(G.parents.every(n => n === 0), 'the branch never grows a history');
});

test('later: it lives with what happens, and does not save when nothing changed', async () => {
  const G = github(); await G.run(T0);
  const r = await G.run(T0 + DAY, {}); G.days = {}; assert.equal(r.scene, 'idle');
  G.days = { '2026-06-16': 5, '2026-06-15': 3 }; const before = G.parents.length;
  assert.equal((await G.run(T0 + DAY)).scene, 'dinner'); assert.equal(G.parents.length, before + 1);
  assert.equal((await G.run(T0 + DAY + HOUR)).saved, false); assert.equal(G.parents.length, before + 1);
  assert.equal(JSON.parse(G.branch['pet.json']).adopted, new Date(T0).toISOString(), 'it remembers when it moved in');
  assert.equal(G.commits, 1, 'and the README is never touched again');
});

test('pawfile draws in a new way: everybody gets the new pictures at the next run, though nothing happened', async () => {
  const G = github(); await G.run(T0); await G.run(T0 + DAY); assert.equal((await G.run(T0 + DAY + HOUR)).saved, false);
  // what an older pawfile left behind: the same scene, drawn differently
  const now = { ...G.branch }, diary = JSON.parse(now['pet.json']), readme = G.readme;
  Object.assign(G.branch, { 'pet-light.svg': '<svg>old</svg>', 'pet-dark.svg': '<svg>old</svg>', 'pet.json': JSON.stringify({ ...diary, print: '0123456789abcdef' }) });
  const r = await G.run(T0 + DAY + 2 * HOUR); assert.equal(r.scene, diary.scene, 'the same scene'); assert.equal(r.saved, true);
  assert.equal(G.branch['pet-light.svg'], now['pet-light.svg']); assert.equal(G.branch['pet-dark.svg'], now['pet-dark.svg']);
  assert.equal(JSON.parse(G.branch['pet.json']).adopted, diary.adopted); assert.equal(G.readme, readme); assert.equal(G.commits, 1);
  assert.equal((await G.run(T0 + DAY + 3 * HOUR)).saved, false, 'and only once');
});

test('the log says where the facts come from', async () => {
  assert.match((await github().run(T0)).source, /^GitHub's API$/);
});

test('somebody who takes the line out of the README does not get it back', async () => {
  const G = github(); await G.run(T0); G.readme = '# Hello'; await G.run(T0 + DAY); assert.equal(G.readme, '# Hello');
});

test('the line is already there, there is no README, or it is not Markdown', async () => {
  const there = github({ readme: `# Hello\n\n${readmeLine('mia/mia')}` }); await there.run(T0); assert.equal(there.commits, 0);
  const none = github({ readme: null }); await none.run(T0); assert.ok(hasPet(none.readme));
  const rst = github({ name: 'README.rst' }), r = await rst.run(T0); assert.equal(rst.commits, 0); assert.match(r.summary, /paste this line/);
  assert.match((await rst.run(T0 + DAY)).summary, /paste this line/, 'and it keeps saying so');
});

// The most important promise: nobody loses a single byte of their README
test('take the pet out again, and every byte is what it was before', async () => {
  const same = { plain: '# Hello\n', 'no end of line': '# Hello', windows: '# Hello\r\n\r\nBye\r\n', mixed: 'a\r\nb\nc\r', mark: '\uFEFF# Hello\n', 'mark on windows': '\uFEFF# Hello\r\n\r\nBye', empty: '', blank: '\n \n', 'blank lines first': '\n\n# Hello   \n\n\n', letters: '# 你好 👋🏽 é e\u0301 \u200d\u2028\n', 'front matter': '---\ntitle: me\n---\n# Hello\n', 'front matter on windows': '\uFEFF---\r\ntitle: me\r\n---\r\n# Hello', 'a line, not front matter': '---\n\nHello\n\n---\n', 'just below 1 MB': 'é'.repeat(520000) };
  for (const [what, text] of Object.entries(same)) for (const name of ['README.md', '.github/README.md']) {
    const before = Buffer.from(text), G = github({ readme: before, name }), r = await G.run(T0); assert.equal(G.commits, 1, what); assert.match(r.summary, /top of your README/);
    const line = Buffer.from(readmeLine('mia/mia')), at = G.bytes.indexOf(line); assert.ok(at >= 0, what); assert.equal(G.bytes.indexOf(line, at + 1), -1);
    // the line goes, and the ends of line that came with it
    let end = at + line.length; const more = G.bytes.length - line.length - before.length, ends = G.bytes.subarray(end, end + more).toString(); assert.match(ends, /^(\r?\n){1,2}$/, what);
    assert.ok(Buffer.concat([G.bytes.subarray(0, at), G.bytes.subarray(end + more)]).equals(before), what);
    if (/\r\n/.test(text)) assert.ok(!/[^\r]\n/.test(ends), what);
    assert.equal(at, { mark: 3, 'mark on windows': 3, 'front matter': 18, 'front matter on windows': 24 }[what] || 0, what);
  }
});

test('a README that cannot be written back exactly is left alone, and the page says why', async () => {
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('# Hello 你好\r\n', 'utf16le')]), gbk = Buffer.from([0x23, 0x20, 0xc4, 0xe3, 0xba, 0xc3, 0x0a]);
  const cases = { big: [{ readme: 'x'.repeat(1024 * 1024 + 1) }, /very large/], utf16: [{ readme: utf16 }, /not saved as UTF-8/], 'utf16 without a mark': [{ readme: utf16.subarray(2, 18) }, /not saved as UTF-8/], gbk: [{ readme: gbk }, /not saved as UTF-8/], link: [{ link: true }, /link to another file/], 'link in a folder': [{ link: true, name: 'docs/README.md' }, /link to another file/], rst: [{ name: 'README.rst' }, /not a Markdown file/], protected: [{ protect: true }, /did not let the pet/] };
  for (const [what, [options, says]] of Object.entries(cases)) {
    const G = github(options), before = Buffer.from(G.bytes), r = await G.run(T0);
    assert.equal(r.ok, true, what); assert.equal(G.commits, 0, what); assert.ok(G.bytes.equals(before), what); assert.match(G.branch['pet-light.svg'], /^<svg/);
    assert.match(r.summary, says, what); assert.match(r.summary, /paste this line/); assert.ok(r.summary.includes(readmeLine('mia/mia')));
    const later = await G.run(T0 + DAY); assert.match(later.summary, says, what + ', the next day'); assert.equal(G.commits, 0, what);
  }
});

test('answers that do not fit together are never written back', () => {
  const good = { type: 'file', path: 'README.md', encoding: 'base64', size: 5, content: Buffer.from('Hello').toString('base64') };
  assert.deepEqual(readable(good), { text: 'Hello' });
  for (const [change, not] of [[{ size: 6 }, 'big'], [{ encoding: 'none', content: '' }, 'big'], [{ content: '' }, 'big'], [{ content: undefined }, 'big'], [{ size: undefined }, 'big'], [{ type: 'symlink' }, 'link'], [{ path: 'README' }, 'format']]) assert.deepEqual(readable({ ...good, ...change }), { not });
});

test('pasted by hand, in any kind of letters: the page stops asking', async () => {
  const G = github({ readme: Buffer.from('\uFEFF# Hello\r\n', 'utf16le') }); await G.run(T0);
  G.bytes = Buffer.from(`\uFEFF${readmeLine('mia/mia')}\r\n# Hello\r\n`, 'utf16le');
  assert.doesNotMatch((await G.run(T0 + DAY)).summary, /paste this line/); assert.equal(G.commits, 0); assert.equal(JSON.parse(G.branch['pet.json']).readme, 'done');
});

test('a branch called pet that belongs to somebody else is never overwritten', async () => {
  for (const branch of [{ 'index.html': 'my work' }, { 'index.html': 'my work', 'pet.json': '{"name":"Rex"}' }, { 'pet.json': 'not even JSON' }]) {
    const G = github({ branch }), r = await G.run(T0); assert.equal(r.ok, false); assert.equal(r.kind, 'taken'); assert.equal(G.branch, branch); assert.equal(G.commits, 0); assert.match(r.summary, /does not want to overwrite yours/);
  }
});

test('a protected branch is no reason to fail', async () => { const r = await github({ protect: true }).run(T0); assert.equal(r.ok, true); assert.match(r.summary, /paste this line/); });

test('in another repository the README is left alone', async () => {
  const G = github({ repo: 'mia/site' }), r = await G.run(T0); assert.equal(G.commits, 0); assert.ok(r.summary.includes(readmeLine('mia/site')));
});

test('GitHub is down: the last picture stays, and the run is not a failure', async () => {
  for (const api of ['down', 'limited', 'gone']) {
    const G = github(); await G.run(T0); const picture = G.branch; G.api = api;
    const r = await G.run(T0 + DAY); assert.equal(r.ok, true, api); assert.equal(r.kind, 'later'); assert.equal(G.branch, picture); assert.match(r.summary, /last picture stays/);
  }
});

test('GitHub is down on the very first day: still a picture', async () => {
  const G = github(); G.api = 'down'; const r = await G.run(T0); assert.equal(r.ok, true); assert.equal(r.scene, 'idle'); assert.match(G.branch['pet-light.svg'], /^<svg/);
});

test('no permission to write: the page says which two lines are missing', async () => {
  const r = await github({ write: false }).run(T0); assert.equal(r.ok, false); assert.equal(r.kind, 'permission'); assert.match(r.summary, /permissions:\n  contents: write/);
});

test('a pet that does not exist, spelled in any way', async () => {
  const G = github(), r = await G.run(T0, { pet: 'Hamster' }); assert.equal(r.ok, true); assert.match(r.summary, /no pet called "hamster"/); assert.equal(JSON.parse(G.branch['pet.json']).pet, 'cat');
  const P = github(); await P.run(T0, { pet: ' Penguin ' }); assert.equal(JSON.parse(P.branch['pet.json']).pet, 'penguin');
  for (const pet of ['constructor', '', undefined]) { const X = github(); await X.run(T0, { pet }); assert.equal(JSON.parse(X.branch['pet.json']).pet, 'cat'); }
});

test('a private repository, holidays off, and a long sleep', async () => {
  assert.match((await github({ hidden: true }).run(T0)).summary, /private/);
  const X = Date.parse('2026-12-24T12:00:00Z'), on = github({ days: {} }), off = github({ days: {} });
  await on.run(X); await off.run(X, { holidays: 'off' }); assert.ok(on.branch['pet-light.svg'].length > off.branch['pet-light.svg'].length + 2000);
  const G = github({ days: {} }); await G.run(T0); await G.run(T0 + 40 * DAY); const n = G.parents.length;
  assert.equal((await G.run(T0 + 50 * DAY)).saved, false); assert.equal((await G.run(T0 + 61 * DAY)).saved, true, 'a sign of life, or GitHub stops the clock'); assert.equal(G.parents.length, n + 1);
});
