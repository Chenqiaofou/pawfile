// The moving part. A Film is one loop. Things in it are parts (nested groups), and a scene tells each part
// where to be and when. At the end everything becomes plain CSS keyframes, so the picture needs no script.
//
// Rules for this file:
// - Every part turns and grows around its own 0,0. `at` says where that point sits in its parent.
// - What stands in the file without any animation is the poster: one good moment of the scene.
//   People who turned motion off, and programs that cannot play it, see that.
// - A loop has to end where it began. If a part does not come back, render() says so and stops.

const EASES = {
  io: [.45, 0, .55, 1], out: [.2, .7, .3, 1], in: [.6, 0, .9, .4], lin: [0, 0, 1, 1],
  back: [.3, 1.6, .5, 1], soft: [.4, 0, .2, 1],
};
const REST = { move: [0, 0], turn: [0], size: [1, 1], fade: [1] };

export const num = v => { const r = Math.round(v * 100) / 100; return String(Object.is(r, -0) ? 0 : r).replace(/^(-?)0\./, '$1.'); };
const css = {
  move: v => `translate(${num(v[0])}px,${num(v[1])}px)`,
  turn: v => `rotate(${num(v[0])}deg)`,
  size: v => `scale(${num(v[0])},${num(v[1])})`,
  fade: v => num(v[0]),
};
const still = {
  move: v => `translate(${num(v[0])} ${num(v[1])})`,
  turn: v => `rotate(${num(v[0])})`,
  size: v => `scale(${num(v[0])} ${num(v[1])})`,
};
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < .005);

function bezier([x1, y1, x2, y2], x) {
  let lo = 0, hi = 1, t = x;
  const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  for (let i = 0; i < 30; i++) { const v = f(x1, x2, t); if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
  return f(y1, y2, t);
}

class Part {
  constructor(film, name, at, inside) { Object.assign(this, { film, name, at, inside, tracks: {}, waves: [] }); }

  // where a channel starts
  set(channel, ...v) { this.tracks[channel] = [{ t: 0, v }]; return this; }
  now(channel) { const k = this.tracks[channel]; return k ? k[k.length - 1].v : REST[channel]; }

  // stay as you are until `from`, then be at v at `till`
  to(channel, from, till, v, ease = 'io') {
    if (!Array.isArray(v)) v = [v];
    if (!this.tracks[channel]) this.set(channel, ...REST[channel]);
    const keys = this.tracks[channel], last = keys[keys.length - 1];
    if (from < last.t - 1e-6) throw new Error(`${this.name}.${channel}: told to move at ${from}s while still busy until ${last.t}s`);
    if (till > this.film.seconds + 1e-6) throw new Error(`${this.name}.${channel}: ${till}s is after the end`);
    if (from > last.t + 1e-6) keys.push({ t: from, v: last.v, ease: 'lin' });
    keys.push({ t: till, v, ease });
    return this;
  }
  // change at once
  cut(channel, t, v) {
    if (t > 0) this.film.cuts.add(+t.toFixed(3));
    if (!Array.isArray(v)) v = [v];
    if (!this.tracks[channel]) this.set(channel, ...REST[channel]);
    const keys = this.tracks[channel], last = keys[keys.length - 1];
    if (t < last.t - 1e-6) throw new Error(`${this.name}.${channel}: told to change at ${t}s while still busy until ${last.t}s`);
    if (t < 1e-6) keys[0].v = v; else keys.push({ t, v, ease: 'cut' });
    return this;
  }
  // a small steady swing that goes on by itself: `times` per loop, `late` is a part of one swing
  wave(channel, a, b, times, late = 0) { this.waves.push({ channel, a: [].concat(a), b: [].concat(b), times, late }); return this; }

  // the same, but always onwards: from a to b, then at once from a again
  drift(channel, a, b, times, late = 0) { this.waves.push({ channel, a: [].concat(a), b: [].concat(b), times, late, on: true }); return this; }

  value(channel, t) {
    const keys = this.tracks[channel]; if (!keys) return REST[channel];
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1], b = keys[i];
      if (t >= b.t) continue;
      if (b.ease === 'cut') return a.v;
      const p = bezier(EASES[b.ease], (t - a.t) / (b.t - a.t));
      return a.v.map((v, k) => v + (b.v[k] - v) * p);
    }
    return keys[keys.length - 1].v;
  }
}

export class Film {
  constructor(id, seconds, poster = 0) { Object.assign(this, { id, seconds, poster, parts: [], cuts: new Set(), swaps: new Set(), rules: [], names: 0, seen: new Map() }); }

  part(name, at, ...inside) { const p = new Part(this, name, at, inside); this.parts.push(p); return p; }

  // everybody who wandered off goes back to where the loop began
  home(from, till, ease = 'io', only = () => true) {
    for (const p of this.parts) for (const [channel, keys] of Object.entries(p.tracks)) {
      if (!only(p) || same(keys[0].v, keys[keys.length - 1].v)) continue;
      const start = Math.max(from, keys[keys.length - 1].t);
      p.to(channel, start, Math.max(till, start), keys[0].v, ease);
    }
  }

