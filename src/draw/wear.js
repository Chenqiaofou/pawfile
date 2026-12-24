// Dressing up. A holiday changes what the pet wears and what hangs in the room, in every scene.
import * as T from './things.js';
import { W } from './stage.js';
import { group, line, oval } from './shapes.js';

const steady = n => { let v = n * 7919 % 233280; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };
const rope = (sag, from = -10) => { let d = `M${from} 14`; for (let x = from; x < W; x += 130) d += `q65 ${sag * 2} 130 0`; return d; };

export const HOLIDAYS = {
  christmas: {
    head: () => T.santa(), neck: () => T.scarf('#2F9E56', '#F4FBF5'), end: () => T.scarfEnd('#2F9E56', '#F4FBF5'),
    room(film, dark) {
      const out = [line(rope(16), dark ? '#5A6478' : '#9AA5B8', 2.4)], colours = ['#FF6F7D', '#FFC83D', '#4C9BF5', '#40C463'], r = steady(5);
      for (let i = 0; i < 18; i++) { const x = 16 + i * 43, u = ((x + 10) % 130) / 130; out.push(film.part('bulb', [x, 14 + 4 * 16 * u * (1 - u)], T.bulb(colours[i % 4])).wave('fade', 1, .45, 8, i % 2 / 2)); }
      for (let i = 0; i < 22; i++) { const s = 2 + r() * 2.6; out.push(film.part('snow', [30 + r() * 700, 0], film.part('flake', [0, 0], oval(0, 0, s, s, '#FFFFFF', { opacity: dark ? .75 : .95 })).wave('move', [-7, 0], [7, 0], 4 + i % 3, r())).drift('move', [0, -6], [0, 290], 1 + i % 2, r())); }
      return out;
    },
  },
  newyear: {
    head: () => T.tophat(), neck: () => T.bowtie(),
    room(film) {
      const out = [], L = film.seconds, spots = [[110, 74, '#FF6F7D'], [646, 66, '#4C9BF5'], [560, 100, '#FFC83D'], [196, 104, '#40C463'], [690, 120, '#A67BF0']];
      for (let k = 0; k < 2; k++) spots.forEach(([x, y, c], i) => {
        const t = (.3 + i * L / 10 + k * L / 2) % (L - 1.6), p = film.part('burst', [x + k * 24, y - k * 6], T.burst(c, 44 + i % 3 * 8));
        p.set('size', .1, .1).set('fade', 0).cut('fade', t, 1).to('size', t, t + .6, [1, 1], 'out').to('fade', t + .6, t + 1.3, 0).cut('size', t + 1.4, [.1, .1]); out.push(p);
      });
      return out;
    },
  },
  spring: {
    head: (year, kind) => (year - 4) % 12 === 7 && kind.name !== 'sheep' ? T.horns() : T.festive(), neck: () => T.scarf('#E5484D', '#FFC83D'), end: () => T.scarfEnd('#E5484D', '#FFC83D'),   // 2027 is a year of the goat
    room(film, dark) {
      const out = [line(rope(9), dark ? '#8A5A3A' : '#C98B6B', 2.4)];
      [[72, 52], [164, 44], [578, 46], [672, 53]].forEach(([x, y], i) => out.push(film.part('lantern', [x, y - 30], film.part('hang', [0, 0], `<g transform="translate(0 30)">${T.lantern()}</g>`).wave('turn', -4, 4, 4, i * .21))));
      const r = steady(23); for (let i = 0; i < 12; i++) out.push(film.part('gold', [40 + r() * 680, 30 + r() * 140], T.spark(3 + r() * 3, '#FFC83D')).wave('fade', 1, .15, 3 + i % 4, r()));
      return out;
    },
  },
};

// returns what to hang in the room
export function dress(film, pet, { holiday, year, birthday, dark }) {
  const H = HOLIDAYS[holiday], put = (part, what) => part.inside.push(what), size = pet.kind.hatSize || 1;
  if (birthday || H) { put(pet.hat, group(birthday ? T.cone() : H.head(year, pet.kind), size === 1 ? null : { transform: `scale(${size})` })); pet.stretch = 1.02; pet.crown = (birthday ? 57 : 50) * size - pet.kind.hatAt[1]; pet.tall = Math.max(pet.kind.tall, pet.crown); }
  if (H) { pet.collar.inside.push(H.neck(year, pet.kind)); if (H.end) put(pet.drape, H.end()); }
  return H ? H.room(film, dark) : [];
}
