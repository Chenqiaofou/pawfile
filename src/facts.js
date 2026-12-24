// Asking GitHub what somebody did lately. Two ways: with a token (one question to the GraphQL API, this is what the
// Action does) and without one (public pages only, for trying things out, and as a second chance for the Action).
export const API = 'https://api.github.com';
const DAY = 864e5;

export class Trouble extends Error { constructor(kind, more = {}) { super(more.message || kind); this.kind = kind; Object.assign(this, more); } }
const wait = ms => new Promise(r => setTimeout(r, ms));

// One request. Tries again when the network or GitHub has a bad moment; says clearly when it is something else.
export async function ask(url, { token, tries = 3, pause = 1500, as = 'json', fetch = globalThis.fetch, api: _, ...more } = {}) {
  for (let left = tries; ; ) {
    let r, text = '';
    try {
      const headers = { accept: 'application/vnd.github+json', 'user-agent': 'pawfile', ...(token ? { authorization: `Bearer ${token}` } : {}), ...more.headers };
      if (typeof window !== 'undefined') delete headers['user-agent'];
      r = await fetch(url, { signal: AbortSignal.timeout(20000), ...more, headers });
      text = await r.text();
    } catch (e) { if (--left > 0) { await wait(pause); continue; } throw new Trouble('offline', { message: e.message }); }
    if (r.ok) { if (as === 'text') return text; try { return JSON.parse(text); } catch { r = { status: 502, headers: new Headers() }; } }
    const limited = r.status === 429 || (r.status === 403 && (r.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(text)));
    if ((r.status >= 500 || r.status === 429) && --left > 0) { await wait(pause); continue; }
    throw new Trouble(limited ? 'limited' : r.status >= 500 ? 'offline' : 'refused', { status: r.status, message: `${r.status} ${text.slice(0, 300)}` });
  }
}

