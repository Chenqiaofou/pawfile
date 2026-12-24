// draw({ scene, pet, dark }) gives one picture as text. `id` is only needed to put several pictures into one page.
import { Film } from './film.js';
import { makePet } from './pet.js';
import { scenes } from './scenes.js';
import { cat } from './cat.js';
import { dog } from './dog.js';
import { sheep } from './sheep.js';
import { penguin } from './penguin.js';
import { dress, HOLIDAYS } from './wear.js';
import { VIEW, backdrop } from './stage.js';

export const PETS = { cat, dog, penguin, sheep };
export { HOLIDAYS };
export const SCENES = Object.keys(scenes);

export const draw = options => compose(options).svg;

export function compose({ scene = 'dinner', pet = 'cat', dark = false, id = 'p', mark, ...facts } = {}) {
  const S = scenes[scene], look = PETS[pet], film = new Film(id, S.seconds, S.poster);
  const p = makePet(film, look, { calm: S.calm }), hung = dress(film, p, { holiday: facts.holiday, year: facts.year, birthday: scene === 'birthday', dark });      // first the hat: the play has to know how tall everybody is
  const parts = S.play(film, p, { ...facts, dark });
  if (mark) for (const [n, part] of [['head', p.head], ['hat', p.hat], ['mouth', p.mouth], ...p.ears.map((e, i) => ['ear' + i, e]), ...p.links.map((l, i) => ['tail' + i, l])]) part.inside = [`<g data-part="${n}">`, ...part.inside, '</g>'];      // so that the checks find them
  const { inside, style } = film.render(film.part('stage', [0, 0], ...hung, ...parts));
  const words = `${/^[aeiou]/.test(look.call || look.name) ? 'An' : 'A'} ${look.call || look.name}, ${S.says}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW.join(' ')}" width="${VIEW[2]}" height="${VIEW[3]}" role="img" aria-label="${words}"><style>${style}</style>`
    + `<clipPath id="${id}card"><rect x="${VIEW[0]}" y="${VIEW[1]}" width="${VIEW[2]}" height="${VIEW[3]}" rx="24"/></clipPath><g clip-path="url(#${id}card)">${backdrop(S.room, dark)}${inside}</g></svg>`;
  return { svg, film };
}
