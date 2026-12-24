// The orange cat: what each piece looks like, facing right. Bodies are drawn from the floor between the feet,
// heads around their own middle, legs from the joint 34 above the floor.
import { path, oval, line, group } from './shapes.js';
import { fish } from './things.js';

const C = {
  coat: '#FFAE57', far: '#F29B45', dark: '#E98630', cream: '#FFF4E2', farCream: '#F6E2C8', toe: '#E3C29B',
  pink: '#FFB3A3', nose: '#F0776B', ink: '#3B2A2E', iris: '#9A5B42', blush: '#FF7F62', shadow: '#C9601A',
};
const toes = (x, y) => line(`M${x - 3.2} ${y}V${y + 3.6}M${x + 3.2} ${y}V${y + 3.6}`, C.toe, 1.6);
const body = (id, shape, inside) => path(shape, C.coat) + group(inside, { clipPath: `url(#${id})` });

const HEAD = 'M0-40.5C15.8-40.5 29-36.1 37.8-27.3C47.5-17.6 52.8-5.3 51.9 7.9C51 27.3 31.7 37 0 37C-31.7 37-51 27.3-51.9 7.9C-52.8-5.3-47.5-17.6-37.8-27.3C-29-36.1-15.8-40.5 0-40.5Z';
// one line from the head over the back to the tail
const STAND = 'M20-94C6-92-6-78-20-72C-32-67-43-71-53-63C-63-54-61-40-50-31C-44-27-32-27-16-25C0-23 14-20 28-19C44-18 54-30 56-48C58-66 50-86 38-94Z';
const SIT = 'M0-79C18-79 27-67 33-53C40-37 49-26 49-13C49-3 40 0 28 0H-28C-40 0-49-3-49-13C-49-26-40-37-33-53C-27-67-18-79 0-79Z';
const LIE = 'M30-62C12-62-2-60-18-61C-42-62-64-46-66-24C-67-8-60 0-46 0H42C58 0 66-6 66-18C66-40 52-60 30-62Z';
const BIB = 'M-27-74C-30-58-27-46-20-40.5C-17.6-39.6-15.8-40.5-14-41.4C-12-35-7-30 0-27C7-30 12-35 14-41.4C15.8-40.5 17.6-39.6 20-40.5C27-46 30-58 27-74Z';
const HAND = 'M11.4-4C9.7 12 9.7 26.4 10.6 38C10.6 46 5.3 47.5-.9 47.5S-11 46-11 38.7V5C-10-10 8-14 11.4-4Z';

