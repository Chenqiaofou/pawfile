// A pet made of joints. Four-legged ones share this skeleton: a body that turns around the hip, a head that
// always stays upright, a tail of small links. Poses only say where the joints are, so any pose can flow into any other.
import { path, oval, rect, line, group } from './shapes.js';

const rad = Math.PI / 180;

// hip: where the hip is; lean: how far the body is raised (lowered, below zero); head: where the head sits, seen from
// the chest; front/hind: where the near feet are; paws/foot: how the front/hind legs are turned (-90: flat on the floor)
export const POSES = {
  stand: { hip: [-30, -47], lean: 0, head: [20, -34], front: [26, 0], hind: [-34, 0], tail: 58, curl: 10 },
  sit:   { hip: [-22, -26], lean: 50, head: [9, -30], front: [27, 0], hind: [-14, 25], foot: -90, thigh: 1, lap: 1, tail: -2, curl: 9 },
  crouch:{ hip: [-32, -45], lean: -19, head: [28, -20], front: [40, 25], hind: [-36, 0], paws: -90, tail: 66, curl: 6 },
  eat:   { hip: [-30, -47], lean: -13, head: [38, -21], front: [24, 0], hind: [-34, 0], tail: 70, curl: 9 },
  sleep: { hip: [-34, -27], lean: 0, head: [30, -15], front: [38, 25], hind: [-22, 25], foot: -90, thigh: 1, paws: -90, tail: -20, curl: 6 },
  lie:   { hip: [-34, -26], lean: 0, head: [30, -17], front: [40, 25], hind: [-22, 25], foot: -90, thigh: 1, paws: -90, tail: -4, curl: 5 },
  box:   { hip: [-6, -26], lean: 64, head: [2, -30], front: [27, 0], hind: [-8, 25], foot: -90, thigh: 1, tail: 70, curl: 4 },
};