export const QUESTION = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    createdAt
    contributionsCollection(from: $from, to: $to) { contributionCalendar { weeks { contributionDays { date contributionCount } } } }
    pullRequests(states: MERGED, first: 20, orderBy: { field: UPDATED_AT, direction: DESC }) { nodes { mergedAt } }
    loved: repositories(first: 50, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: STARGAZERS, direction: DESC }) {
      nodes { stargazers(first: 20, orderBy: { field: STARRED_AT, direction: DESC }) { edges { starredAt node { login } } } }
    }
    busy: repositories(first: 5, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes { defaultBranchRef { target { ... on Commit { history(first: 10) { nodes { author { date user { login } } } } } } } }
    }
  }
}`;

const minutes = date => { const m = /([+-])(\d\d):?(\d\d)$/.exec(date || ''); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; };
const latest = list => list.filter(Boolean).sort((a, b) => Date.parse(b) - Date.parse(a))[0] || null;

// A commit remembers the clock of the computer it was made on. That is where the time zone comes from.
// +0000 is what robots and servers write, so it only counts when there is nothing else.
export const zoneOf = dates => { const own = dates.filter(d => minutes(d)); own.sort((a, b) => Date.parse(b) - Date.parse(a)); return own.length ? minutes(own[0]) : 0; };

export function fromAnswer(answer) {
  const u = answer.user, same = login => (login || '').toLowerCase() === u.login.toLowerCase(), days = {};
  for (const w of u.contributionsCollection.contributionCalendar.weeks) for (const d of w.contributionDays) if (d.contributionCount) days[d.date] = d.contributionCount;
  return {
    login: u.login, made: u.createdAt, days,
    stars: (u.loved?.nodes || []).flatMap(r => r?.stargazers?.edges || []).filter(e => e && !same(e.node?.login)).map(e => e.starredAt),
    merged: latest((u.pullRequests?.nodes || []).map(p => p?.mergedAt)),
    offset: zoneOf((u.busy?.nodes || []).flatMap(r => r?.defaultBranchRef?.target?.history?.nodes || []).filter(c => same(c.author?.user?.login)).map(c => c.author.date)),
  };
}

async function withToken(login, now, { api = API, ...options }) {
  // a day further than now, because it may be tomorrow already where they live; and a year at most
  const to = new Date(now + DAY), from = new Date(+to - 364 * DAY);
  const r = await ask(`${api}/graphql`, { ...options, method: 'POST', body: JSON.stringify({ query: QUESTION, variables: { login, from: from.toISOString(), to: to.toISOString() } }) });
  if (r.data?.user) return fromAnswer(r.data);
  const kind = r.errors?.[0]?.type;
  throw new Trouble(kind === 'NOT_FOUND' ? 'nobody' : kind === 'RATE_LIMITED' ? 'limited' : 'offline', { message: r.errors?.[0]?.message || 'empty answer' });
}

export function fromCalendarPage(html) {
  const days = {}, date = {};
  for (const [td] of html.matchAll(/<td[^>]*data-date[^>]*>/g)) { const id = /\bid="([^"]+)"/.exec(td), d = /data-date="(\d{4}-\d\d-\d\d)"/.exec(td); if (id && d) date[id[1]] = d[1]; }
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+) contributions?/g)) if (date[m[1]]) days[date[m[1]]] = +m[2].replace(/,/g, '');
  if (!Object.keys(date).length) throw new Trouble('offline', { message: 'the contribution page looks different' });
  return days;
}

// Without a token. Stars are left out, and the time zone comes from the newest commit of the newest repository.
export async function fromPublicPages(login, now, { api = API, ...options } = {}) {
  const person = await ask(`${api}/users/${login}`, options).catch(e => { throw e.status === 404 ? new Trouble('nobody') : e; });
  if (person.type === 'Organization') throw new Trouble('organization');
  const days = fromCalendarPage(await ask(`https://github.com/users/${person.login}/contributions`, { ...options, token: undefined, as: 'text', headers: { accept: 'text/html' } }));
  const maybe = p => p.catch(() => null);                        // the rest is nice to have
  const since = new Date(now - 2 * DAY).toISOString().slice(0, 10);
  const [merged, repos] = await Promise.all([
    maybe(ask(`${api}/search/issues?q=${encodeURIComponent(`type:pr author:${person.login} merged:>=${since}`)}&per_page=20`, options)),
    maybe(ask(`${api}/users/${person.login}/repos?sort=pushed&per_page=3`, options))]);
  let dates = [];
  for (const repo of repos || []) {
    const commits = await maybe(ask(`${api}/repos/${repo.full_name}/commits?author=${person.login}&per_page=1`, options));
    const patch = commits?.[0] && await maybe(ask(commits[0].url, { ...options, as: 'text', headers: { accept: 'application/vnd.github.patch' } }));
    const at = patch && /^Date: (.*)$/m.exec(patch); if (at) { dates = [at[1]]; if (minutes(at[1])) break; }
  }
  return { login: person.login, made: person.created_at, days, stars: [], merged: latest((merged?.items || []).map(i => i.pull_request?.merged_at || i.closed_at)), offset: zoneOf(dates) };
}

// `source` says in a few words where the facts come from, for the log of the run
export async function factsAbout(login, { token, now = Date.now(), ...options } = {}) {
  if (!token) return { ...await fromPublicPages(login, now, options), source: 'the public pages of GitHub' };
  try { return { ...await withToken(login, now, { ...options, token }), source: "GitHub's API" }; }
  catch (first) {
    if (first.kind === 'nobody') {                                // an organization is "nobody" too: find out which
      const who = await ask(`${options.api || API}/users/${login}`, { ...options, token }).catch(() => null);
      throw who?.type === 'Organization' ? new Trouble('organization') : first;
    }
    try { return { ...await fromPublicPages(login, now, { ...options, token }), source: `the public pages of GitHub, because the API said: ${String(first.message).replace(/\s+/g, ' ').slice(0, 160)}` }; } catch { throw first; }
  }
}
