// The orange cat: what each piece looks like. Every piece is drawn around its own joint, facing right.
import { path, oval, line, soft, group } from './shapes.js';
import { fish } from './things.js';

const C = {
  coat: '#F7A452', dark: '#E98A34', far: '#E08433', cream: '#FFF1DE', farCream: '#F1DCC2',
  pink: '#FFB9A6', nose: '#E8765F', ink: '#43302B', blush: '#FF8F6B',
};

export const cat = {
  name: 'cat', call: 'orange cat', colours: C, back: 58, hatAt: [0, -38], biteAt: [0, 24], noseAt: [0, 12], top: 45, earAt: [34, -31], lap: C.cream, lid: C.coat, treat: () => fish(), left: true,
  tail: { parts: 7, long: 11.5, width: 14, tip: 2, coat: C.coat, end: C.cream, rings: [2, 4], ring: C.dark },

  body: id => {
    const shape = 'M-27 1C-27-21-12-30 9-29.500C25-29 40-30 56-29C75-27 85-15 85 0C85 18 72 27 52 27H8C-15 27-27 20-27 1Z'.replace('29.500', '29.5');
    return `<clipPath id="${id}b"><path d="${shape}"/></clipPath>` + path(shape, C.coat) + group(
      oval(74, 14, 27, 23, C.cream) + oval(30, 31, 34, 11, C.cream, { opacity: .9 })
      + oval(62, -22, 47, 44, C.dark, { opacity: .28 }) + line('M-8-33Q-6-22-9-14', C.dark, 7) + line('M9-34Q12-22 9-12', C.dark, 7) + line('M27-34Q30-23 27-15', C.dark, 7),
      { clipPath: `url(#${id}b)` });
  },
  haunch: () => oval(0, 0, 25, 23, C.coat) + line('M-7-21.5C9-24 23-12 21 6', C.dark, 2.4, { opacity: .55 }),
  leg: (near, front) => {
    const coat = near ? C.coat : C.far, sock = near ? C.cream : C.farCream, top = front ? -30 : -14;
    return line(`M0 ${top}V24`, coat, 17) + path('M-8.5 20Q-8.5 18-6.5 18H6.5Q8.5 18 8.5 20V25Q13 26 13 30.5Q13 34 9 34H-3.5Q-8.5 34-8.5 29Z', sock);
  },

  ear: () => soft('M-15 8L-2-15Q1-19 4-15L17 10Z', C.coat, 10) + soft('M-7 5L1-9L9 5Z', C.pink, 6),
  head: () => {
    const shape = 'M0-45C31-45 57-27 59 4C60 30 36 43 0 43C-36 43-60 30-59 4C-57-27-31-45 0-45Z';
    return path(shape, C.coat)
      + line('M0-40V-25M-13-39L-11-28M13-39L11-28', C.dark, 6)
      + line('M-54-3L-44-1M-54 9L-45 9.5M54-3L44-1M54 9L45 9.5', C.dark, 5);
  },
  face: () => ({
    under: oval(0, 24, 25, 16, C.cream) + oval(-39, 17, 8, 5.5, C.blush, { opacity: .5 }) + oval(39, 17, 8, 5.5, C.blush, { opacity: .5 }),
    nose: soft('M-3.5 13H3.5L0 16.5Z', C.nose, 3.5),
    whiskers: line('M-46 21L-68 18M-46 27L-66 30M46 21L68 18M46 27L66 30', C.dark, 2, { opacity: .7 }),
    eyes: { x: 25, y: 5, rx: 7.6, ry: 9.6 }, ink: C.ink, mouth: [0, 18], tongue: C.nose,
  }),
};