export function makePet(film, look, { name = '', calm = false } = {}) {
  const id = film.id + name, p = (n, at, ...inside) => film.part(name + n, at, ...inside);
  const face = look.face(), e = face.eyes;

  // --- the head
  const eye = s => {
    const open = p('open' + s, [0, 0], oval(0, 0, e.rx, e.ry, face.ink) + oval(2.2, -3.4, 2.6, 2.6, '#FFF') + oval(-2.2, 3.4, 1.3, 1.3, '#FFF', { opacity: .85 }));
    const glad = p('glad' + s, [0, 0], line('M-8 3Q0-8 8 3', face.ink, 4)).set('fade', 0);
    const shut = p('shut' + s, [0, 0], line('M-8-1Q0 7 8-1', face.ink, 4)).set('fade', 0);
    return { whole: p('eye' + s, [s * e.x, e.y], open, glad, shut), open, glad, shut };
  };
  const left = eye(-1), right = eye(1);
  const mouths = look.mouths ? Object.fromEntries(Object.entries(look.mouths()).map(([n, d]) => [n, p('mouth-' + n, [0, 0], d).set('fade', +(n === 'cat'))])) : {
    cat: p('mouthCat', [0, 0], line('M-9 0Q-8.5 6-4 6Q0 6 0 .5Q0 6 4 6Q8.5 6 9 0', face.ink, 2.8)),
    open: p('mouthOpen', [0, 0], path('M-9 1Q0 4 9 1Q9 15 0 15Q-9 15-9 1Z', face.ink) + path('M-5 11Q0 7 5 11Q3 15 0 15Q-3 15-5 11Z', face.tongue)).set('fade', 0),
    oh: p('mouthOh', [0, 0], oval(0, 6, 4, 5, face.ink)).set('fade', 0),
  };
  const mouth = p('mouth', face.mouth, ...Object.values(mouths));
  const ears = [-1, 1].map(s => p('ear' + s, [s * look.earAt[0], look.earAt[1]], p('earIn' + s, [0, 0], look.ear(s)).set('size', s, 1)).set('turn', s * 14));
  const features = p('features', [0, 0], face.under, p('whiskers', [0, 0], face.whiskers), left.whole, right.whole, mouth, face.nose);
  const hat = p('hat', look.hatAt), bite = p('bite', look.biteAt);
  const head = p('head', [0, 0], ...(look.earsFront ? [look.head(id), ...ears] : [...ears, look.head(id)]), features, bite, hat);

  // --- the tail: links, each turning on the one before
  const T = look.tail, links = [];
  let next = null;
  for (let i = T.parts - 1; i >= 0; i--) {
    const w = T.width - i * .3, end = i >= T.parts - T.tip;
    const own = line(`M0 0H${T.long}`, end ? T.end : T.coat, w) + (T.rings.includes(i) ? line(`M${T.long / 2} ${-w / 2 + 2.6}V${w / 2 - 2.6}`, T.ring, 5) : '');
    const link = p('tail' + i, [i ? T.long : 0, 0], next && T.rings.includes(i + 1) ? '' : '', own, next);
    links[i] = next = link;
  }
  // the tip is drawn first, so that the coat covers its round start
  for (const l of links) { const [, own, deeper] = l.inside; l.inside = [deeper, own]; }
  const wag = calm ? {} : look.wag || {};
  links.forEach((l, i) => i && l.wave('turn', -5 - i, 5 + i, 5, i * .09));
  const tail = p('tail', look.tailAt || [-20, -8], p('tailWag', [0, 0], links[0]));
  if (wag.wide) tail.inside[0].wave('turn', -wag.wide, wag.wide, wag.times);

  // --- legs and body
  const leg = (n, near, front) => { const swing = p(n + 'Swing', [0, -34], look.leg(near, front)); return { step: p(n, [0, 0], swing), swing }; };
  const nearFront = leg('nearFront', true, true), farFront = leg('farFront', false, true), nearHind = leg('nearHind', true, false), farHind = leg('farHind', false, false);
  const haunch = p('haunch', [0, 0], look.haunch());
  const lap = p('lap', [0, 0], look.lap ? path('M20-1L58-32V22Q58 24 56 24H34Z', look.lap) : '');      // sitting, the belly reaches down to the front legs: no wall may show through
  const breath = p('breath', [0, 0], look.body(id)).wave('size', [1, 1], [1, 1.025], 5);
  const chest = p('chest', [look.back, 0], p('upright', [0, 0], p('neck', [0, 0], p('collar', [0, 0]), head)));
  const upright = chest.inside[0], neck = upright.inside[0];
  const torso = p('torso', [0, 0], tail, breath);
  const headHip = p('headHip', [0, 0], p('headLean', [0, 0], chest));   // the same joints again, so that the head can be drawn over the legs
  const headLean = headHip.inside[0];
  const hip = p('hip', [0, 0], torso);
  const armSwing = p('armSwing', [0, 0], group(look.leg(true, true), null)), arm = p('arm', [0, 0], armSwing).set('fade', 0);  // the near front leg once more, for waving in front of the face
  const cover = p('cover', [0, 0]);                                     // a blanket goes here
  const squash = p('squash', [0, 0], farHind.step, lap, farFront.step, ...(look.legsUnder ? [nearFront.step, nearHind.step, hip, haunch] : [hip, nearFront.step, haunch, nearHind.step]), cover, headHip, arm);
  const spin = p('spin', [0, -60], p('spinIn', [0, 60], squash));       // for somersaults, around the middle
  const rock = p('rock', [0, 0], spin), flip = p('flip', [0, 0], rock);
  const jump = p('jump', [0, 0], flip);
  const shade = p('shade', [0, 0], oval(4, 0, 66, 7, '#000', { opacity: look.shade ?? .12 }));
  const root = p('root', [0, 0], shade, jump);

  return new Pet(film, look, { face, root, jump, flip, rock, spin, squash, hip, torso, headHip, headLean, upright, neck, head, features, mouth, mouths, eyes: [left, right], ears, tail, links, haunch, lap, nearFront, farFront, nearHind, farHind, shade, hat, breath, cover, bite, arm, armSwing, collar: neck.inside[0] });
}

export class Pet {
  constructor(film, kind, parts) { Object.assign(this, { film, kind, ...parts, facing: 1, eyesAre: 'open', mouthIs: 'cat', pose: null }); }