export const cat = {
  name: 'cat', call: 'orange cat', hatAt: [-1.5, -37], hatSize: .9, top: 40, tall: 66, paw: C.cream, peek: 17, outline: HEAD, biteAt: [0, 21], noseAt: [0, 11], earAt: [30, -26], earTurn: 0, flap: 5, lid: C.coat, shadow: C.shadow, treat: () => fish(), left: true,
  hipAt: [-38, -34], handAt: [12.3, -45.8], wave: { at: [27, -60], low: -118, high: -146 }, wash: { at: [27, -62], deg: -168, rub: [-4, -7] },
  tail: { parts: 13, long: 6.6, width: 17, thin: .16, tip: 3, coat: C.coat, end: C.dark, rings: [5, 6, 8], ring: C.dark },
  poses: {
    stand: { suit: 'stand', head: [34, -88], tail: [-52, -54], point: 214, curl: 74, hook: 20 },
    crouch:{ suit: 'stand', low: 1, body: [-2, 7], turn: 10, head: [42, -62], tail: [-54, -46], point: 226, curl: 70, hook: -30, front: [40, 0] },
    eat:   { suit: 'stand', low: 1, turn: 12, head: [48, -58], tail: [-52, -54], point: 222, curl: 78, hook: 10 },
    sit:   { suit: 'sit', head: [0, -100], tail: [-34, -10], point: 186, curl: 118, hook: 30 },
    box:   { suit: 'sit', head: [0, -100], tail: [-14, -20], point: 262, curl: 24, hook: 20 },
    lie:   { suit: 'lie', low: 1, head: [30, -43], tail: [-52, -10], point: 192, curl: 112, hook: 80 },
    sleep: { suit: 'lie', low: 1, head: [30, -41], tail: [-52, -10], point: 190, curl: 108, hook: 80 },
  },

  suits: {
    stand: id => ({ shape: STAND, art: body(id, STAND,
      path('M-66-20C-44-34-10-34 14-30C30-26 40-16 44-6H-66Z', C.far, { opacity: .5 })
      + path('M-26-84C-20-72-20-62-25-51C-31-56-36-68-37-80ZM-46-80C-38-70-37-60-41-50C-47-54-53-62-58-72ZM-4-92C0-78 0-68-5-56C-11-62-16-74-17-86Z', C.dark)
      + path('M28-76C30-54 38-38 52-32L72-40V-90H28Z', C.cream)) }),
    sit: id => ({ shape: SIT, art: body(id, SIT,
      path('M-56-46C-46-47.5-37-45-32.6-39.6C-38-36-47-36-56-38ZM-56-30C-48-32-41-30-38-26.4C-42-23-49-22-56-23ZM56-46C46-47.5 37-45 32.6-39.6C38-36 47-36 56-38ZM56-30C48-32 41-30 38-26.4C42-23 49-22 56-23Z', C.dark))
      + line('M-24.6-6C-24-18.5-30-25.5-38.7-26.4M24.6-6C24-18.5 30-25.5 38.7-26.4', C.dark, 2.1, { opacity: .8 }) + oval(-35, -4.8, 12.8, 6.6, C.cream) + oval(35, -4.8, 12.8, 6.6, C.cream) + line('M0-34V-5', C.dark, 3)
      + `<g transform="translate(-12.3 -45.8) scale(-1 1)">${cat.hand()}</g>`,
      front: path(BIB, C.cream) }),
    lie: id => ({ shape: LIE, art: body(id, LIE,
      path('M-70-14C-40-6 20-6 70-14V4H-70Z', C.far, { opacity: .5 })
      + path('M-30-66C-24-56-24-46-29-37C-35-42-40-52-42-64ZM-52-62C-44-52-42-43-45-35C-52-38-59-46-64-54ZM-8-66C-4-56-4-47-8-39C-14-44-18-54-20-64Z', C.dark))
      + line('M-20-4C-18-18-28-28-42-27', C.dark, 2.1, { opacity: .8 }) + path('M-30-8C-22-12-8-12-3-8C2-3-2 1-8 1H-28C-36 1-38-5-30-8Z', C.cream) + toes(-7, -5)
      + path('M36-13C46-17 62-17 68-12C73-6 69 1 62 1H38C28 1 28-9 36-13Z', C.cream) + toes(62, -6) }),
  },
  leg: (near, front) => (front
    ? path('M-13-24C-13-6-8.5 6-7 21H8C8.5 8 13-4 13-24C6-32-6-32-13-24Z', near ? C.coat : C.far)
    : path('M-22-14C-26-2-17 10-7 21H8C11 12 19 2 18-13C12-28-14-28-22-14Z', near ? C.coat : C.far) + (near ? line('M17.5-8C18 2 13 9 9.5 17', C.dark, 2.1, { opacity: .8 }) : ''))
    + path('M-7.4 19C-4 16.8 4 16.8 7.9 19C10.8 20.8 12.8 23.5 13 27C13.3 31.8 11.5 34.5 6 34.5H-3C-8.5 34.5-11 32.5-11 28C-11 24.5-10 21-7.4 19Z', near ? C.cream : C.farCream) + (near ? toes(3.6, 28.5) : ''),
  hand: up => path(HAND, C.coat) + (up ? line('M-10.1 33V13', C.dark, 1.9, { opacity: .5 }) : '') + line('M10.6 34C9.8 25 10 18 10.8 9', C.dark, 1.9, { opacity: .5 }) + path('M10.3 34.3C3.5 30.8-5.3 30.8-11 34.3V38.7C-11 46-7 47.5-.9 47.5S11 46 10.3 38Z', C.cream) + toes(-.5, 41.5),

  ear: () => path('M-18.6-9.2C-12.4-20.6-3.6-31.2 6-38.2Q11.4-41.8 14-35.6C17.5-25 16.6-11 11.4 5L-3.6 22.5Z', C.coat) + path('M-6.2-10C-2.7-18 2.6-25 7.8-29.4C11-21 12-11 10-1C5.5-6 0-8.6-6.2-10Z', C.pink),
  head: id => `<clipPath id="${id}h"><path d="${HEAD}"/></clipPath>` + path(HEAD, C.coat) + group(
    path('M-61.6-8.8C-54.6 21-30 30 0 30S54.6 21 61.6-8.8V53H-61.6Z', C.far, { opacity: .5 })
    + path('M-4.4-44H4.4C4.4-35.2 3.5-26.4 2.1-20.2Q0-16.7-2.1-20.2C-3.5-26.4-4.4-35.2-4.4-44ZM-18.5-44L-10.6-42.2C-9.7-36.1-8.8-30.8-8.4-26.4Q-9.7-22.9-12.3-25.5C-15-30.8-16.7-37-18.5-44ZM18.5-44L10.6-42.2C9.7-36.1 8.8-30.8 8.4-26.4Q9.7-22.9 12.3-25.5C15-30.8 16.7-37 18.5-44Z', C.dark)
    + path('M-56.3-2.6C-48.4-3.5-41.4-1.8-37 2.6C-42.2 4.4-49.3 4.4-56.3 3.5ZM-56.3 11.4C-49.3 9.7-43.1 10.6-39.6 14.1C-44 16.7-50.2 17.6-56.3 17.6ZM56.3-2.6C48.4-3.5 41.4-1.8 37 2.6C42.2 4.4 49.3 4.4 56.3 3.5ZM56.3 11.4C49.3 9.7 43.1 10.6 39.6 14.1C44 16.7 50.2 17.6 56.3 17.6Z', C.dark), { clipPath: `url(#${id}h)` }),
  face: () => ({
    under: path('M0 5.3C8.8 5.3 12.3 10.6 18.5 13.2C27.3 16.7 29.9 24.6 24.6 29.9C17.6 38-17.6 38-24.6 29.9C-29.9 24.6-27.3 16.7-18.5 13.2C-12.3 10.6-8.8 5.3 0 5.3Z', C.cream) + oval(-36, 20, 7.5, 4.8, C.blush, { opacity: .5 }) + oval(36, 20, 7.5, 4.8, C.blush, { opacity: .5 }),
    nose: path('M-4.2 13.2Q0 11.4 4.2 13.2Q3.9 17.2 0 18.5Q-3.9 17.2-4.2 13.2Z', C.nose),
    eyes: { x: 21, y: 4.4, rx: 8.1, ry: 10 }, ink: C.ink, iris: C.iris, mouth: [0, 20.7], tongue: C.nose,
  }),
};
