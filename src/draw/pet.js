// A pet: a head that always looks at you, a tail of small links, and a body. The body is drawn once for each way of
// holding it (standing, sitting, lying), as one whole outline, and never put together from tubes. While a pet sits down
// the head and the tail glide to their new places, and behind them one body takes the place of the other.
import { num } from './film.js';
import { path, oval, line } from './shapes.js';

const rad = Math.PI / 180;

// Every animal says in `poses` where things are, seen from the floor between its feet:
// suit: which body; body: how far that body is moved, turn: and turned around the hip; head, tail: where they sit;
// point: where the tail points to, curl: how it bends, hook: how its last third bends; front/hind: the near feet;
// paws/foot: how those legs are turned; low: the head is so near to the floor that a scarf has no room to hang
const rest = { body: [0, 0], turn: 0, curl: 0, front: [24, 0], hind: [-34, 0] };

export function makePet(film, look, { name = '', calm = false } = {}) {
  const id = film.id + name, p = (n, at, ...inside) => film.part(name + n, at, ...inside);
  const face = look.face(), e = face.eyes;

  // --- the head
  const eye = s => {
    const open = p('open' + s, [0, 0], oval(0, 0, e.rx, e.ry, face.ink) + oval(0, e.ry * .46, e.rx * .66, e.ry * .42, face.iris, { opacity: .55 })
      + oval(e.rx * .3, -e.ry * .38, e.rx * .4, e.ry * .35, '#FFF') + oval(-e.rx * .36, e.ry * .42, e.rx * .2, e.ry * .17, '#FFF', { opacity: .9 }));
    const glad = p('glad' + s, [0, 0], line(`M${-e.rx} 3.5Q0 ${-e.ry + 1} ${e.rx} 3.5`, face.ink, 3.9)).set('fade', 0);
    const shut = p('shut' + s, [0, 0], line(`M${-e.rx}-.5Q0 ${e.ry * .8} ${e.rx}-.5`, face.ink, 3.6)).set('fade', 0);
    return { whole: p('eye' + s, [s * e.x, e.y], open, glad, shut), open, glad, shut };
  };
  const left = eye(-1), right = eye(1);
  const mouths = look.mouths ? Object.fromEntries(Object.entries(look.mouths()).map(([n, d]) => [n, p('mouth-' + n, [0, 0], d).set('fade', +(n === 'cat'))])) : {
    cat: p('mouthCat', [0, 0], line('M-6.8 0Q-3.8 5.4 0 0Q3.8 5.4 6.8 0', face.ink, 2.5)),
    open: p('mouthOpen', [0, 0], path('M-7.4-.6Q-3.4 2.2 0-.8Q3.4 2.2 7.4-.6Q7.2 11 0 11Q-7.2 11-7.4-.6Z', face.ink) + path('M-4.6 8Q0 3.6 4.6 8Q3 11 0 11Q-3 11-4.6 8Z', face.tongue)).set('fade', 0),
    oh: p('mouthOh', [0, 0], oval(0, 3.6, 3.6, 4.4, face.ink)).set('fade', 0),
  };
  const mouth = p('mouth', face.mouth, ...Object.values(mouths));
  const ears = [-1, 1].map(s => p('ear' + s, [s * look.earAt[0], look.earAt[1]], p('earIn' + s, [0, 0], look.ear(s)).set('size', s, 1)).set('turn', s * look.earTurn));
  const cheeks = p('cheeks', [0, 0], face.under), features = p('features', [0, 0], left.whole, right.whole, mouth, face.nose);
  const hat = p('hat', look.hatAt), bite = p('bite', look.biteAt);
  const head = p('head', [0, 0], ...(look.earsFront ? [] : ears), look.head(id), `<g clip-path="url(#${id}${look.cheeks || 'h'})">`, cheeks, '</g>', ...(look.earsFront ? ears : []), features, bite, hat);
  // it goes up and down a little with every breath, and lags behind when the body bounces
  const float = p('float', [0, 0], head).wave('move', [0, 0], [0, calm ? .8 : 1.2], 5, .1);

  // --- the tail: many short links, each turning a little on the one before. Their round ends lie inside each other,
  // so the outline is one smooth bow however it swings
  const T = look.tail, n = T.parts, links = [], half = i => num((T.width - (T.thin || 0) * i) / 2);
  // as thick at its end as the next one at its beginning, or every joint would be a little step
  const link = i => { const a = half(i), b = half(i + 1); return `M0-${a}L${T.long}-${b}A${b} ${b} 0 0 1 ${T.long} ${b}L0 ${a}A${a} ${a} 0 0 1 0-${a}Z`; };
  for (let i = n - 1; i >= 0; i--) links[i] = p('tail' + i, [i ? T.long : 0, 0], links[i + 1], path(link(i), i >= n - T.tip ? T.end : T.rings.includes(i) ? T.ring : T.coat));
  const wag = calm ? {} : look.wag || {}, swing = (calm ? 22 : 34) / (n + 2);
  links.forEach((l, i) => i && l.wave('turn', -swing * (.4 + 1.1 * i / n), swing * (.4 + 1.1 * i / n), 5, i * .55 / n));      // the tip comes last
  const tail = p('tail', [0, 0], p('tailWag', [0, 0], p('tailDrag', [0, 0], links[0])));
  if (wag.wide) tail.inside[0].wave('turn', -wag.wide, wag.wide, wag.times);

  // --- the bodies, each with the soft shadow of the head on it: without that, two things of one colour melt together
  const hand = p('hand', look.handAt, look.hand()), suits = {}, unders = {}, breaths = {};
  const cast = path(look.outline, look.shadow, { opacity: .24 });
  for (const [s, draw] of Object.entries(look.suits)) {
    const { shape, art, front = '' } = draw(id + s);
    unders[s] = p('under' + s, [0, 0], cast);
    breaths[s] = p('breath' + s, [0, 0], `<clipPath id="${id}${s}"><path d="${shape}"/></clipPath>`, art, s === 'sit' ? hand : '', front, `<g clip-path="url(#${id}${s})">`, unders[s], '</g>').wave('size', [1, 1], [1, 1.02], 5);
    suits[s] = p('suit' + s, [0, 0], breaths[s]);
  }
  const leg = (n, near, front) => { const swing = p(n + 'Swing', [0, -34], look.leg(near, front)); return { step: p(n, [0, 0], swing), swing }; };
  const nearFront = leg('nearFront', true, true), farFront = leg('farFront', false, true), nearHind = leg('nearHind', true, false), farHind = leg('farHind', false, false);
  const four = { nearFront, farFront, nearHind, farHind }, [back, before] = (look.order || [['farHind', 'farFront'], ['nearHind', 'nearFront']]).map((names, i) => p(i ? 'before' : 'back', [0, 0], ...names.map(n => four[n].step)));
  const [hx, hy] = look.hipAt, hip = p('hip', [0, 0], p('hipTurn', [hx, hy], p('hipIn', [-hx, -hy], ...Object.values(suits))));

  const collar = p('collar', [0, 0], p('drape', [19, 44])), neck = p('neck', [0, 0], collar, float);
  const armSwing = p('armSwing', [0, 0], look.hand(true)), arm = p('arm', [0, 0], armSwing).set('fade', 0);  // the hand once more, for waving in front of the face
  const cover = p('cover', [0, 0]);                                     // a blanket goes here
  const swap = p('swap', [0, 0], tail, back, hip, before, cover, neck, arm);
  const squash = p('squash', [0, 0], swap);
  const spin = p('spin', [look.mid ?? 12, -60], p('spinIn', [-(look.mid ?? 12), 60], squash));       // for somersaults, around the middle
  const rock = p('rock', [0, 0], spin), flip = p('flip', [0, 0], rock);
  const jump = p('jump', [0, 0], flip);
  const shade = p('shade', [0, 0], oval(0, 0, 60, 6.5, '#000', { opacity: look.shade ?? .12 }));
  const root = p('root', [0, 0], shade, jump);

  return new Pet(film, look, { face, root, jump, flip, rock, spin, squash, swap, hip, hipTurn: hip.inside[0], suits, unders, breaths, back, before, neck, float, head, features, cheeks, mouth, mouths, eyes: [left, right], ears, tail, tailDrag: tail.inside[0].inside[0], links, hand, nearFront, farFront, nearHind, farHind, shade, hat, cover, bite, arm, armSwing, collar, drape: collar.inside[0] });
}