  #pose(name) { return typeof name === 'string' ? { ...POSES[name], ...this.kind.poses?.[name] } : name; }
  // where the middle of the head is in a pose, seen from the feet
  headAt(name = this.pose) { const P = this.#pose(name), a = P.lean * rad, long = this.kind.back; return [P.hip[0] + long * Math.cos(a) + P.head[0], P.hip[1] - long * Math.sin(a) + P.head[1]]; }

  // where every joint goes for a pose
  #joints(name) {
    const P = this.#pose(name);
    const a = -P.lean, { front: F = [15, -1], hind: B = [15, -1] } = this.kind.far || {}, out = [
      [this.hip, 'move', P.hip], [this.headHip, 'move', P.hip], [this.torso, 'turn', [a]], [this.headLean, 'turn', [a]], [this.upright, 'turn', [-a]],
      [this.neck, 'move', P.head], [this.haunch, 'move', [P.hip[0] - 1, P.hip[1] + 1]], [this.haunch, 'fade', [P.thigh ? 1 : 0]],
      [this.lap, 'move', P.hip], [this.lap, 'fade', [P.lap ? 1 : 0]],
      [this.nearFront.step, 'move', P.front], [this.farFront.step, 'move', [P.front[0] + F[0], P.front[1] + F[1]]],
      [this.nearHind.step, 'move', P.hind], [this.farHind.step, 'move', [P.hind[0] + B[0], P.hind[1] + B[1]]],
      [this.nearHind.swing, 'turn', [P.foot || 0]], [this.farHind.swing, 'turn', [P.foot || 0]],
      [this.nearFront.swing, 'turn', [P.paws || 0]], [this.farFront.swing, 'turn', [P.paws || 0]],
      [this.tail, 'turn', [180 + P.tail - a]],
    ];
    this.links.forEach((l, i) => i && out.push([l, 'turn', [P.curl * (i > 3 ? 1.5 : 1)]]));
    return out;
  }
  start(name, x = 0) { this.pose = name; this.x = x; this.root.set('move', x, 0); for (const [part, ch, v] of this.#joints(name)) part.set(ch, ...v); return this; }
  go(name, from, till, ease = 'io') { this.pose = name; for (const [part, ch, v] of this.#joints(name)) if (part.now(ch).some((x, i) => Math.abs(x - v[i]) > .01)) part.to(ch, from, till, v, ease); return this; }

  // --- the face
  #pick(all, key, t, which) { for (const [n, part] of Object.entries(all)) if (part.now('fade')[0] !== +(n === which)) part.cut('fade', t, +(n === which)); this[key] = which; }
  eyesTo(t, which) { for (const e of this.eyes) this.#pick({ open: e.open, glad: e.glad, shut: e.shut }, 'eyesAre', t, which); return this; }
  mouthTo(t, which) { this.#pick(this.mouths, 'mouthIs', t, which); return this; }
  blink(...times) { for (const t of times) for (const e of this.eyes) e.whole.to('size', t, t + .07, [1, .1], 'in').to('size', t + .1, t + .2, [1, 1], 'out'); return this; }
  wide(from, till, size = 1.18) { for (const e of this.eyes) e.whole.to('size', from, from + .14, [size, size], 'back').to('size', till - .16, till, [1, 1]); return this; }
  // turn the face: features slide over the head, which reads as a turn of the head
  look(from, till, x, y = 0) { this.features.to('move', from, till, [x, y]); return this; }
  tilt(from, till, deg, ease = 'io') { this.head.to('turn', from, till, deg, ease); return this; }
  nod(from, till, x, y, ease = 'io') { this.head.to('move', from, till, [x, y], ease); return this; }
  perk(from, till, deg = 7) { this.ears.forEach((e, i) => e.to('turn', from, till, (i ? 1 : -1) * (14 - deg), 'back')); return this; }
  droop(from, till, deg = 26) { return this.perk(from, till, -deg); }
  flick(t, which = 1) { const e = this.ears[which], v = e.now('turn')[0]; e.to('turn', t, t + .08, v + (which ? 16 : -16), 'out').to('turn', t + .08, t + .2, v).to('turn', t + .26, t + .34, v + (which ? 12 : -12), 'out').to('turn', t + .34, t + .5, v); return this; }
  chew(from, till, each = .3) { for (let t = from; t < till - each / 2; t += each) this.mouth.to('size', t, t + each / 2, [1.1, .55], 'io').to('size', t + each / 2, t + each, [1, 1], 'io'); return this; }

  // the near front paw goes up beside the face, and comes down again with rest()
  raise(from, till, x = 60, y = -62, deg = -140) {
    const [px, py] = this.nearFront.step.now('move'), start = this.nearFront.swing.now('turn')[0];
    this.nearFront.step.cut('fade', from, 0); this.arm.cut('fade', from, 1).cut('move', from, [px, py - 34]).to('move', from, till, [x, y], 'out');
    this.armSwing.cut('turn', from, start).to('turn', from, till, deg, 'out'); this.armFrom = [px, py - 34, start]; return this;
  }
  rest(from, till) { const [x, y, turn] = this.armFrom; this.arm.to('move', from, till, [x, y]).cut('fade', till, 0).cut('move', till + .02, [0, 0]); this.armSwing.to('turn', from, till, turn).cut('turn', till + .02, 0); this.nearFront.step.cut('fade', till, 1); return this; }

  // hello there
  waveHand(from, till) {
    const { at = [60, -62], low = -112, high = -140 } = this.kind.wave || {};
    this.raise(from, from + .25, ...at, high);
    for (let t = from + .3; t < till - .6; t += .4) this.armSwing.to('turn', t, t + .2, low).to('turn', t + .2, t + .4, high);
    return this.rest(till - .25, till);
  }
  // a cat washes its face, and the others have an itch
  wash(from, till) {
    const { at = [44, -56], deg = -166, rub = [-4, -8] } = this.kind.wash || {};
    this.raise(from, from + .25, ...at, deg);
    for (let t = from + .3; t < till - .7; t += .5) { this.arm.to('move', t, t + .25, [at[0] + rub[0], at[1] + rub[1]]).to('move', t + .25, t + .5, at); this.nod(t, t + .25, 0, 3).nod(t + .25, t + .5, 0, 0); }
    return this.rest(till - .25, till);
  }
  // heavy eyelids: 0 is open, 1 is shut
  lids(from, till, down) {
    const { rx, ry } = this.face.eyes, h = ry * 2 + 4, id = this.film.id + 'eye';
    this.eyes.forEach((e, i) => {
      if (!e.lid) { e.lid = this.film.part('lid', [0, 0], rect(-rx - 3, -ry - 3, rx * 2 + 6, h, 0, this.kind.lid) + line(`M${-rx - 3} ${h - ry - 3}H${rx + 3}`, this.face.ink, 2.6)).set('move', 0, -h - 2);
        e.open.inside.push(`<clipPath id="${id}${i}"><ellipse rx="${rx + .6}" ry="${ry + .6}"/></clipPath><g clip-path="url(#${id}${i})">`, e.lid, '</g>'); }
      e.lid.to('move', from, till, [0, (down - 1) * (h + 2)]);
    });
    return this;
  }

  // --- the body
  turn(t, way) { if (way === this.facing) return this; this.facing = way; this.flip.to('size', t, t + .14, [way, 1]); return this; }
  press(from, till, sx, sy, ease = 'io') { this.squash.to('size', from, till, [sx, sy], ease); return this; }
  // on foot to x. One step of a leg takes `step` seconds
  walk(from, till, x, { step = .26, swing = 24, ease = 'soft', bob = 3 } = {}) {
    const way = x > this.x ? 1 : -1; this.turn(Math.max(0, from - .14), way);
    this.root.to('move', from, till, [x, 0], ease); this.x = x;
    const steps = Math.max(2, 2 * Math.round((till - from) / step / 2)), each = (till - from) / steps;
    const legs = [[this.nearFront, 1], [this.farFront, -1], [this.nearHind, -1], [this.farHind, 1]].map(([leg, k]) => [leg, k, leg.swing.now('turn')[0]]);
    for (let i = 0; i < steps; i++) {
      const a = from + i * each, s = i % 2 ? -1 : 1, last = i === steps - 1;
      for (const [leg, k, v] of legs) leg.swing.to('turn', a, a + each, last ? v : v - swing * s * k, i ? 'io' : 'out');
      if (this.kind.waddle) this.rock.to('turn', a, a + each, last ? 0 : s * this.kind.waddle, 'io');
      this.jump.to('move', a, a + each / 2, [0, -bob], 'out').to('move', a + each / 2, a + each, [0, 0], 'in');
    }
    return this;
  }
  slide(from, till, x, ease = 'io') { this.root.to('move', from, till, [x, 0], ease); this.x = x; return this; }
  // the wiggle before a jump
  wiggle(from, till) { const [x, y] = this.hip.now('move'); for (let t = from; t < till - .1; t += .22) this.hip.to('move', t, t + .11, [x, y - 4]).to('move', t + .11, t + .22, [x, y + 2]); return this; }
  // a jump: sink, fly, land. `spin` turns the whole pet around once
  leap(from, till, high, { x = this.x, spin = 0, sink = .16, legs = 34 } = {}) {
    const up = from + sink, down = till - .3, mid = (up + down) / 2, kick = Math.min(.16, (down - up) / 2 - .01);
    if (Math.abs(x - this.x) > 4) this.turn(from, x > this.x ? 1 : -1);
    this.press(from, up, 1.1, .84, 'out').press(up, up + .14, .93, 1.09, 'out').press(down - .1, down, 1, 1).press(down, down + .1, 1.13, .82, 'out').press(down + .1, till, 1, 1, 'back');
    this.jump.to('move', up, mid, [0, -high], 'out').to('move', mid, down, [0, 0], 'in');
    this.shade.to('size', up, mid, [.6, .6], 'out').to('size', mid, down, [1, 1], 'in');
    if (x !== this.x) { this.root.to('move', up, down, [x, 0], 'lin'); this.x = x; }
    if (spin) this.spin.to('turn', up + .04, down - .04, 360 * spin, 'soft').cut('turn', down - .03, 0);
    if (legs) for (const [leg, k] of [[this.nearFront, -1], [this.farFront, -1], [this.nearHind, 1], [this.farHind, 1]]) { const v = leg.swing.now('turn')[0]; leg.swing.to('turn', up, up + kick, v + legs * k, 'out').to('turn', down - kick, down, v); }
    return this;
  }
}