  #name(body) {
    if (!this.seen.has(body)) this.seen.set(body, `${this.id}${(this.names++).toString(36)}`);
    return this.seen.get(body);
  }

  #animated(part, channel) {
    let keys = part.tracks[channel];
    if (!keys || keys.every(k => same(k.v, keys[0].v))) return null;
    if (!same(keys[0].v, keys[keys.length - 1].v)) throw new Error(`${part.name}.${channel} does not come back: starts at ${keys[0].v}, ends at ${keys[keys.length - 1].v}`);
    if (keys[keys.length - 1].t < this.seconds) keys = [...keys, { t: this.seconds, v: keys[0].v, ease: 'lin' }];
    // a key in the middle of a hold says nothing
    keys = keys.filter((k, i) => !(i && i < keys.length - 1 && same(k.v, keys[i - 1].v) && same(k.v, keys[i + 1].v)));
    const ease = {}; keys.slice(1).forEach((k, i) => { if (!same(k.v, keys[i].v)) ease[k.ease] = (ease[k.ease] || 0) + 1; });
    const main = Object.entries(ease).sort((a, b) => b[1] - a[1])[0][0];
    const word = e => e === 'cut' ? 'step-end' : e === 'lin' ? 'linear' : `cubic-bezier(${EASES[e].map(num)})`;
    const prop = channel === 'fade' ? 'opacity' : 'transform';
    const frames = new Map();
    keys.forEach((k, i) => {
      const next = keys[i + 1], other = next && next.ease !== main && !same(next.v, k.v) ? `;animation-timing-function:${word(next.ease)}` : '';
      const at = num(k.t / this.seconds * 100) + '%', body = `${prop}:${css[channel](k.v)}${other}`;
      frames.set(at, body);   // two keys in the same moment: the later one wins
    });
    const by = new Map(); for (const [at, body] of frames) by.set(body, [...(by.get(body) || []), at]);
    const name = this.#name([...by].map(([body, ats]) => `${ats}{${body}}`).join(''));
    const rest = `${prop}:${css[channel](part.value(channel, this.poster))}`;
    return { name, style: `animation:${name} ${this.seconds}s ${word(main)} infinite`, rest };
  }

  #draw(part) {
    let out = part.inside.map(x => x instanceof Part ? this.#draw(x) : x ?? '').join('');
    if (!out) return '';
    let fixed = '';           // transforms that never change, written inside out
    const wrap = (style, rest) => {
      const cls = this.#rule(`${style}${rest ? ';' + rest : ''}`);
      out = `<g class="${cls}">${fixed ? `<g transform="${fixed}">${out}</g>` : out}</g>`; fixed = '';
    };
    for (const w of part.waves) {
      const prop = w.channel === 'fade' ? 'opacity' : 'transform';
      const name = this.#name(w.on ? `0%{${prop}:${css[w.channel](w.a)}}to{${prop}:${css[w.channel](w.b)}}` : `0%,to{${prop}:${css[w.channel](w.a)}}50%{${prop}:${css[w.channel](w.b)}}`);
      const each = this.seconds / w.times, rest = w.on ? w.late : .5;
      wrap(`animation:${name} ${+each.toFixed(4)}s ${w.late ? `${+(-w.late * each).toFixed(3)}s ` : ''}${w.on ? 'linear' : 'ease-in-out'} infinite`, `${prop}:${css[w.channel](w.a.map((v, i) => v + (w.b[i] - v) * rest))}`);
    }
    for (const channel of ['size', 'turn', 'move', 'fade']) {
      const a = this.#animated(part, channel);
      if (a) { wrap(a.style, a.rest); continue; }
      const v = part.now(channel);
      if (same(v, REST[channel])) continue;
      if (channel === 'fade') { if (v[0] < .01) return ''; out = `<g opacity="${num(v[0])}"${fixed ? ` transform="${fixed}"` : ''}>${out}</g>`; fixed = ''; }
      else fixed = still[channel](v) + fixed;
    }
    if (part.at && (part.at[0] || part.at[1])) fixed = still.move(part.at) + fixed;
    return fixed ? `<g transform="${fixed}">${out}</g>` : out;
  }

  #rule(body) {
    const have = this.rules.find(r => r.body === body); if (have) return have.cls;
    const cls = `${this.id}-${this.rules.length.toString(36)}`; this.rules.push({ cls, body }); return cls;
  }

  render(root) {
    const inside = this.#draw(root);
    const frames = [...this.seen].map(([body, name]) => `@keyframes ${name}{${body}}`).join('');
    const rules = this.rules.map(r => `.${r.cls}{${r.body}}`).join('');
    return { inside, style: `${frames}${rules}@media(prefers-reduced-motion:reduce){g{animation:none!important}}` };
  }
}
