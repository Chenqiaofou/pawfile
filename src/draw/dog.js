// The puppy: floppy ears, a big nose, and a tail that cannot keep still.
import { path, oval, line, group } from './shapes.js';
import { bone } from './things.js';

const C = { coat: '#E2A566', far: '#CF8F52', dark: '#A5673B', fold: '#8A5230', cream: '#FFF6E8', farCream: '#F2E2CC', toe: '#DCC09C', ink: '#3A2A2C', iris: '#8A5240', blush: '#FF8F6B', nose: '#46302F', tongue: '#F58A8C', shadow: '#8A4A22' };
const toes = (x, y) => line(`M${x - 3.2} ${y}V${y + 3.6}M${x + 3.2} ${y}V${y + 3.6}`, C.toe, 1.6);
const body = (id, shape, inside) => path(shape, C.coat) + group(inside, { clipPath: `url(#${id})` });

const HEAD = 'M0-41C17-41 31-37 40-27C48-17 51-4 50 9C48 28 31 38.5 0 38.5C-31 38.5-48 28-50 9C-51-4-48-17-40-27C-31-37-17-41 0-41Z';
const STAND = 'M20-94C6-92-4-79-18-75C-32-71-44-73-53-65C-63-55-60-41-50-31C-43-27-31-28-15-27C0-25 14-20 28-19C45-18 56-31 58-49C60-67 50-86 38-94Z';
const SIT = 'M0-80C19-80 28-68 34-54C41-38 50-27 50-13C50-3 41 0 29 0H-29C-41 0-50-3-50-13C-50-27-41-38-34-54C-28-68-19-80 0-80Z';
const LIE = 'M30-62C12-62-2-61-18-62C-42-62-64-46-66-24C-67-8-60 0-46 0H42C58 0 66-6 66-18C66-40 52-60 30-62Z';
const HAND = 'M12-4C10.4 12 10.2 26 11 38C11 46 5.5 47.5-.9 47.5S-11.4 46-11.4 38.7V5C-10-10 8-14 12-4Z';