export class Pet {
  constructor(film, kind, parts) { Object.assign(this, { film, kind, ...parts, tall: kind.tall, crown: kind.top, stretch: 1.09, facing: 1, eyesAre: 'open', mouthIs: 'cat', pose: null }); }

  #pose(name) { return typeof name === 'string' ? { ...rest, ...this.kind.poses[name] } : name; }
  // where the middle of the head is in a pose, seen from the feet
  headAt(name = this.pose) { return this.#pose(name).head; }

  // where everything goes for a pose: first what glides there, then what belongs to one body only
  #glide(P) {
    const n = this.links.length - 1, T = this.kind.tail;
    return [[this.neck, 'move', P.head], [this.drape, 'size', [1, P.low ? .3 : 1]], [this.tail, 'move', P.tail], [this.tail, 'turn', [P.point]],
      ...this.links.slice(1).map((l, i) => [l, 'turn', [(i / n > .62 ? P.hook ?? P.curl : P.curl) / n]])];
  }
  #own(P) {
    const { front: F = [13, -1], hind: B = [13, -1] } = this.kind.far || {}, a = -P.turn * rad, [hx, hy] = this.kind.hipAt;
    const x = P.head[0] - 2 - P.body[0] - hx, y = P.head[1] + 6 - P.body[1] - hy;                                // the shadow falls a little below the head
    return [[this.hip, 'move', P.body], [this.hipTurn, 'turn', [P.turn]], [this.unders[P.suit], 'move', [hx + x * Math.cos(a) - y * Math.sin(a), hy + x * Math.sin(a) + y * Math.cos(a)]],
      ...(P.suit !== 'stand' ? [] : [
        [this.nearFront.step, 'move', P.front], [this.farFront.step, 'move', P.farFront || [P.front[0] + F[0], P.front[1] + F[1]]], [this.nearHind.step, 'move', P.hind], [this.farHind.step, 'move', [P.hind[0] + B[0], P.hind[1] + B[1]]],
        [this.nearHind.swing, 'turn', [P.foot || 0]], [this.farHind.swing, 'turn', [P.foot || 0]], [this.nearFront.swing, 'turn', [P.paws || 0]], [this.farFront.swing, 'turn', [P.farPaws ?? (P.paws || 0) * (this.kind.far?.mirror ? -1 : 1)]]])];
  }
  #seen(P) { return [...Object.entries(this.suits).map(([s, part]) => [part, +(s === P.suit)]), [this.back, +(P.suit === 'stand')], [this.before, +(P.suit === 'stand')]]; }
  start(name, x = 0) {
    this.pose = name; this.x = x; this.root.set('move', x, 0); const P = this.#pose(name);
    for (const other of ['stand', 'sit', 'lie']) for (const [part, ch, v] of this.#own(this.#pose(other))) part.set(ch, ...v);      // who waits behind the scenes stands ready
    for (const [part, ch, v] of [...this.#glide(P), ...this.#own(P)]) part.set(ch, ...v); for (const [part, v] of this.#seen(P)) part.set('fade', v); return this;
  }
  go(name, from, till, ease = 'io') {
    const was = this.#pose(this.pose), P = this.#pose(name), move = (list, a, b, e) => { for (const [part, ch, v] of list) if (part.now(ch).some((x, i) => Math.abs(x - v[i]) > .01)) part.to(ch, a, b, v, e); };
    this.pose = name; move(this.#glide(P), from, till, ease);
    if (was.suit === P.suit) { move(this.#own(P), from, till, ease); return this; }
    // another body: gather, change, and come out of it a little too big
    const mid = +(from + (till - from) * .4).toFixed(3), end = mid - .012, up = this.kind.upright ? 0 : 1, rise = this.kind.upright ? -44 : -9; this.film.swaps.add(mid);
    if (was.suit === 'stand') this.hipTurn.to('turn', from, end, P.suit === 'sit' ? -13 * up : 4 * up, 'in');
    // who gets up from the floor lifts the front first, and the rear stays where it is
    const [hx, hy] = this.kind.hipAt, x = -56 - hx, y = -2 - hy, a = rise * rad, kept = [x - x * Math.cos(a) + y * Math.sin(a), y - x * Math.sin(a) - y * Math.cos(a)];
    if (was.suit === 'lie') { this.hipTurn.to('turn', from, end, rise, 'in'); this.hip.to('move', from, end, kept, 'in'); }
    this.swap.to('size', from, mid, [1.05, .93], 'in').to('size', mid, till, [1, 1], 'back');
    for (const [part, v] of this.#seen(P)) if (part.now('fade')[0] !== v) part.cut('fade', mid, v);
    const cut = new Map(); for (const [part, ch, v] of [...(was.suit === 'stand' ? this.#own(this.#pose('stand')) : []), ...this.#own(P)]) cut.set(part.name + ch, [part, ch, v]);
    for (const [part, ch, v] of cut.values()) if (part.now(ch).some((x, i) => Math.abs(x - v[i]) > .01)) part.cut(ch, mid, v);
    if (P.suit === 'stand' && up) this.hipTurn.cut('turn', mid, P.turn + (was.suit === 'sit' ? -11 : 3)).to('turn', mid, till, P.turn, 'out');
    if (P.suit === 'lie') { this.hipTurn.cut('turn', mid, rise).to('turn', mid, till, 0, 'out'); this.hip.cut('move', mid, kept).to('move', mid, till, P.body, 'out'); }
    return this;
  }

  // --- the face
  #pick(all, key, t, which) { for (const [n, part] of Object.entries(all)) if (part.now('fade')[0] !== +(n === which)) part.cut('fade', t, +(n === which)); this[key] = which; }
  eyesTo(t, which) { for (const e of this.eyes) this.#pick({ open: e.open, glad: e.glad, shut: e.shut }, 'eyesAre', t, which); return this; }
  // 'none' while something is in front of it, or the corners stick out; a beak can stay
  mouthTo(t, which) { if (which === 'none' && this.kind.beak) which = 'cat'; this.#pick(this.mouths, 'mouthIs', t, which); return this; }
  blink(...times) { for (const t of times) for (const e of this.eyes) e.whole.to('size', t, t + .07, [1, .1], 'in').to('size', t + .1, t + .2, [1, 1], 'out'); return this; }
  wide(from, till, size = 1.18) { for (const e of this.eyes) e.whole.to('size', from, from + .14, [size, size], 'back').to('size', till - .16, till, [1, 1]); return this; }
  // turn the face: features slide over the head, which reads as a turn of the head
  look(from, till, x, y = 0) { for (const part of [this.features, this.cheeks]) part.to('move', from, till, [x, y]); return this; }
  looking(x, y = 0) { for (const part of [this.features, this.cheeks]) part.set('move', x, y); return this; }
  tilt(from, till, deg, ease = 'io') { this.head.to('turn', from, till, deg, ease); return this; }
  nod(from, till, x, y, ease = 'io') { this.head.to('move', from, till, [x, y], ease); return this; }
  perk(from, till, deg = 7) { this.ears.forEach((e, i) => e.to('turn', from, till, (i ? 1 : -1) * (this.kind.earTurn - deg), 'back')); return this; }
  droop(from, till, deg = 26) { return this.perk(from, till, -deg); }
  flick(t, which = 1) { const e = this.ears[which], v = e.now('turn')[0]; e.to('turn', t, t + .08, v + (which ? 16 : -16), 'out').to('turn', t + .08, t + .2, v).to('turn', t + .26, t + .34, v + (which ? 12 : -12), 'out').to('turn', t + .34, t + .5, v); return this; }
  chew(from, till, each = .3) { for (let t = from; t < till - each / 2; t += each) this.mouth.to('size', t, t + each / 2, [1.1, .55], 'io').to('size', t + each / 2, t + each, [1, 1], 'io'); return this; }

  // the near front paw goes up beside the face, and comes down again with rest()
  raise(from, till, x, y, deg) {
    const kept = this.kind.upright ? this.nearFront.step : this.hand, start = this.kind.upright ? this.nearFront.swing.now('turn')[0] : 0, at = this.kind.handAt;
    kept.cut('fade', from, 0); this.arm.cut('fade', from, 1).cut('move', from, at).to('move', from, till, [x, y], 'out');
    this.armSwing.cut('turn', from, start).to('turn', from, till, deg, 'out'); this.armFrom = [at, start, kept]; return this;
  }
  rest(from, till) { const [at, turn, kept] = this.armFrom; this.arm.to('move', from, till, at).cut('fade', till, 0).cut('move', till + .02, [0, 0]); this.armSwing.to('turn', from, till, turn).cut('turn', till + .02, 0); kept.cut('fade', till, 1); return this; }

  // hello there
  waveHand(from, till) {
    const { at, low, high } = this.kind.wave;
    this.raise(from, from + .25, ...at, high);
    for (let t = from + .3; t < till - .6; t += .4) this.armSwing.to('turn', t, t + .2, low).to('turn', t + .2, t + .4, high);
    return this.rest(till - .25, till);
  }
  // a cat washes its face, and the others have an itch
  wash(from, till) {
    const { at, deg, rub } = this.kind.wash;
    this.raise(from, from + .25, ...at, deg);
    for (let t = from + .3; t < till - .7; t += .5) { this.arm.to('move', t, t + .25, [at[0] + rub[0], at[1] + rub[1]]).to('move', t + .25, t + .5, at); this.nod(t, t + .25, 0, 3).nod(t + .25, t + .5, 0, 0); }
    return this.rest(till - .25, till);
  }
  // heavy eyelids: 0 is open, 1 is shut
  lids(from, till, down) {
    const { rx, ry } = this.face.eyes, h = ry * 2 + 9, id = this.film.id + 'eye';
    this.eyes.forEach((e, i) => {
      const low = i ? 2.4 : -2.4;                                                  // lower on the outside: sleepy. The other way around is angry
      if (!e.lid) { e.lid = this.film.part('lid', [0, 0], path(`M${-rx - 3} ${-ry - 6}H${rx + 3}V${ry + 1 + low}L${-rx - 3} ${ry + 1 - low}Z`, this.kind.lid) + line(`M${-rx - 3} ${ry + 1 - low}L${rx + 3} ${ry + 1 + low}`, this.face.ink, 2.6)).set('move', 0, -h - 2);
        e.open.inside.push(`<clipPath id="${id}${i}"><ellipse rx="${rx + 1.2}" ry="${ry + 1.2}"/></clipPath><g clip-path="url(#${id}${i})">`, e.lid, '</g>'); }
      e.lid.to('move', from, till, [0, (down - 1) * (h + 2)]);
    });
    return this;
  }

  // --- the body
  turn(t, way) { if (way === this.facing) return this; const was = this.facing; this.facing = way; this.flip.to('size', t, t + .07, [was * .3, 1], 'in').cut('size', t + .07, [way * .3, 1]).to('size', t + .07, t + .14, [way, 1], 'out'); return this; }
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
      if (this.kind.flap > 20) this.ears.forEach((e, k) => e.inside[0].to('turn', a, a + each, last ? 0 : (k ? -1 : 1) * (s > 0 ? 9 : 1)));
      this.float.to('turn', a, a + each, last ? 0 : s * 2.2).to('move', a, a + each / 2, [0, bob * .45], 'out').to('move', a + each / 2, a + each, [0, 0], 'in');      // the head comes a little later
    }
    return this;
  }
  slide(from, till, x, ease = 'io') { this.root.to('move', from, till, [x, 0], ease); this.x = x; return this; }
  // the wiggle before a jump: only the rear, the head stays on the prey
  wiggle(from, till) { const v = this.hipTurn.now('turn')[0], [x, y] = this.hip.now('move'); for (let t = from; t < till - .1; t += .24) { this.hipTurn.to('turn', t, t + .12, v + 3).to('turn', t + .12, t + .24, v - 1); this.hip.to('move', t, t + .12, [x - 2, y]).to('move', t + .12, t + .24, [x + 1, y]); } return this; }
  // how high it can go before the tip of the hat leaves the picture
  below(high, pose) { return Math.max(4, Math.min(high, 217 - this.stretch * (this.crown - this.headAt(pose)[1]))); }
  // a jump: sink, fly, land. `spin` turns the whole pet around once
  leap(from, till, high, { x = this.x, spin = 0, sink = .16, legs = 34 } = {}) {
    high = this.below(high);
    const up = from + sink, down = till - .3, mid = (up + down) / 2, kick = Math.min(.16, (down - up) / 2 - .01);
    if (Math.abs(x - this.x) > 4) this.turn(from, x > this.x ? 1 : -1);
    this.press(from, up, 1.1, .84, 'out').press(up, up + .14, 1 - (this.stretch - 1) * .8, this.stretch, 'out').press(down - .1, down, 1, 1).press(down, down + .1, 1.13, .82, 'out').press(down + .1, till, 1, 1, 'back');
    this.jump.to('move', up, mid, [0, -high], 'out').to('move', mid, down, [0, 0], 'in');
    this.shade.to('size', up, mid, [.6, .6], 'out').to('size', mid, down, [1, 1], 'in');
    const lag = Math.min(.14, mid - up); this.float.to('move', up, up + lag, [0, 5], 'out').to('move', mid, down - .02, [0, -4]).to('move', down, down + .1, [0, 6], 'out').to('move', down + .1, till, [0, 0], 'back');
    this.ears.forEach((e, i) => { const k = (i ? 1 : -1) * (this.kind.flap || 0), flap = e.inside[0]; if (k) flap.to('turn', up, up + lag, k * .4, 'out').to('turn', mid, down, -k).to('turn', down + .02, down + .14, k * .4, 'out').to('turn', down + .14, till, 0); });
    this.tailDrag.to('turn', up, up + lag, -20, 'out').to('turn', mid, down, 16).to('turn', down + .02, till, 0, 'back');
    if (x !== this.x) { this.root.to('move', up, down, [x, 0], 'lin'); this.x = x; }
    if (spin) this.spin.to('turn', up + .04, down - .04, 360 * spin, 'soft').cut('turn', down - .03, 0);
    if (legs) for (const [leg, k] of [[this.nearFront, -1], [this.farFront, -1], [this.nearHind, 1], [this.farHind, 1]]) { const v = leg.swing.now('turn')[0]; leg.swing.to('turn', up, up + kick, v + legs * k, 'out').to('turn', down - kick, down, v); }
    return this;
  }
}
