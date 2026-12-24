import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { draw, HOLIDAYS, PETS, SCENES } from '../src/draw/index.js';
import { Film } from '../src/draw/film.js';

const every = function* () { for (const pet of Object.keys(PETS)) for (const scene of SCENES) for (const holiday of [null, ...Object.keys(HOLIDAYS)]) for (const dark of [false, true]) yield { pet, scene, holiday, dark, year: 2027 }; };

// a very small XML reader: every tag closes, every attribute has quotes and is there only once. Inside <img> one mistake is enough, and nothing is shown
function wellFormed(svg) {
  const open = []; let at = 0;
  for (const m of svg.replace(/<style>[^<]*<\/style>/, '').matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"<]*")*)\s*(\/?)>|<|&(?!amp;|lt;|gt;|quot;)/g)) {
    assert.ok(m[2], `stray character near ${svg.slice(m.index, m.index + 60)}`);
    const names = [...m[3].matchAll(/([a-zA-Z:-]+)=/g)].map(a => a[1]); assert.equal(new Set(names).size, names.length, `twice the same in ${m[0]}`);
    if (m[1]) assert.equal(open.pop(), m[2]); else if (!m[4]) open.push(m[2]); at++;
  }
  assert.deepEqual(open, []); return at;
}

test('every pet can play every scene in every dress, light and dark', () => {
  let n = 0, biggest = 0;
  for (const what of every()) {
    const svg = draw(what); wellFormed(svg); n++; biggest = Math.max(biggest, svg.length);
    assert.ok(!/NaN|undefined|null|Infinity|\[object/.test(svg), JSON.stringify(what));
    assert.ok(!/<script|<image|<foreignObject|href|url\((?!#)|@import|@font-face|<text|\bon\w+=/.test(svg), 'nothing that an <img> on GitHub would not show');
    assert.match(svg, /prefers-reduced-motion:reduce/); assert.match(svg, /aria-label="An? [^"]+"/);
  }
  assert.equal(n, 4 * 10 * 4 * 2); assert.ok(biggest < 70 * 1024, `${biggest} bytes`);
});

test('the pictures of the README are fine too', () => {
  const docs = new URL('../docs/', import.meta.url), all = readdirSync(docs).filter(f => f.endsWith('.svg')); assert.ok(all.length > 25);
  for (const f of all) if (!f.startsWith('adopt')) wellFormed(readFileSync(new URL(f, docs), 'utf8'));
  for (const name of ['README.md', 'README.zh-CN.md']) for (const [, f] of readFileSync(new URL('../' + name, import.meta.url), 'utf8').matchAll(/(?:src|srcset)="docs\/([^"]+)"/g)) assert.ok(all.includes(f), `${name} wants ${f}`);
});

test('the same facts always give the same picture', () => { for (const what of every()) if (!what.holiday) assert.equal(draw(what), draw(what)); });

test('all numbers of commits, years and stars fit', () => {
  for (const meal of [undefined, 1, 2, 9, 50]) wellFormed(draw({ scene: 'dinner', meal }));
  for (const years of [1, 9, 10, 19, 108]) wellFormed(draw({ scene: 'birthday', years }));
  for (const stars of [1, 2, 500]) wellFormed(draw({ scene: 'star', stars }));
});

test('names inside a picture belong together', () => {
  for (const what of every()) {
    const svg = draw(what), ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]), used = [...svg.matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length); for (const u of used) assert.ok(ids.includes(u), u);
    const frames = new Set([...svg.matchAll(/@keyframes (\S+?)\{/g)].map(m => m[1])); for (const m of svg.matchAll(/animation:([a-z0-9]+) /g)) assert.ok(frames.has(m[1]), m[1]);
  }
});

test('the engine refuses a loop that does not close, and two orders at once', () => {
  const film = new Film('t', 10), a = film.part('a', [0, 0], '<g/>').to('move', 1, 2, [5, 0]);
  assert.throws(() => film.render(a), /does not come back/);
  assert.throws(() => a.to('move', 1.5, 3, [0, 0]), /still busy/); assert.throws(() => a.to('move', 9, 11, [0, 0]), /after the end/);
  a.to('move', 3, 4, [0, 0]); assert.match(film.render(a).style, /translate\(5px,0px\)/);
});
