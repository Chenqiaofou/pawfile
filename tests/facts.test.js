import test from 'node:test';
import assert from 'node:assert/strict';
import { ask, factsAbout, fromAnswer, fromCalendarPage, zoneOf } from '../src/facts.js';
import { daysFromEvents, minuteFor, newFile, workflow } from '../src/events.js';
import { readFileSync } from 'node:fs';
import { hasPet, readmeLine, withPet } from '../src/home.js';

const reply = (status, body, headers) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers });
const fast = { pause: 1 };

test('the time zone comes from the newest commit that was made on a real computer', () => {
  assert.equal(zoneOf(['2026-01-02T10:00:00+08:00', '2026-01-01T10:00:00-05:00']), 480);
  assert.equal(zoneOf(['2026-01-03T10:00:00Z', '2026-01-02T10:00:00+05:30']), 330, 'robots write Z');
  assert.equal(zoneOf(['Wed, 23 Dec 2026 22:15:01 -0700']), -420);
  assert.equal(zoneOf(['2026-01-03T10:00:00+00:00']), 0); assert.equal(zoneOf([]), 0);
});

test('an answer of the API becomes facts, whatever is missing in it', () => {
  const user = {
    login: 'Someone', createdAt: '2020-02-29T00:00:00Z',
    contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [{ date: '2026-06-14', contributionCount: 0 }, { date: '2026-06-15', contributionCount: 3 }] }] } },
    pullRequests: { nodes: [{ mergedAt: '2026-06-01T00:00:00Z' }, null, { mergedAt: '2026-06-10T00:00:00Z' }] },
    loved: { nodes: [{ stargazers: { edges: [{ starredAt: '2026-06-15T01:00:00Z', node: { login: 'friend' } }, { starredAt: '2026-06-15T02:00:00Z', node: { login: 'someone' } }] } }, null] },
    busy: { nodes: [{ defaultBranchRef: null }, { defaultBranchRef: { target: { history: { nodes: [{ author: { date: '2026-06-15T09:00:00+02:00', user: { login: 'SOMEONE' } } }, { author: { date: '2026-06-15T10:00:00+09:00', user: null } }] } } } }] },
  };
  assert.deepEqual(fromAnswer({ user }), { login: 'Someone', made: '2020-02-29T00:00:00Z', days: { '2026-06-15': 3 }, stars: ['2026-06-15T01:00:00Z'], merged: '2026-06-10T00:00:00Z', offset: 120 });
  const empty = fromAnswer({ user: { login: 'new', createdAt: '2026-06-15T00:00:00Z', contributionsCollection: { contributionCalendar: { weeks: [] } } } });
  assert.deepEqual([empty.days, empty.stars, empty.merged, empty.offset], [{}, [], null, 0]);
});

test('the public contribution page', () => {
  const html = `<td data-date="2026-12-23" id="contribution-day-component-3-52" data-level="4"></td><td data-date="2026-12-24" id="contribution-day-component-4-52" data-level="0"></td>
    <tool-tip id="t" for="contribution-day-component-3-52" class="x">1,204 contributions on December 23rd.</tool-tip><tool-tip for="contribution-day-component-4-52">No contributions on December 24th.</tool-tip>`;
  assert.deepEqual(fromCalendarPage(html), { '2026-12-23': 1204 });
  assert.throws(() => fromCalendarPage('<html>sign in</html>'), { kind: 'offline' });
});

test('asking again when GitHub hiccups, and saying what is wrong when it does not', async () => {
  let n = 0;
  assert.deepEqual(await ask('x', { ...fast, fetch: async () => ++n < 3 ? reply(502, 'bad') : reply(200, { a: 1 }) }), { a: 1 });
  await assert.rejects(ask('x', { ...fast, fetch: async () => { throw new TypeError('fetch failed'); } }), { kind: 'offline' });
  await assert.rejects(ask('x', { ...fast, fetch: async () => reply(200, '<html>') }), { kind: 'offline' });
  await assert.rejects(ask('x', { ...fast, fetch: async () => reply(403, 'API rate limit exceeded') }), { kind: 'limited' });
  await assert.rejects(ask('x', { ...fast, fetch: async () => reply(403, 'no', { 'x-ratelimit-remaining': '0' }) }), { kind: 'limited' });
  await assert.rejects(ask('x', { ...fast, fetch: async () => reply(403, 'Resource not accessible by integration') }), { kind: 'refused', status: 403 });
});

