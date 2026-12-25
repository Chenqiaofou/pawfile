// Where the pet lives: a branch called `pet` in the profile repository, with two pictures and a small diary.
// The branch always holds a single commit, so the history of the repository stays clean.
import { API, ask, Trouble } from './facts.js';

export const BRANCH = 'pet', LINK = 'https://github.com/Chenqiaofou/pawfile#readme';
export const raw = (repo, file) => `https://raw.githubusercontent.com/${repo}/${BRANCH}/${file}`;

// One line on purpose: GitHub takes a <picture> inside a link apart when it is written over several lines
export const readmeLine = repo => `<p align="center"><a href="${LINK}"><picture><source media="(prefers-color-scheme: dark)" srcset="${raw(repo, 'pet-dark.svg')}"><img src="${raw(repo, 'pet-light.svg')}" width="100%" alt="My pet. It eats my commits."></picture></a></p>`;

export const hasPet = readme => /raw\.githubusercontent\.com\/[^\s"')]+\/pet\/pet-(light|dark)\.svg|\/(raw|blob)\/pet\/pet-(light|dark)\.svg/i.test(readme);

// The line goes on top; every other character of the README stays exactly as it was. A byte order mark or a block of
// front matter only works as the very first thing in a file, so these stay in front of the line.
export function withPet(readme, repo) {
  if (hasPet(readme)) return readme;
  const [first] = /^\uFEFF?(?:---\r?\n[\w-]+:[\s\S]*?\r?\n---[ \t]*\r?\n)?/.exec(readme), rest = readme.slice(first.length), end = /\r\n/.test(readme) ? '\r\n' : '\n';
  return first + readmeLine(repo) + end + (rest.trim() ? end : '') + rest;
}

// The text of a README as GitHub hands it over, or why it is better not to write into it: { text } or { not }
export function readable(file) {
  if (!/\.(md|markdown)$/i.test(file.path)) return { not: 'format' };
  if (file.type !== 'file') return { not: 'link' };
  const bytes = Buffer.from(file.content || '', 'base64');
  if (file.encoding !== 'base64' || bytes.length !== file.size) return { not: 'big' };      // from 1 MB on, GitHub sends an empty text
  const text = bytes.toString('utf8');
  return !bytes.includes(0) && Buffer.from(text, 'utf8').equals(bytes) ? { text } : { not: 'letters' };      // UTF-16 or GBK, for example
}

const decode = text => Buffer.from(text, 'base64').toString('utf8'), encode = text => Buffer.from(text, 'utf8').toString('base64');

export function home(repo, { api = API, ...options }) {
  const at = path => `${api}/repos/${repo}${path}`, get = path => ask(at(path), options);
  const send = (method, path, body) => ask(at(path), { ...options, method, body: JSON.stringify(body) });
  const missing = p => p.catch(e => { if (e.status === 404) return null; throw e; });
  const head = () => missing(get(`/git/ref/heads/${BRANCH}`));
  let checked;
  return {
    async about() { const r = await get(''); return { branch: r.default_branch, hidden: r.private }; },

    // what was written down last time
    async diary() {
      const ref = await head();
      if (!ref) return null;
      // Check one revision. Replacing the tree would also remove any unrelated files.
      const sha = ref.object.sha, { tree, truncated } = await get(`/git/trees/${sha}`);
      const expected = ['README.md', 'pet-dark.svg', 'pet-light.svg', 'pet.json'];
      if (truncated || tree.length !== expected.length ||
          !expected.every(path => tree.some(e => e.path === path && e.mode === '100644'))) throw new Trouble('taken');
      const f = await get(`/contents/pet.json?ref=${sha}`);
      let diary;
      try { diary = JSON.parse(decode(f.content)); } catch { throw new Trouble('taken'); }
      if (!diary?.adopted || !diary.pet || !diary.scene || !/^[a-f0-9]{16}$/.test(diary.print)) throw new Trouble('taken');
      checked = sha;
      return diary;
    },

    async save(files, message) {
      const tree = await send('POST', '/git/trees', { tree: Object.entries(files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })) });
      const commit = await send('POST', '/git/commits', { message, tree: tree.sha, parents: [] });
      if (checked) {
        if ((await head())?.object.sha !== checked) throw new Trouble('taken');
        await send('PATCH', `/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: true });
      } else {
        // Create only. Someone else may have taken the name since we looked.
        await send('POST', '/git/refs', { ref: `refs/heads/${BRANCH}`, sha: commit.sha }).catch(e => { throw e.status === 422 ? new Trouble('taken') : e; });
      }
      checked = commit.sha;
    },

    // Puts the pet on top of the README, once. Only when every byte that is there now can be written back; in doubt it is left alone.
    // Returns { readme: 'there' | 'added' | 'made' | 'by hand', not: why it was left alone }
    async welcome({ branch, look = false } = {}) {
      const f = await missing(get('/readme')), hand = not => ({ readme: 'by hand', not });
      // the line itself looks the same in every kind of letters
      if (f && hasPet(Buffer.from(f.content || '', 'base64').toString('latin1').replace(/\0/g, ''))) return { readme: 'there' };
      if (look) return hand();
      const { text = '', not } = f ? readable(f) : {};
      if (not) return hand(not);
      try {
        if (f) {
          // a link to another file comes as if it were that file: only the list of the folder tells
          const at = f.path.lastIndexOf('/'), folder = await get(`/git/trees/${encodeURIComponent(branch)}${at < 0 ? '' : ':' + encodeURI(f.path.slice(0, at))}`), entry = folder.tree.find(e => e.path === f.path.slice(at + 1));
          if (entry?.mode === '120000') return hand('link');
          if (entry?.sha !== f.sha) return hand();                                          // not the file we have just read
        }
        await send('PUT', `/contents/${f ? encodeURI(f.path) : 'README.md'}`, { message: 'Welcome home, little one', content: encode(withPet(text, repo)), ...(f ? { sha: f.sha } : {}) });
        return { readme: f ? 'added' : 'made' };
      } catch (e) { if (e instanceof Trouble && e.kind === 'refused') return hand('refused'); throw e; }
    },
  };
}
