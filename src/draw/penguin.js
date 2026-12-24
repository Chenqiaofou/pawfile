// The penguin stands up straight, so it needs no other body to sit. Its front legs are wings, and it naps on its belly.
import { path, oval, line, group } from './shapes.js';
import { fish } from './things.js';

const C = { coat: '#4F67A3', far: '#435892', dark: '#3B4E84', white: '#FFFFFF', cloud: '#E4EBF8', beak: '#FFB02E', beakDark: '#EE8F1C', ink: '#2B3350', iris: '#5F79C4', blush: '#FF9FA0', shadow: '#2A3A6E' };

const HEAD = 'M0-43C19-43 34-37 42-26C50-15 52-3 50 10C47 29 30 40 0 40C-30 40-47 29-50 10C-52-3-50-15-42-26C-34-37-19-43 0-43Z';
const MASK = 'M0-14C6-27 24-33 35-24C46-14 46 8 36 21C28 31 16 35 0 35S-28 31-36 21C-46 8-46-14-35-24C-24-33-6-27 0-14Z';
const STAND = 'M0-92C24-92 36-78 41-60C46-43 49-30 47-18C44-4 30 1 0 1S-44-4-47-18C-49-30-46-43-41-60C-36-78-24-92 0-92Z';
const LIE = 'M30-64C12-64-4-60-22-55C-46-48-66-36-72-20C-76-8-66 1-50 1H42C58 1 68-7 68-20C68-44 52-64 30-64Z';
const WING = 'M-9-6C-3-13 8-11 11-2C16 12 18 28 12 41C9 48 2 48 0 41C-2 27-13 8-9-6Z';
const foot = (x, y, c, d) => `<g transform="translate(${x} ${y})">${path('M-13 4C-15-2-6-8 1-8S16-2 14 4C13 7 9 7 7 5.5C5 8 1 8-1 5.5C-4 8-7 8-8 5.5C-10 7-12 7-13 4Z', c)}${line('M-3-3L-4 2M4-3L5 2', d, 1.8)}</g>`;

export const penguin = {
  name: 'penguin', call: 'little penguin', outline: HEAD, hatAt: [0, -38], hatSize: 1.1, mid: 0, top: 43, tall: 48, paw: C.dark, peek: 31, biteAt: [0, 20], noseAt: [0, 10], earAt: [0, 0], earTurn: 0, lid: C.white, shadow: C.shadow, waddle: 6, upright: true, beak: true, cheeks: 'mask', treat: () => fish(), left: true,
  hipAt: [0, -12], order: [[], ['farHind', 'nearHind', 'farFront', 'nearFront']], wag: { wide: 9, times: 16 },
  far: { front: [-82, 0], hind: [36, 0], mirror: true }, handAt: [41, -62], wave: { at: [42, -66], low: -104, high: -136 }, wash: { at: [40, -70], deg: -148, rub: [-4, -5] },
  tail: { parts: 2, long: 10, width: 14, tip: 0, coat: C.dark, end: C.dark, rings: [], ring: C.dark },
  poses: {
    stand: { suit: 'stand', head: [0, -101], tail: [0, -81], point: 90, front: [41, -28], hind: [-18, 0], paws: -14 },
    crouch:{ suit: 'stand', turn: 8, head: [14, -84], tail: [14, -64], point: 90, front: [46, -16], hind: [-18, 0], paws: -44 },
    eat:   { suit: 'stand', turn: 13, head: [40, -60], tail: [40, -40], point: 90, front: [51, -15], farFront: [-29, -34], hind: [-18, 0], paws: 40, farPaws: 24 },
    sit:   { suit: 'stand', body: [0, 3], head: [0, -97], tail: [0, -77], point: 90, front: [41, -24], hind: [-18, 0], paws: -14 },
    box:   { suit: 'stand', body: [0, 3], head: [0, -97], tail: [0, -77], point: 90, front: [41, -24], hind: [-18, 0], paws: -14 },
    lie:   { suit: 'lie', low: 1, head: [32, -45], tail: [32, -58], point: 90 },
    sleep: { suit: 'lie', low: 1, head: [32, -43], tail: [32, -56], point: 90 },
  },

  suits: {
    stand: id => ({ shape: STAND, art: path(STAND, C.coat) + group(
      path('M0-84C22-84 32-68 36-52C40-36 42-24 38-13C33-3 20 6 0 6S-33-3-38-13C-42-24-40-36-36-52C-32-68-22-84 0-84Z', C.white)
      + path('M-39-19C-32-7-16-4 0-4S32-7 39-19C36-3 20 6 0 6S-36-3-39-19Z', C.cloud), { clipPath: `url(#${id})` }) }),
    lie: id => ({ shape: LIE, art: foot(-70, -5, C.beakDark, '#D97B12') + foot(-52, -2, C.beak, C.beakDark) + path(LIE, C.coat) + group(
      path('M-60 6C-50-12-20-20 10-22C40-24 60-34 74-46V6Z', C.white) + path('M-52 4C-30-5 30-6 74-10V8H-52Z', C.cloud), { clipPath: `url(#${id})` })
      + path('M-16-40C-6-46 4-40 2-31C-2-18-16-8-32-5C-38-4-40-9-37-13C-31-20-26-33-16-40Z', C.dark) }),
  },
  leg: (near, front) => front ? (near ? penguin.hand() : `<g transform="scale(-1 1)">${path(WING, C.dark)}</g>`) : foot(0, 28, near ? C.beak : C.beak, C.beakDark),
  hand: () => path(WING, C.dark),

  ear: () => '',
  head: id => `<clipPath id="${id}h"><path d="${HEAD}"/></clipPath><clipPath id="${id}mask"><path d="${MASK}"/></clipPath>` + line('M-1-41C-4-48-9-51-14-50M1-41C2-49 7-53 12-52', C.coat, 4.6) + path(HEAD, C.coat) + group(
    path('M-61.6-8.8C-54.6 23-30 33 0 33S54.6 23 61.6-8.8V53H-61.6Z', C.far, { opacity: .6 })
    + path(MASK, C.white), { clipPath: `url(#${id}h)` }),
  face: () => ({
    under: oval(-31, 17, 7.5, 5, C.blush, { opacity: .65 }) + oval(31, 17, 7.5, 5, C.blush, { opacity: .65 }),
    nose: '', eyes: { x: 21, y: 0, rx: 7.8, ry: 9.8 }, ink: C.ink, iris: C.iris, mouth: [0, 13],
  }),
  mouths: () => ({
    cat: path('M-10-1C-8-7 8-7 10-1C8 6 3 8 0 8S-8 6-10-1Z', C.beak) + line('M-8.5-.5Q0 3.5 8.5-.5', C.beakDark, 1.9),
    open: path('M-8.5 0Q-7 14 0 14T8.5 0Z', C.beakDark) + path('M-5 6Q0 2 5 6Q3.5 11 0 11T-5 6Z', '#F58A8C') + path('M-10.5 1C-9-8 9-8 10.5 1Q0 5.5-10.5 1Z', C.beak),
    oh: path('M-6.5 0Q-5.5 11 0 11T6.5 0Z', C.beakDark) + path('M-9 .5C-8-7 8-7 9 .5Q0 4.5-9 .5Z', C.beak),
  }),
};
