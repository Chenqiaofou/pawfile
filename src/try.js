// See the pet of anybody, right here:  node src/try.js octocat [dog]
// Uses public pages only, needs no token, and writes pet-light.svg and pet-dark.svg into this folder.
import { writeFileSync } from 'node:fs';
import { factsAbout } from './facts.js';
import { mood } from './mood.js';
import { draw, PETS } from './draw/index.js';
import { trouble, why } from './say.js';

const [user, pet = 'cat', folder = '.'] = process.argv.slice(2);
if (!user || !PETS[pet]) { console.log(`node src/try.js name [${Object.keys(PETS).join('|')}] [folder]`); process.exit(1); }
try {
  const now = Date.now(), facts = await factsAbout(user, { now, token: process.env.GITHUB_TOKEN }), m = mood({ ...facts, now, adopted: '2000-01-01' });
  for (const dark of [false, true]) writeFileSync(`${folder}/pet-${dark ? 'dark' : 'light'}.svg`, draw({ ...m, pet, dark }));
  console.log(`${why(m)[0]} (${m.scene})`);
} catch (e) { console.log(trouble(e.kind === 'offline' || e.kind === 'limited' ? 'later' : e.kind, { user, message: e.message }).split('\n\n')[1]); process.exit(1); }
