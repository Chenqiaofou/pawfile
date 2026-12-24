// The little sheep: mostly wool.
import { path, oval, line, soft } from './shapes.js';
import { clover } from './things.js';

const C = { wool: '#FFFBF2', shade: '#E9DDCB', line: '#DCCCB4', skin: '#F7CFAE', far: '#DDB08E', hoof: '#7A5A4C', farHoof: '#654A40', horn: '#D9AE74', hornDark: '#B98A50', ink: '#46322D', blush: '#FF8F7A' };
const puffs = (list, colour, more = 0) => list.map(([x, y, r]) => oval(x, y, r + more, r + more, colour)).join('');

const BODY = [[-14, -9, 18], [6, -19, 17], [28, -21, 17], [50, -17, 18], [66, 0, 18], [-18, 9, 15], [0, 18, 14], [20, 19, 14], [42, 18, 15], [60, 15, 14]];
const CAP = [[-33, -22, 15], [-18, -36, 16], [2, -42, 17], [21, -35, 16], [34, -21, 14]];

export const sheep = {
  name: 'sheep', call: 'woolly sheep', colours: C, back: 56, hatAt: [0, -50], biteAt: [0, 26], noseAt: [0, 11], top: 58, earAt: [44, -8], lap: C.wool, lid: C.skin, legsUnder: true, shade: .13,
  treat: () => clover(), hang: 0, wag: { wide: 9, times: 16 },
  tail: { parts: 2, long: 9, width: 19, tip: 0, coat: C.wool, end: C.wool, rings: [], ring: C.shade }, tailAt: [-20, -4],
  poses: { stand: { tail: 20, curl: 10 }, sit: { tail: 20, curl: 10 }, crouch: { tail: 30, curl: 10 }, eat: { tail: 24, curl: 8 }, sleep: { tail: 20, curl: 6 }, lie: { tail: 20, curl: 6 } },

  body: () => puffs(BODY, C.line, 1.8) + puffs(BODY, C.wool) + oval(24, 0, 46, 20, C.wool)
    + line('M-9-14Q-4-21 3-16M17-22Q23-28 30-22M-12 8Q-6 14 0 9M22 11Q28 17 35 11', C.line, 3),
  haunch: () => oval(0, 0, 25.5, 23.5, C.wool) + line('M-9-21C8-26 24-13 22 5M-8-4Q-2 3 5-3', C.line, 3),
  leg: (near, front) => line(`M0 ${front ? -26 : -12}V24`, near ? C.skin : C.far, 13.5) + path('M-7 21H7L9.5 31Q10 34 7 34H-6Q-9 34-8.5 31Z', near ? C.hoof : C.farHoof),

  ear: () => path('M-6-8C8-15 27-9 29 0C27 10 8 12-6 6Z', C.skin) + path('M2-4C10-8 20-5 22 0C20 5 10 6 2 3Z', '#EFA98F', { opacity: .7 }),
  head: () => {
    const horn = s => `<g transform="translate(${s * 38} -24) scale(${s} 1)">${path('M-8 6C-10-14 6-26 21-18C34-10 31 9 17 10C25 1 20-8 12-7C6-6 6 2 8 8Z', C.horn) + line('M-3-6L5-3M4-15L10-7M18-14L15-6', C.hornDark, 2.6)}</g>`;
    return horn(-1) + horn(1) + path('M0-34C28-34 48-18 48 8C48 32 28 43 0 43C-28 43-48 32-48 8C-48-18-28-34 0-34Z', C.skin)
      + puffs(CAP, C.line, 1.6) + puffs(CAP, C.wool) + path('M-34-24Q0-8 34-24L20-46H-20Z', C.wool) + line('M-20-32Q-13-38-7-31M8-33Q15-39 21-31', C.line, 3);
  },
  face: () => ({
    under: oval(-33, 20, 8, 5.5, C.blush, { opacity: .5 }) + oval(33, 20, 8, 5.5, C.blush, { opacity: .5 }),
    nose: soft('M-3 13.5H3L0 16.5Z', '#D9776A', 4), whiskers: '', eyes: { x: 22, y: 5, rx: 7.2, ry: 9.2 }, ink: C.ink, mouth: [0, 19], tongue: '#EE7F78',
  }),
};
