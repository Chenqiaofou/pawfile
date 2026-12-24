// The penguin: the same joints, but it stands up straight. Its front legs are wings, and it naps on its belly.
import { path, oval, line, group } from './shapes.js';
import { fish } from './things.js';

const C = { coat: '#4C6091', dark: '#3B4C78', far: '#3B4C78', white: '#FFFFFF', shade: '#DFE6F2', beak: '#FFB02E', beakDark: '#EE8F1C', ink: '#2B3350', blush: '#FF9FA0' };

export const penguin = {
  name: 'penguin', call: 'little penguin', colours: C, back: 40, hatAt: [0, -36], biteAt: [0, 22], noseAt: [0, 11], top: 44, earAt: [0, 0], lid: C.white, waddle: 6,
  treat: () => fish(), left: true, wag: { wide: 10, times: 16 },
  far: { front: [62, 0], hind: [29, 0] }, wave: { at: [-31, -74], low: 118, high: 146 }, wash: { at: [-26, -72], deg: 152, rub: [3, -4] },
  tail: { parts: 2, long: 10, width: 14, tip: 0, coat: C.dark, end: C.dark, rings: [], ring: C.dark }, tailAt: [-20, -16],
  poses: {
    stand: { hip: [-3, -36], lean: 88, head: [4, -26], front: [-31, -40], hind: [-15, 0], paws: 10, tail: -14, curl: 0 },
    sit:   { hip: [-3, -31], lean: 88, head: [4, -26], front: [-31, -36], hind: [-15, 0], foot: 0, thigh: 0, paws: 10, tail: -14, curl: 0 },
    crouch:{ hip: [-12, -33], lean: 56, head: [16, -18], front: [-22, -30], hind: [-15, 0], paws: 46, tail: 10, curl: 0 },
    eat:   { hip: [-12, -36], lean: 50, head: [34, 12], front: [-22, -34], hind: [-15, 0], paws: 40, tail: 10, curl: 0 },
    sleep: { hip: [-24, -29], lean: 0, head: [44, -15], front: [-2, 6], hind: [-34, 23], foot: 90, thigh: 0, paws: 66, tail: 10, curl: 0 },
    lie:   { hip: [-24, -29], lean: 0, head: [44, -15], front: [-2, 6], hind: [-34, 23], foot: 90, thigh: 0, paws: 66, tail: 10, curl: 0 },
    box:   { hip: [-3, -31], lean: 88, head: [4, -26], front: [-31, -36], hind: [-15, 0], foot: 0, thigh: 0, paws: 10, tail: -14, curl: 0 },
  },

  body: id => {
    const shape = 'M-31 0C-31-24-18-38 6-37C30-36 52-32 60-20C66-10 66 10 60 20C52 33 30 37 6 38C-18 38-31 24-31 0Z';
    return `<clipPath id="${id}b"><path d="${shape}"/></clipPath>` + path(shape, C.coat) + group(path('M-26 6C-26-16-12-24 10-23C40-22 60-14 72 4C66 34 40 44 6 44C-16 44-26 28-26 6Z', C.white) + oval(62, -4, 20, 44, C.dark, { opacity: .16 }), { clipPath: `url(#${id}b)` });
  },
  haunch: () => '',
  leg: (near, front) => front
    ? (near ? path('M-9-4C-8-12 6-13 9-4C13 14 10 36 0 45C-11 40-14 14-9-4Z', C.dark) + line('M-3 2Q-6 18-2 32', C.coat, 4) : path('M-9-4C-6-13 8-12 9-4C14 14 11 40 0 45C-10 36-13 14-9-4Z', C.far))
    : oval(5, 28, 15, 6.5, near ? C.beak : C.beakDark) + line('M8 25.5L13 30M1 25.5L4 31', near ? C.beakDark : '#D97B12', 2.4),

  ear: () => '',
  head: () => path('M0-44C32-44 54-27 54 2C54 29 33 43 0 43C-33 43-54 29-54 2C-54-27-32-44 0-44Z', C.coat)
    + path('M0-13C8-27 34-29 42-9C50 14 36 38 0 38C-36 38-50 14-42-9C-34-29-8-27 0-13Z', C.white) + line('M0-41Q-3-50-10-51M1-41Q3-49 9-49', C.coat, 4.5),
  face: () => ({
    under: oval(-33, 18, 8, 5.5, C.blush, { opacity: .6 }) + oval(33, 18, 8, 5.5, C.blush, { opacity: .6 }),
    nose: '', whiskers: '', eyes: { x: 22, y: 2, rx: 7, ry: 9 }, ink: C.ink, mouth: [0, 13], tongue: '#F2787A',
  }),
  mouths: () => ({
    cat: path('M-11 0Q0-9 11 0Q0 10-11 0Z', C.beak) + line('M-9 .5Q0 4 9 .5', C.beakDark, 2),
    open: path('M-10 1Q0 24 10 1Z', C.beakDark) + path('M-6 5Q0 17 6 5Z', '#F2787A') + path('M-12 1Q0-11 12 1Q0 7-12 1Z', C.beak),
    oh: path('M-8 2Q0 14 8 2Z', C.beakDark) + path('M-10 1Q0-9 10 1Q0 6-10 1Z', C.beak),
  }),
};