export const dog = {
  name: 'dog', call: 'brown puppy', outline: HEAD, hatAt: [0, -37], hatSize: 1.1, top: 41, tall: 44, paw: C.cream, peek: 17, biteAt: [0, 23], noseAt: [0, 9], earAt: [36, -30], earTurn: -9, flap: 26, earsFront: true, lid: C.coat, shadow: C.shadow, treat: () => bone(),
  hipAt: [-38, -34], handAt: [12.6, -45.8], wave: { at: [28, -60], low: -112, high: -140 }, wash: { at: [27, -62], deg: -164, rub: [-4, -7] }, wag: { wide: 14, times: 40 },
  tail: { parts: 9, long: 6.6, width: 17, thin: .5, tip: 3, coat: C.coat, end: C.cream, rings: [], ring: C.dark },
  poses: {
    stand: { suit: 'stand', head: [34, -89], tail: [-50, -58], point: 226, curl: 78, hook: 84 },
    crouch:{ suit: 'stand', low: 1, body: [-2, 7], turn: 10, head: [42, -62], tail: [-52, -52], point: 236, curl: 76, hook: 80, front: [40, 0] },
    eat:   { suit: 'stand', low: 1, turn: 12, head: [48, -59], tail: [-50, -58], point: 232, curl: 76, hook: 82 },
    sit:   { suit: 'sit', head: [0, -101], tail: [-36, -14], point: 200, curl: 96, hook: 92 },
    box:   { suit: 'sit', head: [0, -101], tail: [-12, -20], point: 262, curl: 20, hook: 20 },
    lie:   { suit: 'lie', low: 1, head: [30, -43], tail: [-56, -16], point: 200, curl: 70, hook: 60 },
    sleep: { suit: 'lie', low: 1, head: [30, -41], tail: [-56, -14], point: 190, curl: 50, hook: 40 },
  },

  suits: {
    stand: id => ({ shape: STAND, art: body(id, STAND,
      path('M-46-90C-50-66-40-50-24-49C-8-48 6-58 12-78V-104Z', C.dark)
      + path('M-66-24C-44-38-14-38 10-33C28-28 40-16 44-6H-66Z', C.cream) + path('M26-76C28-54 36-36 52-29L72-38V-92H26Z', C.cream)) }),
    sit: id => ({ shape: SIT, art: body(id, SIT, path('M-62-64C-50-66-39-60-37-48C-35-37-44-30-56-32ZM62-64C50-66 39-60 37-48C35-37 44-30 56-32Z', C.dark))
      + line('M-25-6C-24.5-18.5-30-26-39-27M25-6C24.5-18.5 30-26 39-27', C.dark, 2.1, { opacity: .7 }) + oval(-36, -4.8, 13, 6.6, C.cream) + oval(36, -4.8, 13, 6.6, C.cream) + line('M0-34V-5', C.dark, 3)
      + `<g transform="translate(-12.6 -45.8) scale(-1 1)">${dog.hand()}</g>`,
      front: path('M-28-76C-31-58-25-42-14-35C-6-30 6-30 14-35C25-42 31-58 28-76Z', C.cream) }),
    lie: id => ({ shape: LIE, art: body(id, LIE,
      path('M-44-70C-52-52-44-36-28-34C-12-33 0-42 4-58L2-72Z', C.dark) + path('M-70-10C-40-4 20-4 70-10V4H-70Z', C.cream))
      + line('M-20-4C-18-18-28-28-42-27', C.dark, 2.1, { opacity: .7 }) + path('M-30-8C-22-12-8-12-3-8C2-3-2 1-8 1H-28C-36 1-38-5-30-8Z', C.cream) + toes(-7, -5)
      + path('M36-13C46-17 62-17 68-12C73-6 69 1 62 1H38C28 1 28-9 36-13Z', C.cream) + toes(62, -6) }),
  },
  leg: (near, front) => (front
    ? path('M-13-24C-13-6-8.8 6-7.4 21H8.4C9 8 13-4 13-24C6-32-6-32-13-24Z', near ? C.coat : C.far)
    : path('M-22-14C-26-2-17 10-7.4 21H8.4C11 12 19 2 18-13C12-28-14-28-22-14Z', near ? C.coat : C.far) + (near ? line('M17.5-8C18 2 13 9 9.5 17', C.dark, 2.1, { opacity: .7 }) : ''))
    + path('M-7.8 17C-4 14.8 4 14.8 8.3 17C10.8 20 12.8 23.5 13 27C13.3 31.8 11.5 34.5 6 34.5H-3C-8.5 34.5-11 32.5-11 28C-11 24.5-10 20-7.8 17Z', near ? C.cream : C.farCream) + (near ? toes(3.6, 28.5) : ''),
  hand: up => path(HAND, C.coat) + (up ? line('M-10.5 31V13', C.dark, 1.9, { opacity: .5 }) : '') + line('M11 32C10.2 25 10.4 18 11.2 9', C.dark, 1.9, { opacity: .5 }) + path('M10.7 32C3.5 28.5-5.3 28.5-11.4 32V38.7C-11.4 46-7 47.5-.9 47.5S11.4 46 10.9 38Z', C.cream) + toes(-.5, 41.5),

  // the ears hang down beside the cheeks and swing a little
  ear: () => path('M-15-3C-7-13 8-12 16 0C26 15 32 40 23 51C15 60 1 53-3 39C-6 25-4 9-15-3Z', C.dark) + path('M-4-3C5-4 12 3 16 14C21 28 23 41 17 46C10 48 5 41 4 31C2 18 4 6-4-3Z', C.fold, { opacity: .35 }),
  head: id => `<clipPath id="${id}h"><path d="${HEAD}"/></clipPath>` + path(HEAD, C.coat) + group(
    path('M-61.6-8.8C-54.6 21-30 31 0 31S54.6 21 61.6-8.8V53H-61.6Z', C.far, { opacity: .5 })
    + path('M0-50C7-50 9-40 8-28C7-14 11-4 20 3C30 10 34 22 28 31C20 43-20 43-28 31C-34 22-30 10-20 3C-11-4-7-14-8-28C-9-40-7-50 0-50Z', C.cream), { clipPath: `url(#${id}h)` }),
  face: () => ({
    under: oval(-34, 20, 7.5, 4.8, C.blush, { opacity: .5 }) + oval(34, 20, 7.5, 4.8, C.blush, { opacity: .5 }) + oval(-20, -14.5, 4.6, 2.8, C.dark, { opacity: .75 }) + oval(20, -14.5, 4.6, 2.8, C.dark, { opacity: .75 }),
    nose: path('M-8 8.5C-7.5 5 7.5 5 8 8.5C8.5 12.5 3.5 16.5 0 16.5S-8.5 12.5-8 8.5Z', C.nose) + oval(-2.6, 8.6, 2.5, 1.4, '#FFF', { opacity: .6 }),
    eyes: { x: 21, y: 2.5, rx: 7.9, ry: 9.8 }, ink: C.ink, iris: C.iris, mouth: [0, 19.5],
  }),
  mouths: () => ({
    cat: line('M0-3V.5M-8.5 0Q-5 5.8 0 1Q5 5.8 8.5 0', C.ink, 2.5),
    open: path('M-9-.6Q-4 2.6 0-.2Q4 2.6 9-.6Q8.5 11 0 11Q-8.5 11-9-.6Z', C.ink) + path('M-5 5C-5.5 13-4 17 0 17S5.5 13 5 5Q0 2 -5 5Z', C.tongue) + line('M0 6.5V11.5', '#D9696F', 1.6) + line('M0-3V0', C.ink, 2.5),
    oh: line('M0-3V0', C.ink, 2.5) + oval(0, 4, 3.8, 4.6, C.ink),
  }),
};
