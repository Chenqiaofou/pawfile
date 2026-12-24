// One run of the Action: look what happened, draw, save.
import { appendFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { factsAbout, Trouble } from './facts.js';
import { mood } from './mood.js';
import { draw, PETS } from './draw/index.js';
import { home } from './home.js';
import { report, trouble, why } from './say.js';

const KEEP_ALIVE = 20 * 864e5;     // GitHub stops the clock of a repository where nothing happens for 60 days

export async function run({ repo, user, pet: asked = 'cat', holidays = 'on', token, now = Date.now(), ...options }) {
  asked = (asked || 'cat').trim().toLowerCase();
  const pet = Object.hasOwn(PETS, asked) ? asked : 'cat', owner = repo.split('/')[0]; user = (user || owner).trim().replace(/^@/, '');
  const place = home(repo, { ...options, token }), profile = repo.toLowerCase() === `${owner}/${owner}`.toLowerCase();
  let diary = null;
  try {
    const { branch, hidden } = await place.about();
    diary = await place.diary();
    if (!diary?.adopted && !await place.free()) throw new Trouble('taken');                  // somebody else's work is in that branch
    let facts, missed = null;
    try { facts = await factsAbout(user, { ...options, token, now }); }
    catch (e) {
      if (!(e instanceof Trouble) || !['offline', 'limited', 'refused'].includes(e.kind) || diary?.scene) throw e;
      facts = { days: {} }; missed = e;                              // the very first run, and GitHub does not answer: better an ordinary day than nothing
    }
    const adopted = diary?.adopted || new Date(now).toISOString();
    const m = mood({ ...facts, now, adopted: missed ? new Date(now - 864e5).toISOString() : adopted }); if (/^(off|no|false)$/i.test(holidays)) m.holiday = null;
    const light = draw({ ...m, pet }), dark = draw({ ...m, pet, dark: true });
    // new pictures, or the old ones are still right?
    const { createHash } = await import('node:crypto'), print = createHash('sha256').update(light + dark).digest('hex').slice(0, 16);
    let readme = diary?.readme || null, not = diary?.not;
    const save = () => place.save({ 'pet-light.svg': light, 'pet-dark.svg': dark, 'pet.json': JSON.stringify({ adopted, pet, scene: m.scene, print, readme: readme === 'by hand' ? readme : readme && 'done', not: readme === 'by hand' ? not : undefined, drawn: new Date(now).toISOString() }, null, 2) + '\n', 'README.md': 'The pet on this profile lives here. It is drawn again by [pawfile](https://github.com/Chenqiaofou/pawfile), so changes to this branch get lost.\n' }, `${pet}: ${m.scene}`);
    const first = !readme, changed = diary?.print !== print || now - Date.parse(diary?.drawn || 0) > KEEP_ALIVE;
    if (first) { await save(); ({ readme, not } = profile ? await place.welcome({ branch }) : { readme: 'by hand' }); }      // first the picture, then the line that shows it
    const pasted = !first && readme === 'by hand' && (await place.welcome({ look: true })).readme === 'there'; if (pasted) readme = 'done';
    if (first || changed || pasted) await save();
    return { ok: true, scene: m.scene, saved: first || changed || pasted, words: why(m)[0], source: facts.source || 'nowhere, GitHub did not answer', summary: report(m, { repo, pet, asked, readme: first || readme === 'by hand' ? readme : null, not, hidden, profile, pets: Object.keys(PETS) }) };
  } catch (e) {
    const kind = !(e instanceof Trouble) ? 'other' : e.kind === 'refused' && (e.status === 403 || e.status === 401) ? 'permission' : ['offline', 'limited'].includes(e.kind) ? 'later' : ['organization', 'nobody', 'taken'].includes(e.kind) ? e.kind : 'other';
    return { ok: kind === 'later', kind, saved: false, words: e.message, summary: trouble(kind, { user, message: String(e.message).replace(/[`\n]/g, ' ').slice(0, 300) }) };
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const input = name => process.env[`INPUT_${name.toUpperCase()}`] || undefined;
  const r = await run({ repo: process.env.GITHUB_REPOSITORY, user: input('user'), pet: input('pet'), holidays: input('holidays'), token: input('token'), api: process.env.GITHUB_API_URL });
  console.log(r.words);
  if (r.source) console.log(`What happened lately was read from ${r.source}.`);
  if (r.ok && !r.kind) console.log(r.saved ? 'New pictures are saved.' : 'The pictures are still right, nothing to save.');
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, r.summary);
  if (r.kind) console.log(`::${r.ok ? 'warning' : 'error'} title=pawfile::${r.summary.split('\n')[0].replace('### ', '')}. Open the summary of this run to see what to do.`);
  process.exitCode = r.ok ? 0 : 1;
}