test('an organization, and a name that does not exist', async () => {
  const world = type => async url => url.endsWith('/graphql') ? reply(200, { data: { user: null }, errors: [{ type: 'NOT_FOUND', message: 'nope' }] }) : type ? reply(200, { type }) : reply(404, {});
  await assert.rejects(factsAbout('acme', { token: 't', ...fast, fetch: world('Organization') }), { kind: 'organization' });
  await assert.rejects(factsAbout('nobody', { token: 't', ...fast, fetch: world(null) }), { kind: 'nobody' });
});

test('when the API is down the public page helps out', async () => {
  const fetch = async url => url.endsWith('/graphql') ? reply(502, 'x') : url.includes('/contributions') ? reply(200, '<td data-date="2026-06-15" id="a"></td><tool-tip for="a">2 contributions on June 15th.</tool-tip>')
    : url.includes('/search/') ? reply(500, 'x') : /users\/[^/]+$/.test(url) ? reply(200, { login: 'a', type: 'User', created_at: '2020-01-01T00:00:00Z' }) : reply(500, 'x');
  const f = await factsAbout('a', { token: 't', now: Date.parse('2026-06-15T12:00:00Z'), ...fast, fetch });
  assert.match(f.source, /^the public pages of GitHub, because the API said: /);
  assert.deepEqual(f, { login: 'a', made: '2020-01-01T00:00:00Z', days: { '2026-06-15': 2 }, stars: [], merged: null, offset: 0, source: f.source });
});

test('the line in the README', () => {
  const line = readmeLine('me/me');
  assert.ok(!line.includes('\n'), 'one line, or GitHub takes it apart'); assert.ok(hasPet(line));
  assert.equal(withPet('# Hi', 'me/me'), `${line}\n\n# Hi`); assert.equal(withPet(line + '\n\n# Hi', 'me/me'), line + '\n\n# Hi');
  assert.equal(withPet('', 'me/me'), line + '\n'); assert.equal(withPet('\uFEFF# Hi', 'me/me'), `\uFEFF${line}\n\n# Hi`);
  assert.ok(hasPet('![pet](https://github.com/me/me/blob/pet/pet-dark.svg?raw=true)')); assert.ok(!hasPet('my pet lives in pet.svg'));
});

test('the file to adopt a pet: the page, the README and pet.yml all say the same', () => {
  const file = readFileSync(new URL('../pet.yml', import.meta.url), 'utf8'), inside = name => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
  assert.equal(workflow('cat'), file);
  for (const name of ['README.md', 'README.zh-CN.md']) assert.ok(inside(name).includes('```yaml\n' + file + '```'), name);
  const url = new URL(newFile('Mia', 'main', 'dog'));
  assert.equal(url.pathname, '/Mia/Mia/new/main'); assert.equal(url.searchParams.get('filename'), '.github/workflows/pet.yml'); assert.equal(url.searchParams.get('value'), workflow('dog', minuteFor('mia')));
  for (const n of ['a', 'torvalds', 'x-1']) assert.ok(minuteFor(n) >= 5 && minuteFor(n) < 55);
});

test('public events count as days, in the time zone of the visitor', () => {
  const e = (type, created_at, payload) => ({ type, created_at, payload });
  assert.deepEqual(daysFromEvents([e('PushEvent', '2026-06-15T20:00:00Z'), e('WatchEvent', '2026-06-15T10:00:00Z'), e('PullRequestEvent', '2026-06-15T10:00:00Z', { action: 'opened' }), e('PullRequestEvent', '2026-06-15T10:00:00Z', { action: 'closed' }), null], 480), { '2026-06-16': 1, '2026-06-15': 1 });
  assert.deepEqual(daysFromEvents({ message: 'rate limit' }), {});
});
