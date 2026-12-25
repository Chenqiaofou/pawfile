// A small GitHub made of a few objects, for the tests.
import assert from 'node:assert/strict';
import { run } from '../src/action.js';

const b64 = t => Buffer.from(t).toString('base64');
const reply = (status, body = {}, headers) => new Response(JSON.stringify(body), { status, headers });

export function github({ readme = '# Hello', name = 'README.md', repo = 'mia/mia', days = { '2026-06-15': 3 }, api = 'up', write = true, protect = false, hidden = false, link = false, branch = null } = {}) {
  const G = { bytes: readme === null ? null : Buffer.from(readme), get readme() { return this.bytes && this.bytes.toString(); }, set readme(text) { this.bytes = Buffer.from(text); }, name, days, api, branch, commits: 0, parents: [], calls: [], trees: {}, made: {} };
  G.fetch = async (url, { method = 'GET', body } = {}) => {
    const path = url.replace('https://api.github.com', ''), data = body && JSON.parse(body); G.calls.push(`${method} ${path}`);
    if (G.api === 'gone') throw new TypeError('fetch failed');
    if (path === '/graphql') {
      if (G.api === 'down') return reply(502); if (G.api === 'limited') return reply(200, { data: { user: null }, errors: [{ type: 'RATE_LIMITED', message: 'slow down' }] });
      return reply(200, { data: { user: { login: 'mia', createdAt: '2019-01-01T00:00:00Z', contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: Object.entries(G.days).map(([date, contributionCount]) => ({ date, contributionCount })) }] } }, pullRequests: { nodes: [] }, loved: { nodes: [] }, busy: { nodes: [] } } } });
    }
    if (path.startsWith('/users/') || path.startsWith('/search/') || !url.startsWith('https://api')) return reply(503);
    const R = `/repos/${repo}`; if (!path.startsWith(R)) return reply(404); const rest = path.slice(R.length);
    if (method !== 'GET' && !write) return reply(403, { message: 'Resource not accessible by integration' });
    if (rest === '') return reply(200, { default_branch: 'main', private: hidden });
    if (rest.startsWith('/contents/pet.json')) return G.branch?.['pet.json'] ? reply(200, { content: b64(G.branch['pet.json']) }) : reply(404);
    // like the real one: no text from 1 MB on, and a link looks like the file it leads to
    if (rest === '/readme') { const big = G.bytes?.length > 1024 * 1024; return G.bytes === null ? reply(404) : reply(200, { type: 'file', path: G.name, sha: 's', size: G.bytes.length, encoding: big ? 'none' : 'base64', content: big ? '' : b64(G.bytes).replace(/.{60}/g, '$&\n') }); }
    if (rest === '/git/trees/' + (G.head || 'pet-head') && method === 'GET' && G.branch) return reply(200, { tree: Object.keys(G.branch).map(path => ({ path, mode: '100644' })), truncated: false });
    if (rest.startsWith('/git/trees/') && method === 'GET') { const at = G.name.lastIndexOf('/'); assert.equal(rest, '/git/trees/main' + (at < 0 ? '' : ':' + G.name.slice(0, at))); return reply(200, { tree: [{ path: 'src', mode: '040000', sha: 'd' }, { path: G.name.slice(at + 1), mode: link ? '120000' : '100644', sha: link ? 'l' : 's' }] }); }
    if (rest === '/git/ref/heads/pet') return G.branch ? reply(200, { ref: 'refs/heads/pet', object: { sha: G.head || 'pet-head' } }) : reply(404);
    if (rest.startsWith('/contents/') && method === 'PUT') { if (protect) return reply(409, { message: 'protected' }); assert.equal(data.sha, G.bytes === null ? undefined : 's'); G.bytes = Buffer.from(data.content, 'base64'); G.commits++; return reply(200); }
    if (rest === '/git/trees') { const sha = 't' + Object.keys(G.trees).length; G.trees[sha] = Object.fromEntries(data.tree.map(f => [f.path, f.content])); return reply(201, { sha }); }
    if (rest === '/git/commits') { const sha = 'c' + Object.keys(G.made).length; G.made[sha] = G.trees[data.tree]; G.parents.push(data.parents.length); return reply(201, { sha }); }
    if (rest === '/git/refs/heads/pet') { if (!G.branch) return reply(422, { message: 'Reference does not exist' }); assert.equal(data.force, true); G.branch = G.made[data.sha]; G.head = data.sha; return reply(200); }
    if (rest === '/git/refs') { assert.equal(data.ref, 'refs/heads/pet'); G.branch = G.made[data.sha]; G.head = data.sha; return reply(201); }
    return reply(404);
  };
  G.run = (now, more = {}) => run({ repo, token: 't', now, pause: 1, fetch: G.fetch, ...more });
  return G;
}
