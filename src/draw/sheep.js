// The little sheep: mostly wool. The wool is one cloud, drawn as a row of bows from point to point.
import { path, oval, line, group } from './shapes.js';
import { clover } from './things.js';
import { num } from './film.js';

const C = { wool: '#FFFBF3', shade: '#F1E4D0', edge: '#DCCBB2', skin: '#F9D3B4', far: '#E3B794', light: '#FFE6D2', hoof: '#7B5B4E', farHoof: '#66493F', horn: '#E0B67C', hornDark: '#BD8D52', ink: '#46322D', iris: '#A0694F', blush: '#FF8F7A', shadow: '#A9845C' };
const cloud = points => points.map(([x, y], i) => { const [a, b] = points[(i + 1) % points.length], r = num(Math.hypot(a - x, b - y) * .55); return `${i ? '' : `M${x} ${y}`}A${r} ${r} 0 0 1 ${a} ${b}`; }).join('') + 'Z';
const mirror = half => [...half, ...half.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const wool = (id, shape, inside = '') => line(shape, C.edge, 3.6) + path(shape, C.wool) + group(inside, { clipPath: `url(#${id})` });

const HEAD = 'M0-34C16-34 30-30 38-19C45-8 47 4 44 15C40 32 25 40 0 40C-25 40-40 32-44 15C-47 4-45-8-38-19C-30-30-16-34 0-34Z';
const STAND = cloud([[-62, -46], [-54, -68], [-32, -77], [-10, -79], [10, -92], [34, -94], [54, -74], [63, -54], [56, -36], [36, -27], [14, -24], [-11, -24], [-34, -26], [-55, -32]]);
const SIT = cloud(mirror([[0, -86], [20, -80], [34, -66], [44, -48], [51, -28], [44, -9], [24, -2], [0, -4]]).map(([x, y]) => [x, y]));
const LIE = cloud([[-70, -22], [-62, -44], [-42, -58], [-18, -64], [6, -66], [30, -66], [54, -54], [68, -32], [64, -10], [42, 0], [16, 0], [-10, 0], [-36, 0], [-60, -4]]);
const CAP = cloud([[-39, -13], [-42, -31], [-27, -46], [-8, -52], [12, -52], [30, -44], [42, -29], [38, -13], [22, -19], [7, -15], [-8, -15], [-23, -19]]);
const HAND = 'M9.5-4C10 9 9.4 22 9 33H-9C-9.4 22-10 9-9.5-4C-6-13 6-13 9.5-4Z', HOOF = 'M-9.4 31Q0 27.5 9.4 31C11 35 11.8 38 11.6 41C11 45.5 8 47.5 3.5 47.5H-3.5C-8 47.5-11 45.5-11.6 41C-11.8 38-11 35-9.4 31Z';

export const sheep = {
  name: 'sheep', call: 'woolly sheep', outline: HEAD, hatAt: [0, -48], hatSize: 1.1, top: 56, tall: 58, paw: C.hoof, peek: 17, biteAt: [0, 25], noseAt: [0, 12], earAt: [39, -6], earTurn: 0, flap: 14, lid: C.skin, shadow: C.shadow, shade: .13, treat: () => clover(), hang: 0,
  hipAt: [-36, -34], order: [['farHind', 'farFront', 'nearHind', 'nearFront'], []], handAt: [12.8, -45.8], wave: { at: [30, -58], low: -110, high: -138 }, wash: { at: [28, -62], deg: -160, rub: [-4, -7] }, wag: { wide: 9, times: 16 },
  far: { front: [14, -1], hind: [15, -1] },
  tail: { parts: 2, long: 9, width: 19, tip: 0, coat: C.wool, end: C.wool, rings: [], ring: C.shade },
  poses: {
    stand: { suit: 'stand', head: [36, -87], tail: [-58, -54], point: 200, curl: 10, hind: [-38, 0] },
    crouch:{ suit: 'stand', low: 1, body: [-2, 10], turn: 9, head: [44, -62], tail: [-60, -46], point: 214, curl: 10, front: [40, 0], hind: [-38, 0] },
    eat:   { suit: 'stand', low: 1, turn: 11, head: [50, -60], tail: [-58, -56], point: 208, curl: 10, hind: [-38, 0] },
    sit:   { suit: 'sit', head: [0, -100], tail: [-44, -18], point: 190, curl: 10 },
    box:   { suit: 'sit', head: [0, -100], tail: [-24, -18], point: 190, curl: 10 },
    lie:   { suit: 'lie', low: 1, head: [32, -45], tail: [-64, -26], point: 190, curl: 10 },
    sleep: { suit: 'lie', low: 1, head: [32, -43], tail: [-64, -26], point: 190, curl: 10 },
  },

  suits: {
    stand: id => ({ shape: STAND, art: wool(id, STAND, path('M-80-36C-50-28 10-26 70-46V0H-80Z', C.shade, { opacity: .8 })) + line('M-44-56Q-39-64-31-58M-22-42Q-16-35-9-41M-46-38Q-41-31-34-36M-12-62Q-7-69 0-64', C.edge, 2.8) }),
    sit: id => ({ shape: SIT, art: oval(-34, -4.5, 12, 6.5, C.hoof) + oval(34, -4.5, 12, 6.5, C.hoof) + wool(id, SIT, path('M-70-16C-40-6 40-6 70-16V10H-70Z', C.shade, { opacity: .8 })) + line('M-38-40Q-33-47-26-42M38-40Q33-47 26-42M-39-20Q-33-14-27-19M39-20Q33-14 27-19', C.edge, 2.8)
      + `<g transform="translate(-12.8 -45.8)">${sheep.hand()}</g>`,
      front: path('M-31-78C-36-66-34-58-28-55C-27-47-19-43-12-46C-8-39 8-39 12-46C19-43 27-47 28-55C34-58 36-66 31-78Z', C.wool) + line('M-28-55C-27-47-19-43-12-46C-8-39 8-39 12-46C19-43 27-47 28-55', C.edge, 2.8) }),
    lie: id => ({ shape: LIE, art: wool(id, LIE, path('M-80-12C-40-4 20-4 80-12V10H-80Z', C.shade, { opacity: .8 })) + line('M-50-34Q-45-42-37-36M-28-48Q-22-55-15-50M-30-20Q-24-13-17-19', C.edge, 2.8)
      + path('M-42-13C-32-15-22-13-14-12V1H-42C-50 1-50-11-42-13Z', C.skin) + path('M-15-13C-7-15 0-13 1.5-6C2 0-2 1.5-6 1.5H-15Z', C.hoof) + path('M34-14H60V1H34C26 1 26-14 34-14Z', C.skin) + path('M57-14.5C65-16 72-14 73.5-7C74 0 70 1.5 66 1.5H57Z', C.hoof) }),
  },
  leg: (near, front) => path(front ? 'M-7-20C-7 0-7.5 10-7 22H7C7.5 10 7 0 7-20Z' : 'M-11-20C-10-4-8 8-7 22H7C8 8 10-4 11-20Z', near ? C.skin : C.far) + path('M-7.4 20H7.4L9.6 29C10 33 7 34.5 4 34.5H-4C-7 34.5-10 33-9.6 29Z', near ? C.hoof : C.farHoof),
  hand: up => path(HAND, C.skin) + (up ? line('M-8.4 30C-8.6 22-8.8 17-8.8 12M8.4 30C8.6 22 8.8 17 8.8 12', C.shadow, 1.7, { opacity: .35 }) : '') + path(HOOF, C.hoof),

  ear: () => path('M-8-8C4-15 22-10 29 2C31 8 26 12 18 12C8 13-4 11-8 5Z', C.skin) + path('M3-4C10-7 19-3 23 3C24 7 18 8 12 7C6 7 2 3 3-4Z', '#F2A78F', { opacity: .75 }),
  head: id => {
    const horn = s => `<g transform="translate(${s * 36} -29) scale(${s} 1)">${path('M-10 6C-12-12 4-23 18-16C31-9 29 8 16 9C22 1 18-7 11-6C5-5 5 2 7 8Z', C.horn) + line('M-4-5L4-2M3-13L9-6M15-13L13-5', C.hornDark, 2.3)}</g>`;
    return horn(-1) + horn(1) + `<clipPath id="${id}h"><path d="${HEAD}"/></clipPath>` + path(HEAD, C.skin) + group(path('M0 8C12 8 22 14 24 24C25 36 14 44 0 44S-25 36-24 24C-22 14-12 8 0 8Z', C.light), { clipPath: `url(#${id}h)` })
      + line(CAP, C.edge, 3.2) + path(CAP, C.wool) + line('M-22-34Q-16-41-9-36M8-38Q14-45 21-39', C.edge, 2.8);
  },
  face: () => ({
    under: oval(-32, 20, 7.5, 4.8, C.blush, { opacity: .5 }) + oval(32, 20, 7.5, 4.8, C.blush, { opacity: .5 }),
    nose: path('M-4.5 14Q0 12 4.5 14Q4 18 0 19.3Q-4 18-4.5 14Z', '#E58474'), eyes: { x: 20.5, y: 5, rx: 7.8, ry: 9.6 }, ink: C.ink, iris: C.iris, mouth: [0, 21.5], tongue: '#EE7F78',
  }),
};
