// The little plays. Each is one loop: something begins, something happens, and everybody goes back to their place.
// Times are seconds. x is the place on the floor, y is 0 on the floor and goes up as it gets smaller.
import * as T from './things.js';
import { GROUND, W, room } from './stage.js';
import { oval, line, rect } from './shapes.js';

const pop = (part, t, size = 1) => part.set('size', 0, 0).to('size', t, t + .28, [size, size], 'back');
const steady = n => { let v = n * 7919 % 233280; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };   // the same "random" every time

const floor = (film, pet) => film.part('floor', [0, GROUND], pet.root);

// small things that rise from the pet and fade: hearts, sparks, zeds
function rise(film, stage, draw, list) {
  for (const { t, x, y, dx = 0, up = 34, last = 1.3, size = 1 } of list) {
    const p = film.part('rise', [x, y], draw); stage.push(p);
    p.set('fade', 0).cut('fade', t, 1).to('fade', t + last * .6, t + last, 0);
    p.set('size', .2, .2).to('size', t, t + .3, [size, size], 'back').cut('size', t + last, [.2, .2]);
    p.set('move', 0, 0).to('move', t, t + last, [dx, -up], 'out').cut('move', t + last + .01, [0, 0]);
  }
}

export const scenes = {
  // a commit today: the squares of the contribution graph are what there is to eat
  dinner: {
    seconds: 16, room: 'mint', poster: 3.05, says: 'eating its dinner',
    play(film, pet, { meal = 6 }) {
      const bowlX = 474, places = [[-9, -37], [10, -36], [-27, -34], [27, -34], [0, -50], [-18, -48], [18, -48], [-8, -63], [9, -64]];
      const r = steady(meal), n = Math.max(2, Math.min(places.length, meal)), squares = [];
      const landed = i => 1.45 + i * Math.min(.26, 1.4 / (n - 1)), bite = i => 5.55 + (n - 1 - i) * (3.4 / n);
      for (let i = 0; i < n; i++) {
        const [x, y] = places[i], s = film.part('square', [bowlX + x, GROUND + y], film.part('squareTurn', [0, 0], T.square((i * 3 + 1) % 4)));
        const t = landed(i), gone = bite(i);
        s.set('move', 0, -260).to('move', t - .5, t, [0, 0], 'in').to('move', t, t + .1, [0, -7], 'out').to('move', t + .1, t + .2, [0, 0], 'in');
        s.inside[0].set('turn', -140 + r() * 60).to('turn', t - .5, t, (r() - .5) * 26, 'lin').cut('turn', gone + .2, s.inside[0].tracks.turn[0].v);
        s.to('size', gone, gone + .12, [0, 0], 'in').cut('move', gone + .2, [0, -260]).cut('size', gone + .3, [1, 1]);
        squares.push(s);
      }
      const full = landed(n - 1) + .3;
      pet.start('sit', 250).blink(.45);
      pet.perk(.95, 1.15).look(.95, 1.2, 11, -5).wide(1.2, 3.1); pet.mouthTo(1.2, 'oh'); pet.mouthTo(1.75, 'open');
      for (let i = 0; i < n; i++) pet.nod(landed(i) - .12, landed(i) - .06, 0, -2).nod(landed(i) - .05, landed(i) + .04, 0, 2);
      pet.nod(full, full + .1, 0, 0);
      const go = Math.max(3.35, full + .15), at = bowlX - 5 - pet.headAt('eat')[0], home = bowlX - 102;
      pet.go('stand', go, go + .35, 'back').walk(go + .36, Math.max(4.75, go + 1.4), at).look(4.6, 4.9, 6, 4);
      pet.go('eat', 4.85, 5.2); pet.eyesTo(5.2, 'glad'); pet.mouthTo(5.12, 'none');      // it is in the bowl
      for (let t = 5.3; t < 9.1; t += .48) pet.nod(t, t + .2, 2, 7).nod(t + .2, t + .48, 0, 0);
      pet.perk(9.1, 9.3, 0); pet.mouthTo(9.32, 'cat');
      pet.go('sit', 9.25, 9.65, 'out').slide(9.25, 9.65, home).look(9.3, 9.6, 3, 0); pet.eyesTo(9.7, 'open');
      pet.chew(9.75, 10.95, .3).blink(10.4).eyesTo(11.05, 'glad'); pet.mouthTo(11.05, 'open');
      pet.press(11.05, 11.2, 1.05, .93).press(11.2, 11.45, 1, 1, 'back').tilt(11.1, 11.5, -5).tilt(12.1, 12.4, 0);
      const stage = [];
      rise(film, stage, T.heart(9), [{ t: 11.15, x: home + 62, y: 96, dx: 14, up: 40 }, { t: 11.5, x: home - 48, y: 86, dx: -12, up: 34, size: .7 }]);
      pet.eyesTo(12.4, 'open'); pet.mouthTo(12.4, 'cat');
      pet.go('stand', 12.5, 12.8).walk(12.9, 14.5, 250).look(14.4, 14.6, 0, 0).turn(14.6, 1).go('sit', 14.7, 15.1, 'back').blink(15.5);
      return [film.part('bowlShade', [bowlX, GROUND], oval(0, 1, 52, 6, '#000', { opacity: .12 })), film.part('bowlBack', [bowlX, GROUND], T.bowlBack()), ...squares.slice().reverse(), floor(film, pet), film.part('bowl', [bowlX, GROUND], T.bowlFront()), ...stage];
    },
  },

  // somebody gave a star: it drops in, and it does not want to be caught
  star: {
    seconds: 16, room: 'dusk', poster: 12.1, says: 'chasing a star',
    play(film, pet, { stars = 1 }) {
      const back = [], front = [], r = steady(41);
      for (let i = 0; i < Math.min(14, 3 + stars * 2); i++) back.push(film.part('far', [40 + r() * (W - 80), 24 + r() * 90], T.spark(3 + r() * 4, '#FFD35C')).wave('fade', 1, .25, 3 + i % 4, r()));
      const S = film.part('star', [0, GROUND], film.part('starTurn', [0, 0], T.star(1.15))), roll = S.inside[0];
      S.set('move', 640, -270).to('move', .7, 1.5, [566, -20], 'in').to('move', 1.5, 1.85, [560, -62], 'out').to('move', 1.85, 2.2, [554, -20], 'in').to('move', 2.2, 2.42, [552, -36], 'out').to('move', 2.42, 2.64, [550, -20], 'in');
      roll.set('turn', -200).to('turn', .7, 2.64, 0, 'out');
      for (const t of [2.9, 3.3, 3.7]) roll.to('turn', t, t + .12, 10).to('turn', t + .12, t + .24, -10).to('turn', t + .24, t + .34, 0);
      const [hx, hy] = pet.headAt('stand'), top = Math.max(-196, hy - pet.crown - 14), land = 548 - hx, [sx, sy] = pet.headAt('sit');
      pet.start('sit', 215).blink(.4);
      pet.perk(.95, 1.1, 9).look(1, 1.25, 11, -5).wide(1.1, 2.5, 1.2); pet.mouthTo(1.1, 'oh');
      pet.look(1.5, 2, 12, 2); pet.mouthTo(2.4, 'cat');
      pet.go('crouch', 2.45, 2.8).wiggle(2.85, 3.95);
      // the first jump: just missed
      pet.go('stand', 4.1, 4.26).leap(4.1, 5.05, 64, { x: land });
      S.to('move', 4.4, 4.78, [450, -196], 'out').to('move', 4.78, 5.25, [352, -20], 'in').to('move', 5.25, 5.5, [346, -48], 'out').to('move', 5.5, 5.75, [342, -20], 'in');
      roll.to('turn', 4.4, 5.25, -360, 'lin').cut('turn', 5.26, 0);
      pet.look(5.05, 5.3, 8, 9).look(5.7, 5.9, -11, 5).look(6.2, 6.45, 11, 5); pet.mouthTo(5.25, 'oh'); pet.blink(5.55, 6.05);
      // it lands on the head
      S.to('move', 6.35, 6.75, [500, -202], 'out').to('move', 6.75, 7.08, [548, top], 'in');
      pet.nod(7.05, 7.15, 0, 7, 'out').nod(7.15, 7.4, 0, 0, 'back').look(7.05, 7.3, 0, -7).wide(7.1, 8.2, 1.22).droop(7.05, 7.2, 10);
      S.to('move', 7.08, 7.16, [548, top + 7], 'out').to('move', 7.16, 7.4, [548, top], 'back');
      pet.tilt(7.6, 7.85, -7).tilt(7.85, 8.15, 6).tilt(8.15, 8.4, 0); S.to('move', 7.6, 7.85, [541, top]).to('move', 7.85, 8.15, [554, top]).to('move', 8.15, 8.4, [548, top]);
      roll.to('turn', 7.6, 7.85, -7).to('turn', 7.85, 8.15, 6).to('turn', 8.15, 8.4, 0);
      pet.eyesTo(8.45, 'open'); pet.mouthTo(8.45, 'open'); pet.perk(8.45, 8.6, 9);
      // and off again; this time the pet is quicker
      S.to('move', 8.5, 8.95, [640, -196], 'out').to('move', 8.95, 9.5, [600, -150]).to('move', 9.5, 10.2, [566, -186]);
      roll.to('turn', 8.5, 10.2, 360, 'soft').cut('turn', 10.21, 0);
      pet.look(8.5, 8.9, 12, -7).go('crouch', 9.35, 9.7).go('stand', 9.9, 10.06).leap(9.9, 11, 60, { x: land + 12, legs: 24 });
      const held = film.part('held', [0, 6], T.star(1.15)).set('fade', 0); pet.bite.inside.push(held);
      S.to('move', 10.22, 10.36, [land + 5.6 + hx + pet.kind.biteAt[0], hy + pet.kind.biteAt[1] + 6 - pet.below(60, 'stand')], 'in');
      S.cut('fade', 10.36, 0); held.cut('fade', 10.36, 1); pet.eyesTo(10.36, 'glad'); pet.mouthTo(10.36, 'none'); pet.look(10.36, 10.7, 0, 0);
      pet.go('sit', 11.1, 11.45, 'back');
      const cx = land + 12 + sx, cy = GROUND + sy;
      rise(film, front, T.spark(9), [{ t: 11.3, x: cx - 74, y: cy - 34, dx: -18, up: 26 }, { t: 11.45, x: cx + 74, y: cy - 40, dx: 18, up: 24 }, { t: 11.75, x: cx - 66, y: cy + 16, dx: -20, up: 12, size: .7 }, { t: 11.6, x: cx + 70, y: cy + 18, dx: 20, up: 10, size: .7 }]);
      rise(film, front, T.heart(9), [{ t: 12, x: cx + 30, y: cy - 62, dx: 8, up: 18 }]);
      pet.press(11.9, 12.05, 1.05, .93).press(12.05, 12.3, 1, 1, 'back').tilt(12.3, 12.5, 5).tilt(12.7, 12.95, 0);
      // stars belong in the sky
      const mouth = [cx + pet.kind.biteAt[0], sy + pet.kind.biteAt[1] + 6];
      S.cut('move', 12.9, mouth); held.cut('fade', 13, 0); S.cut('fade', 13, 1); S.to('move', 13, 13.3, [cx + 14, sy - 14], 'out').to('move', 13.3, 14.1, [640, -270], 'in');
      pet.eyesTo(13, 'open'); pet.mouthTo(13, 'open'); pet.look(13.05, 13.4, 11, -7); pet.mouthTo(14.1, 'cat');
      roll.cut('turn', 13, -200);
      pet.perk(14, 14.2, 0).go('stand', 14, 14.25).look(14.1, 14.3, 5, 0).walk(14.3, 15.5, 215, { step: .2 }).look(15.4, 15.6, 0, 0).turn(15.5, 1).go('sit', 15.6, 15.95, 'out');
      return [...back, floor(film, pet), S, ...front];
    },
  },

  // nothing for weeks: fast asleep, and dreaming
  sleep: {
    seconds: 18, calm: true, room: 'night', poster: 9, says: 'asleep under a blanket',
    play(film, pet, { dark }) {
      const x = 372, c = room('night', dark), front = [], r = steady(7);
      const sky = [film.part('moon', [96, 66], T.moon(dark ? '#F4E9BF' : '#FFFFFF', c[0]))];
      for (let i = 0; i < 9; i++) sky.push(film.part('far', [170 + r() * 560, 22 + r() * 90], T.spark(2.5 + r() * 3, dark ? '#F4E9BF' : '#FFFFFF')).wave('fade', 1, .2, 2 + i % 3, r()));
      pet.start('sleep', 0); pet.shade.set('fade', 0); pet.eyesTo(0, 'shut'); pet.look(0, 0, 2, 5); pet.looking(2, 5); pet.droop(0, 0); pet.ears.forEach((e, i) => e.set('turn', (i ? 1 : -1) * (pet.kind.earTurn + 16)));
      pet.breaths.lie.waves = []; pet.breaths.lie.wave('size', [1, 1], [1, 1.035], 5); pet.float.waves = [];
      pet.cover.inside.push(film.part('blanket', [0, 0], T.blanket(film.id, pet.kind.suits.lie('').shape)).wave('size', [1, 1], [1, 1.035], 5));
      pet.head.wave('move', [0, 0], [0, -1.8], 5, .06);
      rise(film, front, T.zed(6, dark ? '#AEB8E8' : '#7F8BC9'), [{ t: .6, x: x + 108, y: 130, dx: 20, up: 42, last: 2.2, size: .8 }, { t: 2, x: x + 104, y: 126, dx: 34, up: 60, last: 2.4, size: 1.2 }, { t: 14.4, x: x + 108, y: 130, dx: 20, up: 42, last: 2.2, size: .8 }, { t: 15.4, x: x + 104, y: 126, dx: 34, up: 60, last: 2.4, size: 1.2 }]);
      // the dream: a fish swims by
      const cloud = dark ? '#3A4470' : '#FFFFFF';
      for (const [i, [cx, cy, cr]] of [[492, 118, 5], [512, 102, 8]].entries()) front.push(pop(film.part('dot', [cx, cy], oval(0, 0, cr, cr, cloud)), 4.6 + i * .25).to('size', 12.3 - i * .15, 12.45 - i * .15, [0, 0], 'in'));
      const swim = film.part('swim', [0, 0], pet.kind.treat()), dream = film.part('dream', [600, 74], oval(-34, 8, 30, 30, cloud) + oval(0, -8, 40, 40, cloud) + oval(38, 4, 31, 31, cloud) + oval(4, 16, 48, 24, cloud), swim);
      pop(dream, 5.1); dream.to('size', 12, 12.12, [1.12, 1.12], 'out').to('size', 12.12, 12.24, [0, 0], 'in');
      swim.set('move', 18, 4).to('move', 5.6, 7.6, [-16, -3]).to('move', 7.6, 9.6, [10, 3]).to('move', 9.6, 11.8, [-14, 0]).cut('move', 12.4, [18, 4]);
      swim.wave('turn', -7, 7, 18); front.push(dream);
      pet.chew(7, 8.5, .3).chew(9.4, 10.6, .3);
      // a twitch, a sigh, and on it sleeps
      pet.flick(12.3).nod(12.9, 13.6, 0, -4).nod(13.7, 14.3, 0, 0);
      return [...sky, film.part('cushion', [x + 4, GROUND], T.cushion(dark)), film.part('bed', [x, GROUND - 13], pet.root), ...front];
    },
  },

  // seven days or more in a row: the week lies on the floor, and every day lights up under its feet
  trick: {
    seconds: 11.2, room: 'sky', poster: 6.6, says: 'jumping over a whole week of commits',
    play(film, pet) {
      const days = 7, w = 52, gap = 11, x0 = 96, at = i => x0 + i * (w + gap), front = [], tiles = [];
      const touch = i => 1.62 + i * .42, mid = pet.headAt('stand')[0] / 2 - 4;       // the feet land in the middle of a tile
      for (let i = 0; i < days; i++) {
        const day = film.part('day', [at(i), GROUND], T.tile(w), film.part('lit', [0, 0], T.lit(Math.min(3, Math.floor(i / 2)), w)).set('fade', 0));
        day.inside[1].cut('fade', touch(i), 1).to('fade', 9.7 + i * .1, 10.2 + i * .1, 0);
        day.to('move', touch(i), touch(i) + .09, [0, 5], 'out').to('move', touch(i) + .09, touch(i) + .3, [0, 0], 'back');
        day.to('move', 6.3 + i * .08, 6.45 + i * .08, [0, -12], 'out').to('move', 6.45 + i * .08, 6.62 + i * .08, [0, 0], 'in');
        tiles.push(day);
      }
      pet.start('stand', -110).look(0, .01, 6, 0);
      pet.looking(6, 0); pet.mouthTo(0, 'open');
      pet.walk(.15, 1.16, at(0) - 62 - mid, { step: .16, swing: 34, ease: 'lin', bob: 6 });
      // hop, hop, hop
      const legs = [[pet.nearFront, -1], [pet.farFront, -1], [pet.nearHind, 1], [pet.farHind, 1]].map(([leg, k]) => [leg, k, leg.swing.now('turn')[0]]);
      for (let i = 0; i < days; i++) {
        const b = touch(i), a = i ? touch(i - 1) + .1 : 1.24, up = (a + b) / 2, sit = -11;
        pet.root.to('move', a, b, [at(i) - mid, 0], 'lin'); pet.x = at(i) - mid;
        pet.jump.to('move', a, up, [0, Math.min(sit - 10, -pet.below(41, 'stand'))], 'out').to('move', up, b, [0, sit], 'in');
        pet.press(b, b + .06, 1.07, .9, 'out').press(b + .06, b + .24, 1, 1, 'out');
        for (const [leg, k, v] of legs) leg.swing.to('turn', a, up - .02, v + 26 * k, 'out').to('turn', up, b, v);
      }
      // and over
      const end = touch(days - 1), out = 600 - mid, high = pet.hat.inside.length ? pet.below(78, 'stand') + 14 : 78;      // a hat has to go around, too
      pet.press(end + .3, end + .42, 1.12, .8, 'out').press(end + .42, end + .54, 1 - (pet.stretch - 1) * .8, pet.stretch, 'out').press(5.4, 5.5, 1, 1).press(5.5, 5.6, 1.14, .8, 'out').press(5.6, 5.9, 1, 1, 'back');
      pet.jump.to('move', end + .42, 5, [0, -high], 'out').to('move', 5, 5.5, [0, 0], 'in');
      pet.root.to('move', end + .42, 5.5, [out, 0], 'lin'); pet.x = out;
      pet.spin.to('turn', end + .46, 5.5, 360, 'lin').cut('turn', 5.52, 0);
      for (const [leg, k, v] of legs) leg.swing.to('turn', end + .42, end + .6, v + 38 * k, 'out').to('turn', 5.3, 5.48, v);
      pet.go('sit', 5.75, 6.05, 'back'); pet.eyesTo(6, 'glad'); pet.look(5.8, 6, 0, 0);
      pet.waveHand(6.05, 8.25);
      const [hx, hy] = pet.headAt('sit'), cx = out + hx, cy = GROUND + hy;
      rise(film, front, T.spark(11), [{ t: 6.05, x: cx - 72, y: cy - 30, dx: -20, up: 24 }, { t: 6.2, x: cx - 6, y: cy - 62, dx: 4, up: 14 }, { t: 6.35, x: cx + 82, y: cy - 44, dx: 14, up: 20 }, { t: 6.6, x: cx - 84, y: cy + 16, dx: -18, up: 8, size: .7 }]);
      pet.eyesTo(8.2, 'open'); pet.blink(8.6);
      pet.go('stand', 8.9, 9.15).look(8.9, 9.1, 6, 0).walk(9.2, 10.2, 850, { step: .16, swing: 34, ease: 'in', bob: 6 });
      pet.root.cut('move', 10.6, [-110, 0]);
      return [...tiles, floor(film, pet), ...front];
    },
  },

  // a pull request was merged: something nice comes down on a string
  treat: {
    seconds: 16, room: 'plum', poster: 7.2, says: 'enjoying a treat',
    play(film, pet, { dark }) {
      const front = [], K = pet.kind, up = 462, home = 226, [ex, ey] = pet.headAt('stand'), [cx, cy] = pet.headAt('sit');
      const hung = film.part('hung', [up, 40], film.part('sway', [0, 0], T.string(dark ? '#8B7AA0' : '#BBA6D2'), film.part('hungTreat', [0, 0], `<g transform="rotate(${K.hang ?? 90})">${K.treat()}</g>`)));
      const sway = hung.inside[0], bait = sway.inside[1];
      sway.wave('turn', -4, 4, 8);
      hung.set('move', 0, -90).to('move', .6, 1.7, [0, 34], 'back');
      hung.to('move', 4.78, 4.92, [K.biteAt[0] - 8, GROUND + ey + K.biteAt[1] + 4 - 61 - 40], 'in').to('move', 5, 5.6, [0, -90], 'soft'); bait.cut('fade', 4.92, 0).cut('fade', 14, 1);
      pet.start('sit', home).blink(.35);
      pet.perk(1, 1.15, 9).look(1.05, 1.3, 11, -5).wide(1.15, 2.3, 1.22); pet.mouthTo(1.15, 'oh'); pet.mouthTo(1.9, 'open');
      pet.go('stand', 2.1, 2.4).walk(2.45, 3.5, up - 14 - ex).look(3.2, 3.5, 6, -9).go('crouch', 3.6, 3.9).wiggle(3.95, 4.4);
      pet.go('stand', 4.5, 4.66).leap(4.5, 5.6, 62, { x: up - ex, legs: 20 });
      const held = film.part('held', [0, 4], K.treat()).set('fade', 0); pet.bite.inside.push(held);
      held.cut('fade', 4.92, 1).cut('turn', 4.92, K.hang ?? 90).to('turn', 4.92, 5.1, 0, 'out'); pet.eyesTo(4.92, 'glad'); pet.mouthTo(4.92, 'none'); pet.look(4.95, 5.2, 0, 0).perk(5.2, 5.4, 4);
      // home with it, very proud
      pet.look(5.7, 5.85, 6, 0).walk(5.85, 7.35, home, { step: .2 }).look(7.2, 7.4, 0, 0).turn(7.4, 1).go('sit', 7.6, 7.95, 'back');
      rise(film, front, T.spark(8), [{ t: 6.4, x: 300, y: 70, up: 20 }, { t: 7.2, x: 180, y: 84, up: 20, dx: -8 }]);
      // up it goes, and down in one gulp
      const toss = film.part('toss', [home + cx + K.biteAt[0], GROUND + cy + K.biteAt[1] + 4], film.part('tossTurn', [0, 0], K.treat())).set('fade', 0);
      pet.nod(8.3, 8.5, 0, 5).nod(8.5, 8.62, 0, -4, 'out').nod(8.7, 8.95, 0, 0);
      held.cut('fade', 8.56, 0); toss.cut('fade', 8.56, 1).to('move', 8.56, 9.0, [0, -118], 'out').to('move', 9.0, 9.46, [0, 0], 'in').cut('fade', 9.46, 0);
      toss.inside[0].to('turn', 8.56, 9.44, 360, 'lin'); toss.inside[0].cut('turn', 9.5, 0);
      pet.eyesTo(8.56, 'open'); pet.mouthTo(8.62, 'open'); pet.look(8.6, 8.8, 0, -7).look(9.4, 9.55, 0, 0);
      pet.mouthTo(9.47, 'cat'); pet.eyesTo(9.47, 'glad'); pet.press(9.46, 9.56, 1.07, .9, 'out').press(9.56, 9.85, 1, 1, 'back').chew(9.7, 11.3, .32);
      if (K.left) {                                                   // a cat is a tidy eater: the bones come out again
        pet.eyesTo(11.5, 'shut'); pet.mouthTo(11.5, 'oh'); pet.nod(11.45, 11.55, 3, 3, 'out').nod(11.6, 11.85, 0, 0);
        const rest = film.part('left', [home + cx + 8, GROUND + cy + 30], film.part('leftTurn', [0, 0], T.bones())).set('fade', 0);
        rest.cut('fade', 11.5, 1).to('move', 11.5, 11.72, [60, -34], 'out').to('move', 11.72, 12.05, [112, -cy - 38], 'in').to('move', 12.05, 12.2, [122, -cy - 50], 'out').to('move', 12.2, 12.35, [128, -cy - 38], 'in');
        rest.inside[0].to('turn', 11.5, 12.35, 372, 'out'); rest.to('fade', 13.9, 14.4, 0).cut('move', 14.5, [0, 0]); rest.inside[0].cut('turn', 14.5, 0);
        front.push(rest);
      }
      pet.eyesTo(12.3, 'glad'); pet.mouthTo(12.3, 'open');
      pet.press(12.3, 12.45, 1.05, .93).press(12.45, 12.7, 1, 1, 'back').tilt(12.4, 12.7, 5).tilt(13.4, 13.7, 0);
      rise(film, front, T.heart(9), [{ t: 12.5, x: home + cx + 40, y: GROUND + cy - 58, dx: 12, up: 26 }, { t: 12.9, x: home + cx - 44, y: GROUND + cy - 54, dx: -10, up: 24, size: .7 }]);
      pet.eyesTo(14.2, 'open'); pet.mouthTo(14.2, 'cat'); pet.perk(14.2, 14.4, 0).blink(14.9, 15.15);
      return [hung, floor(film, pet), toss, ...front];
    },
  },

  // the day the account was made, years ago
  birthday: {
    seconds: 16, room: 'rose', poster: 6.45, says: 'having a birthday',
    play(film, pet, { years = 1 }) {
      const front = [], cakeX = 500, home = 236, at = cakeX - (pet.kind.upright ? 112 : 128), r = steady(17), [hx, hy] = pet.headAt('stand');
      const numbers = String(years).split('').map(Number), candles = numbers.map((n, i) => {
        const x = (i - (numbers.length - 1) / 2) * 25, fire = film.part('fire', [x, -84], film.part('flicker', [0, 0], T.flame()).wave('size', [1, 1], [.86, 1.12], 27, i * .3));
        fire.to('size', 4.72 + i * .08, 4.82 + i * .08, [0, 0], 'in').to('size', 14 + i * .12, 14.3 + i * .12, [1, 1], 'back');
        return film.part('candle', [0, 0], `<g transform="translate(${x} -52)">${T.digit(n, ['#4C9BF5', '#8E6BF0', '#F0912F'][i % 3])}</g>`, fire);
      });
      const cake = film.part('cake', [cakeX, GROUND], oval(0, 1, 78, 7, '#000', { opacity: .1 }), T.cake(), ...candles);
      rise(film, front, line('M0 0Q-4-6 0-11T0-22', '#B9B4C4', 3.4), numbers.map((_, i) => ({ t: 4.85 + i * .08, x: cakeX + (i - (numbers.length - 1) / 2) * 25, y: 140, up: 34, last: 1.4 })));
      pet.start('sit', home).blink(.4); pet.eyesTo(1, 'open');
      pet.perk(.9, 1.05, 7).look(.95, 1.2, 10, 3).wide(1.05, 2, 1.2); pet.mouthTo(1.05, 'open');
      pet.go('stand', 2, 2.3).walk(2.36, 3.3, at).look(3.1, 3.3, 7, 0);
      // a deep breath, and out they go
      pet.eyesTo(3.6, 'shut'); pet.mouthTo(3.6, 'cat'); pet.nod(3.6, 4.3, -8, -5).press(3.6, 4.3, .98, 1.02).tilt(3.6, 4.3, -5);
      pet.mouthTo(4.42, 'oh'); pet.nod(4.4, 4.55, 8, 2, 'out').press(4.4, 4.55, 1.05, .95, 'out').tilt(4.4, 4.55, 4, 'out');
      for (let i = 0; i < 3; i++) { const w = film.part('wind', [at + hx + 52, GROUND + hy + 14 + i * 9], line('M0 0H20', '#FFFFFF', 3.4, { opacity: .9 })).set('fade', 0); w.cut('fade', 4.46 + i * .05, 1).to('move', 4.46 + i * .05, 4.86 + i * .05, [46, -14 + i * 2], 'out').to('fade', 4.86 + i * .05, 4.96 + i * .05, 0).cut('move', 5.1, [0, 0]); front.push(w); }
      pet.nod(5, 5.2, 0, 0).press(5, 5.2, 1, 1).tilt(5, 5.2, 0); pet.eyesTo(5.15, 'glad'); pet.mouthTo(5.15, 'open'); pet.look(5.1, 5.3, 0, 0);
      pet.leap(5.35, 6.15, 32, { legs: 18 }).leap(6.25, 7.05, 32, { legs: 18 });
      const paper = ['#FF6F7D', '#FFC83D', '#4C9BF5', '#40C463', '#A67BF0'];
      for (let i = 0; i < 26; i++) {
        const x = 50 + r() * 660, t = 5 + r() * 1.2, last = 2.2 + r() * 1.4, bit = film.part('paper', [x, 0], film.part('paperTurn', [0, 0], i % 3 ? rect(-5, -3.2, 10, 6.4, 1.6, paper[i % 5]) : oval(0, 0, 4, 4, paper[i % 5])).wave('size', [1, 1], [1, .25], 16 + i % 7));
        bit.set('move', 0, -14).to('move', t, t + last, [(r() - .5) * 90, 300], 'lin').cut('move', t + last + .02, [0, -14]); front.push(bit);
      }
      // a small taste
      pet.go('sit', 7.3, 7.6, 'back'); pet.eyesTo(7.9, 'open'); pet.mouthTo(7.9, 'cat'); pet.look(8, 8.2, 9, 3).go('stand', 8.4, 8.7).slide(8.5, 8.9, at + (pet.kind.upright ? 34 : 22));
      pet.eyesTo(8.95, 'shut'); pet.nod(8.95, 9.2, 20, 14).nod(9.3, 9.6, 0, 0); pet.eyesTo(9.7, 'open');
      const cream = film.part('cream', [pet.kind.biteAt[0], pet.kind.beak ? -20 : -11], [['#F2A0B0', 1.6], ['#FFFDF8', 0]].map(([c, more]) => oval(-4.5, 0, 6.5 + more, 5.5 + more, c) + oval(4.5, -.5, 6 + more, 5 + more, c) + oval(0, -4.5, 5.5 + more, 5 + more, c)).join('')).set('fade', 0); pet.bite.inside.push(cream);
      cream.cut('fade', 9.2, 1).to('fade', 12, 12.3, 0);
      pet.go('sit', 9.7, 10, 'back').look(9.7, 9.95, 0, 0).wide(10, 10.8, 1.15).blink(10.9); pet.eyesTo(11.2, 'glad'); pet.mouthTo(11.2, 'open'); pet.tilt(11.2, 11.45, 6).tilt(12.2, 12.4, 0);
      pet.eyesTo(12.6, 'open'); pet.mouthTo(12.6, 'cat');
      pet.go('stand', 12.7, 13).look(12.7, 12.9, 6, 0).perk(12.7, 12.9, 0).walk(13.1, 14.6, home).look(14.5, 14.7, 0, 0).turn(14.7, 1).go('sit', 14.85, 15.2, 'back').blink(15.5);
      return [cake, floor(film, pet), ...front];
    },
  },

  // back after a long time away: there you are!
  hello: {
    seconds: 14, room: 'sun', poster: 7.4, says: 'happy to see you again',
    play(film, pet) {
      const front = [], x = 336, [hx, hy] = pet.headAt('sit'), cx = x + hx, cy = GROUND + hy;
      pet.start('sit', x).look(0, .01, -9, 1); pet.looking(-9, 1); pet.blink(.5);
      pet.flick(.9).look(1.35, 1.55, 0, 0, 'back').perk(1.4, 1.55, 9).wide(1.5, 2.3, 1.25); pet.mouthTo(1.5, 'oh');
      pet.mouthTo(2.1, 'open'); pet.go('stand', 2.2, 2.4).leap(2.45, 3.2, 36, { legs: 20 }).look(3.1, 3.25, 8, 0);
      // once around the world
      pet.walk(3.3, 4.3, 860, { step: .13, swing: 38, ease: 'in', bob: 7 }); pet.root.cut('move', 4.35, [-120, 0]); pet.x = -120;
      const dust = [[430, 3.45], [540, 3.75], [650, 4], [120, 5], [210, 5.2]];
      for (const [px, t] of dust) { const p = film.part('dust', [px - 50, GROUND - 6], T.puff('#FFFFFF')).set('fade', 0); p.cut('fade', t, .9).to('fade', t + .15, t + .6, 0).to('move', t, t + .6, [-22, -12], 'out').cut('move', t + .7, [0, 0]); front.push(p); }
      pet.walk(4.5, 5.6, x, { step: .13, swing: 38, ease: 'out', bob: 7 }); pet.look(5.5, 5.7, 0, 0);
      pet.leap(5.75, 6.5, 40, { legs: 20 }); pet.eyesTo(6.2, 'glad'); pet.go('sit', 6.55, 6.85, 'back');
      pet.waveHand(6.9, 9.75);
      pet.tilt(7, 7.3, -6).tilt(9.2, 9.5, 0);
      rise(film, front, T.heart(10), [{ t: 6.2, x: cx - 70, y: cy - 24, dx: -20, up: 40 }, { t: 6.5, x: cx + 60, y: cy - 44, dx: 18, up: 26 }, { t: 7.3, x: cx - 60, y: cy - 34, dx: -14, up: 34, size: .8 }, { t: 7.9, x: cx + 8, y: cy - 60, dx: 6, up: 20, size: 1.1 }, { t: 8.7, x: cx - 74, y: cy - 10, dx: -18, up: 40, size: .7 }]);
      pet.leap(10, 10.75, 26, { legs: 0 }); pet.eyesTo(11.2, 'open'); pet.mouthTo(11.4, 'cat'); pet.perk(11.4, 11.6, 0).blink(11.8, 12).look(12.6, 13, -9, 1);
      return [floor(film, pet), ...front];
    },
  },

  // an ordinary day: somebody lands on the nose
  idle: {
    seconds: 16, room: 'sky', poster: 6.6, says: 'watching a butterfly',
    play(film, pet) {
      const x = 330, [hx, hy] = pet.headAt('sit'), [nx, ny] = pet.kind.noseAt, nose = [x + hx + nx, GROUND + hy + ny - 4], front = [];
      const flap = s => film.part('wing', [0, 0], film.part('wingSide', [0, 0], T.wing('#5B7CFA', '#A9BDFF')).set('size', s, 1));
      const wings = [flap(-1), flap(1)], fly = film.part('fly', [0, 0], film.part('flyTurn', [0, 0], ...wings, T.flyBody()));
      for (const w of wings) w.wave('size', [1, 1], [.3, 1], 48);
      fly.set('move', 790, 70); const go = (a, b, px, py, e) => fly.to('move', a, b, [px, py], e);
      go(.4, 1.1, 660, 120); go(1.1, 1.7, 580, 66); go(1.7, 2.4, 500, 104); go(2.4, 2.9, 430, 48); go(2.9, 3.5, nose[0] + 34, 40); go(3.5, 4.3, ...nose, 'soft');
      fly.inside[0].set('turn', -14).to('turn', 3.5, 4.3, 0);
      // small enough on the nose for both eyes to be seen
      fly.set('size', .86, .86).to('size', 3.5, 4.3, [.5, .5], 'soft').to('size', 7.78, 8.4, [.86, .86], 'out');
      pet.start('sit', x).blink(.3).look(.6, 1, 11, -2).perk(.6, .8, 7).look(1.1, 1.7, 11, -5).look(1.7, 2.4, 9, -2).look(2.4, 3.2, 4, -7).look(3.5, 4.3, 0, 0);
      pet.mouthTo(1, 'oh'); pet.mouthTo(3.3, 'cat');
      // cross-eyed
      pet.eyes.forEach((e, i) => e.whole.to('move', 4.25, 4.45, [i ? -6 : 6, 3], 'out').to('move', 7.1, 7.2, [0, 0]));
      pet.wide(4.3, 7, 1.12);
      for (const t of [4.9, 5.7]) pet.nod(t, t + .1, 1.5, 0).nod(t + .1, t + .2, -1.5, 0).nod(t + .2, t + .3, 0, 0);
      // a-a-a-choo
      for (const e of pet.eyes) { e.open.cut('fade', 7.1, 0); e.shut.cut('fade', 7.1, 1); } pet.eyesAre = 'shut';
      pet.mouthTo(7.1, 'oh'); pet.nod(7.1, 7.7, -6, -5).tilt(7.1, 7.7, -7); go(7.1, 7.7, nose[0] - 6, nose[1] - 5);
      pet.mouthTo(7.78, 'open'); pet.nod(7.76, 7.86, 9, 10, 'out').tilt(7.76, 7.86, 9, 'out').press(7.76, 7.86, 1.08, .9, 'out').droop(7.76, 7.86, 18);
      go(7.78, 8.1, nose[0] + 110, 34, 'out'); fly.inside[0].to('turn', 7.78, 8.4, 360, 'out').cut('turn', 8.45, 0);
      rise(film, front, T.puff('#FFFFFF'), [{ t: 7.8, x: nose[0] + 34, y: nose[1] + 16, dx: 34, up: -2, last: .7, size: .8 }]);
      pet.nod(8, 8.3, 0, 0).tilt(8, 8.3, 0).press(8, 8.3, 1, 1, 'back').perk(8.2, 8.4, 6); pet.mouthTo(8.4, 'cat'); pet.eyesTo(8.5, 'open'); pet.blink(8.8, 9.05);
      go(8.4, 9.4, nose[0] + 160, 84); go(9.4, 10.4, nose[0] + 90, 44); go(10.4, 12.4, 790, 40, 'in'); go(13, 13.5, 790, 70); fly.inside[0].cut('turn', 13.6, -14);
      pet.look(8.4, 8.8, 9, -4).look(10.6, 12, 11, -5).look(12.3, 12.6, 0, 2);
      // and a quick wash
      pet.wash(12.7, 14.85); pet.eyesTo(12.95, 'glad'); pet.tilt(12.7, 13, 8);
      pet.eyesTo(14.7, 'open'); pet.tilt(14.6, 14.9, 0).perk(14.9, 15.1, 0).look(14.8, 15.1, 0, 0).blink(15.4);
      return [floor(film, pet), fly, ...front];
    },
  },

  // a few quiet days: so... very... sleepy
  doze: {
    seconds: 16, calm: true, room: 'grey', poster: 10.6, says: 'nodding off',
    play(film, pet, { dark }) {
      const x = 330, front = [], c = dark ? '#A2A7B5' : '#8E94A6', [lx, ly] = pet.headAt('lie');
      pet.start('sit', x).blink(.5);
      pet.lids(1.1, 2.1, .55).lids(2.2, 2.5, .8); pet.nod(1.3, 2.9, 2, 12).tilt(1.3, 2.9, 5).droop(1.4, 2.6, 8); pet.eyesTo(2.5, 'shut'); pet.lids(2.55, 2.6, 0);
      // awake! nobody saw that
      pet.nod(3.5, 3.62, 0, -5, 'out').nod(3.62, 3.9, 0, 0).tilt(3.5, 3.62, 0, 'out').perk(3.5, 3.62, 8); pet.eyesTo(3.5, 'open'); pet.wide(3.52, 4.3, 1.2);
      pet.look(4.3, 4.5, -10, 0).look(4.9, 5.15, 10, 0).look(5.6, 5.8, 0, 0).blink(5.3, 6);
      pet.lids(6.4, 7.2, .55).lids(7.3, 7.6, .8); pet.nod(6.6, 7.9, -3, 13).tilt(6.6, 7.9, -6).droop(6.8, 7.8, 10); pet.eyesTo(7.6, 'shut'); pet.lids(7.65, 7.7, 0);
      pet.go('lie', 8.1, 8.9).nod(8.1, 8.9, 0, 0).tilt(8.1, 8.9, 0).press(8.85, 8.98, 1.06, .92, 'out').press(8.98, 9.3, 1, 1, 'back').look(8.2, 8.9, 2, 4);
      rise(film, front, T.zed(5.5, c), [{ t: 9.5, x: x + lx + 54, y: GROUND + ly - 36, dx: 20, up: 40, last: 2, size: .85 }, { t: 10.5, x: x + lx + 52, y: GROUND + ly - 40, dx: 30, up: 56, last: 2.2, size: 1.2 }]);
      pet.flick(12.6).flick(13.2, 0); pet.eyesTo(13.8, 'open'); pet.blink(14.1);
      pet.go('sit', 14.4, 14.9, 'back').look(14.4, 14.8, 0, 0).perk(14.4, 14.8, 0).blink(15.3);
      return [floor(film, pet), ...front];
    },
  },

  // the first day: a box with somebody in it
  arrive: {
    seconds: 15, room: 'mint', poster: 8.6, says: 'moving in',
    play(film, pet) {
      const boxX = 296, x = boxX - 14, out = 500, front = [], id = film.id + 'c';
      const flaps = [-1, 1].map(s => film.part('flap', [s * 84, -75], film.part('flapTurn', [0, 0], T.boxFlap(s))));
      const shake = film.part('shake', [boxX, GROUND], T.boxFront()), behind = film.part('behind', [boxX, GROUND], oval(0, 1, 96, 7, '#000', { opacity: .12 }), T.boxBack(), ...flaps);
      const rock = (t, k = 1) => { for (const b of [shake, behind]) for (let i = 0; i < 4; i++) b.to('move', t + i * .09, t + i * .09 + .09, [[-4, 5, -3, 0][i] * k, 0]); };
      const boxed = pet.headAt('box')[1], down = pet.tall - boxed - 68, peek = -76 - pet.kind.peek - boxed;      // nothing looks out of a closed box; then the rim is just under the nose
      pet.start('box', x); pet.jump.set('move', 0, down); pet.shade.set('fade', 0);
      rock(.7); rock(1.7, 1.4);
      flaps.forEach((f, i) => f.inside[0].to('turn', 2.4 + i * .08, 2.8 + i * .08, (i ? 1 : -1) * 208, 'back'));
      // ears, eyes, and quickly down again
      pet.jump.to('move', 2.9, 3.3, [0, peek], 'out'); pet.look(3.4, 3.6, -9, 0).look(4, 4.25, 9, 0).look(4.6, 4.8, 0, 0).wide(3.2, 3.8, 1.12).blink(3.95); pet.jump.to('move', 5, 5.15, [0, down], 'in'); rock(5.2, .7);
      // half a mouth above the rim would look like teeth, and the tip of a tail like nothing at all
      for (const part of pet.kind.beak ? [pet.tail] : [pet.mouth, pet.tail]) part.set('fade', 0).cut('fade', part === pet.mouth ? 6.12 : 5.5, 1).cut('fade', part === pet.mouth ? 12.3 : 13.1, 0);
      const [px] = pet.headAt('box'), paws = [-1, 1].map((s, i) => film.part('paw', [x - boxX + px + s * 40, -76], rect(-9, -8, 18, 17, 8, pet.kind.paw)).set('size', 1, 0).to('size', 3.05 + i * .07, 3.25 + i * .07, [1, 1], 'back').to('size', 4.95, 5.05, [1, 0], 'in'));
      shake.inside.push(...paws);
      // hop!
      pet.jump.to('move', 5.9, 6.24, [0, -pet.below(70, 'crouch')], 'out').to('move', 6.34, 6.85, [0, 0], 'in'); pet.root.to('move', 6.12, 6.85, [out, 0], 'lin'); pet.x = out;
      pet.go('crouch', 5.95, 6.2).go('stand', 6.55, 6.85); pet.mouthTo(6.05, 'open'); pet.shade.to('fade', 6.6, 6.85, 1);
      pet.press(6.85, 6.95, 1.14, .82, 'out').press(6.95, 7.25, 1, 1, 'back').go('sit', 7.4, 7.7, 'back'); pet.eyesTo(7.75, 'glad'); pet.perk(7.5, 7.7, 5);
      const [hx, hy] = pet.headAt('sit');
      pet.waveHand(7.9, 10.25);
      rise(film, front, T.heart(9), [{ t: 7.9, x: out + hx - 64, y: GROUND + hy - 34, dx: -14, up: 34 }, { t: 8.6, x: out + hx + 8, y: GROUND + hy - 60, dx: 4, up: 18, size: .8 }]);
      pet.eyesTo(10.3, 'open'); pet.mouthTo(10.3, 'cat'); pet.blink(10.7).look(10.8, 11, 6, 0);
      // boxes are still the best place
      pet.perk(11, 11.2, 0).go('stand', 11, 11.3).turn(11.35, -1);
      pet.press(11.6, 11.76, 1.1, .84, 'out').press(11.76, 11.9, 1 - (pet.stretch - 1) * .8, pet.stretch, 'out').press(12.5, 12.6, 1, 1);
      pet.jump.to('move', 11.76, 12.04, [0, -pet.below(38, 'box')], 'out').to('move', 12.12, 12.55, [0, down], 'in'); pet.root.to('move', 11.8, 12.14, [boxX + 6, 0], 'lin').cut('move', 13, [x, 0]); pet.x = x; pet.shade.to('fade', 11.76, 11.95, 0);
      pet.go('box', 11.8, 12.1).look(12, 12.3, 0, 0); pet.turn(12.86, 1); rock(12.55, 1.2);
      flaps.forEach((f, i) => f.inside[0].to('turn', 13.4 + i * .1, 13.8 + i * .1, 0, 'in'));
      return [behind, `<clipPath id="${id}"><path d="M0 0H${W}V280H${boxX + 86}V${GROUND - 4}H0Z"/></clipPath><g clip-path="url(#${id})">`, floor(film, pet), '</g>', shake, ...front];
    },
  },
};
