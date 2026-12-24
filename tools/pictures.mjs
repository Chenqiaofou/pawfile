// Makes the pictures in docs/:  node tools/pictures.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { draw, PETS, SCENES } from '../src/draw/index.js';
import { Film } from '../src/draw/film.js';
import { makePet } from '../src/draw/pet.js';
import * as T from '../src/draw/things.js';
import { oval, path, rect } from '../src/draw/shapes.js';

const docs = new URL('../docs/', import.meta.url); mkdirSync(docs, { recursive: true });

// all four in one row: a star hops over their heads, then there is something for everybody
export function family(dark, id = 'h') {
  const film = new Film(id, 16, 9.7), W = 900, H = 300, floor = 246, k = .98;
  const [wall, light, ground] = dark ? ['#17202E', '#202C3F', '#26344A'] : ['#E8F1FB', '#F7FBFF', '#CFE0F3'];
  const seats = [['cat', 128], ['dog', 328], ['penguin', 548], ['sheep', 734]], front = [], pets = seats.map(([kind, x], i) => {
    const pet = makePet(film, PETS[kind], { name: 'q' + i }), [hx, hy] = pet.headAt('sit'); pet.start('sit', 0);
    return { pet, i, x, hx: x + hx * k, hy: floor + hy * k, top: floor + (hy - pet.kind.top - 12) * k, seat: film.part('seat', [x, floor], pet.root).set('size', k, k) };
  });
  const rise = (draw, t, x, y, dx, up, size = 1, last = 1.4) => { const p = film.part('rise', [x, y], draw); front.push(p); p.set('fade', 0).cut('fade', t, 1).to('fade', t + last * .6, t + last, 0); p.set('size', .2, .2).to('size', t, t + .3, [size, size], 'back').cut('size', t + last, [.2, .2]); p.set('move', 0, 0).to('move', t, t + last, [dx, -up], 'out').cut('move', t + last + .01, [0, 0]); };

  // the star
  const star = film.part('star', [0, 0], film.part('starTurn', [0, 0], T.star(1.25))), hit = i => 1.9 + i * .72;
  star.set('move', -60, 60); let from = [-60, 60], at = 1.1;
  for (const p of pets) { const t = hit(p.i), mid = [(from[0] + p.hx) / 2, Math.min(from[1], p.top) - 46]; star.to('move', at, (at + t) / 2, mid, p.i ? 'out' : 'lin').to('move', (at + t) / 2, t, [p.hx, p.top + 4], 'in'); from = [p.hx, p.top + 4]; at = t; }
  star.to('move', at, at + .4, [842, 22], 'out').to('move', at + .4, at + .9, [960, 90], 'in').cut('move', 14, [-60, 60]);
  star.inside[0].to('turn', 1.1, at + .9, 1080, 'lin').cut('turn', 14, 0);

  for (const { pet, i, hx, hy } of pets) {
    const t = hit(i), late = i * .12;
    pet.blink(.4 + i * .17).look(1.1 + i * .05, 1.4 + i * .05, i ? -10 : -9, -4).perk(1.2, 1.4, 8);
    pet.wide(1.45, t + .5, 1.18); pet.mouthTo(1.5 + late, 'oh');
    pet.look(t - .3, t - .02, 0, -7).nod(t - .02, t + .07, 0, 8, 'out').nod(t + .07, t + .34, 0, 0, 'back').press(t - .02, t + .07, 1.06, .92, 'out').press(t + .07, t + .36, 1, 1, 'back');
    pet.look(t + .1, t + .4, 10, -5); pet.mouthTo(t + .3, 'open');
    // a square for everybody
    const bite = [hx + pet.kind.biteAt[0] * k, hy + (pet.kind.biteAt[1] + 2) * k], c = 6.1 + late, s = film.part('square', bite, film.part('squareTurn', [0, 0], T.square([1, 2, 0, 3][i], 19)));
    s.set('move', 0, -260).to('move', c - .75, c, [0, 0], 'in').cut('move', c + .1, [0, -260]).cut('fade', c, 0).cut('fade', 15, 1); s.inside[0].set('turn', -200).to('turn', c - .75, c, 0, 'lin').cut('turn', c + .1, -200); front.push(s);
    pet.look(5.1, 5.35, 0, -8); pet.mouthTo(c + .02, 'cat'); pet.eyesTo(c + .02, 'glad'); pet.look(c, c + .2, 0, 0).nod(c, c + .08, 0, 4, 'out').nod(c + .08, c + .3, 0, 0, 'back').chew(c + .3, c + 1.8, .3);
    // up and down like a crowd in a stadium
    pet.mouthTo(8.2 + late, 'open'); const j = 8.2 + i * .16; pet.leap(j, j + .85, 40, { legs: 0 });
    pet.waveHand(9.5 + i * .1, 12 + i * .1); pet.tilt(9.5 + late, 9.8 + late, i % 2 ? 5 : -5).tilt(11.8 + late, 12 + late, 0);
    rise(T.heart(9), 9.3 + i * .35, hx + (i % 2 ? 46 : -46) * k, hy - 44, i % 2 ? 12 : -12, 30, i % 2 ? .8 : 1);
    pet.eyesTo(12.5 + late, 'open'); pet.mouthTo(12.7 + late, 'cat'); pet.perk(12.6, 12.8, 0);
    pet.look(13, 13.3, [9, -9, 9, -9][i], 0).blink(13.7 + i * .06).look(14.3, 14.6, 0, 0);
  }
  const svg = film.render(film.part('all', [0, 0], ...pets.map(p => p.seat), star, ...front));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="A cat, a puppy, a penguin and a sheep, waiting for your next commit"><style>${svg.style}</style><clipPath id="${id}card"><rect width="${W}" height="${H}" rx="26"/></clipPath><g clip-path="url(#${id}card)">${rect(0, 0, W, H, 0, wall)}${[[160, 118], [450, 140], [742, 118]].map(([x, r]) => oval(x, 168, r, r, light)).join('')}${path(`M0 ${floor - 16}H${W}V${H}H0Z`, ground)}${svg.inside}</g></svg>`;
}

if (process.argv[1]?.endsWith('pictures.mjs')) {
  const PET = { arrive: 'cat', dinner: 'cat', trick: 'dog', star: 'cat', treat: 'penguin', birthday: 'sheep', hello: 'dog', idle: 'cat', doze: 'penguin', sleep: 'cat' };
  let all = 0; const put = (name, svg) => { writeFileSync(new URL(name, docs), svg); all += svg.length; };
  for (const dark of [false, true]) {
    const t = dark ? 'dark' : 'light';
    put(`family-${t}.svg`, family(dark));
    for (const scene of SCENES) put(`${scene}-${t}.svg`, draw({ scene, pet: PET[scene], dark, meal: 7, stars: 2, years: 7 }));
    for (const [holiday, pet, scene] of [['christmas', 'penguin', 'hello'], ['newyear', 'cat', 'hello'], ['spring', 'dog', 'hello']]) put(`${holiday}-${t}.svg`, draw({ scene, pet, holiday, year: 2027, dark }));
  }
  console.log(`docs: ${(all / 1024).toFixed(0)} KB`);
}
