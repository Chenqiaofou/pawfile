// The puppy: floppy ears, a big nose, and a tail that cannot keep still.
import { path, oval, line, soft, group } from './shapes.js';
import { bone } from './things.js';

const C = { coat: '#D69A63', dark: '#A96A3D', far: '#B97D49', cream: '#FFF4E4', farCream: '#EBDAC2', ink: '#3F2D2A', blush: '#FF8F6B', nose: '#4A3331', tongue: '#F2787A' };

export const dog = {
  name: 'dog', call: 'brown puppy', colours: C, back: 58, hatAt: [0, -37], biteAt: [0, 27], noseAt: [0, 11], top: 45, earAt: [43, -29], earsFront: true, lap: C.cream, lid: C.cream,
  treat: () => bone(), wag: { wide: 13, times: 40 },
  tail: { parts: 5, long: 10, width: 14, tip: 2, coat: C.coat, end: C.cream, rings: [], ring: C.dark }, tailAt: [-19, -14],
  poses: { stand: { tail: 66, curl: 17 }, sit: { tail: 24, curl: 14 }, crouch: { tail: 74, curl: 15 }, eat: { tail: 74, curl: 16 }, sleep: { tail: 4, curl: 8 }, lie: { tail: 14, curl: 9 } },

  body: id => {
    const shape = 'M-26 1C-26-21-12-29 9-28.5C25-28 40-30 56-29C75-27 85-15 85 0C85 18 72 26 52 26H8C-15 26-26 20-26 1Z';
    return `<clipPath id="${id}b"><path d="${shape}"/></clipPath>` + path(shape, C.coat) + group(
      oval(76, 10, 28, 27, C.cream) + oval(30, 31, 34, 11, C.cream) + oval(12, -26, 27, 17, C.dark, { opacity: .85 }) + oval(62, -22, 47, 44, C.dark, { opacity: .25 }), { clipPath: `url(#${id}b)` });
  },
  haunch: () => oval(0, 0, 25, 23, C.coat) + line('M-7-21.5C9-24 23-12 21 6', C.dark, 2.4, { opacity: .5 }),
  leg: (near, front) => line(`M0 ${front ? -30 : -14}V24`, near ? C.coat : C.far, 17.5) + path('M-9 18Q-9 16-7 16H7Q9 16 9 18V25Q14 26 14 30.5Q14 34 9 34H-3.5Q-9 34-9 29Z', near ? C.cream : C.farCream),

  ear: () => path('M-13-4C-4-13 12-10 17 4C23 22 21 44 10 48C-3 52-13 34-14 18Z', C.dark) + path('M-6 2C2-4 9 0 12 9C15 22 14 36 8 39C0 41-6 28-7 17Z', '#C08152', { opacity: .55 }),
  head: () => {
    const shape = 'M0-45C32-45 54-28 56 2C58 29 36 44 0 44C-36 44-58 29-56 2C-54-28-32-45 0-45Z';
    return path(shape, C.coat) + path('M0-45C9-45 12-38 11-22C10-8 20-4 38-4C52-4 57 0 56 8C55 31 34 44 0 44C-34 44-55 31-56 8C-57 0-52-4-38-4C-20-4-10-8-11-22C-12-38-9-45 0-45Z', C.cream);
  },
  face: () => ({
    under: oval(-41, 18, 8, 5.5, C.blush, { opacity: .45 }) + oval(41, 18, 8, 5.5, C.blush, { opacity: .45 }),
    nose: soft('M-6 9H6L0 15Z', C.nose, 7) + oval(-3, 8.6, 2.6, 1.5, '#FFF', { opacity: .55 }),
    whiskers: line('M-34-13Q-28-18-21-15M34-13Q28-18 21-15', C.dark, 3.4), eyes: { x: 26, y: 3, rx: 7.6, ry: 9.4 }, ink: C.ink, mouth: [0, 19.5], tongue: C.tongue,
  }),
};
