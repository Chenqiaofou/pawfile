// Things the pets eat, chase and sleep under. Each is drawn around the point where it stands or hangs.
import { path, oval, rect, line, soft, group } from './shapes.js';

export const GREEN = ['#9BE9A8', '#40C463', '#30A14E', '#216E39'];     // the colours of the contribution graph
export const square = (level, s = 15) => rect(-s / 2, -s / 2, s, s, 3.4, GREEN[level]) + rect(-s / 2 + 1, -s / 2 + 1, s - 2, s - 2, 2.6, 'none', { stroke: '#FFF', strokeOpacity: .22, strokeWidth: 1.4 });

export const bowlBack = () => oval(0, -34, 50, 9, '#3B6FD4') + oval(0, -33, 44, 6.5, '#2F59B0');
export const bowlFront = () => path('M-50-34C-47-26-28-24.5 0-24.5S47-26 50-34L41-6Q39 0 32 0H-32Q-39 0-41-6Z', '#5B8FF0')
  + path('M-46.5-21.5C-30-17 30-17 46.5-21.5L45-16.5C30-12-30-12-45-16.5Z', '#8FB4F8');

const STAR = 'M0-17L4.9-6.2 16.6-4.9 7.9 3 10.3 14.5 0 8.7-10.3 14.5-7.9 3-16.6-4.9-4.9-6.2Z';
export const star = (k = 1) => group(soft(STAR, '#FFC83D', 6) + soft('M0-12L3-4.5 10-3.5 4.5 1.5Z', '#FFE08A', 1, { opacity: .9 }), k === 1 ? null : { transform: `scale(${k})` });
export const spark = (r, colour = '#FFD666') => path(`M0 ${-r}Q${r * .16} ${-r * .16} ${r} 0Q${r * .16} ${r * .16} 0 ${r}Q${-r * .16} ${r * .16} ${-r} 0Q${-r * .16} ${-r * .16} 0 ${-r}Z`, colour);
export const heart = (r, colour = '#FF6F7D') => path(`M0 ${r * .95}C${-r * 1.5} ${-r * .1} ${-r * .95} ${-r * 1.1} 0 ${-r * .4}C${r * .95} ${-r * 1.1} ${r * 1.5} ${-r * .1} 0 ${r * .95}Z`, colour);
export const zed = (s, colour) => line(`M${-s} ${-s}H${s}L${-s} ${s}H${s}`, colour, s * .5);
export const moon = (light, wall) => oval(0, 0, 25, 25, light) + oval(11, -7, 21, 21, wall);
export const puff = colour => oval(-7, 0, 6, 6, colour) + oval(1, -4, 7.5, 7.5, colour) + oval(9, 0, 5, 5, colour);

export const fish = (body = '#A67BF0', dark = '#8250DF') => path('M20 0L36-12Q33 0 36 12Z', dark) + path('M-26 0C-18-15 8-16 24 0C8 16-18 15-26 0Z', body)
  + path('M-2-12Q6-19 13-11L8-7Z', dark) + oval(-15, -2.5, 2.8, 2.8, '#2B2140') + line('M-5-7Q-1 0-5 7', dark, 2.4);

export const cushion = (dark) => { const [a, b] = dark ? ['#4A5488', '#5A659E'] : ['#8E9BD8', '#A9B4E6'];
  return rect(-104, -17, 208, 21, 10.5, a) + path('M-94-13Q0-23 94-13Q98-9 92-8Q0-14-92-8Q-98-9-94-13Z', b); };
// a blanket has the shape of who lies under it, and ends at the shoulders
export const blanket = (id, shape) => `<clipPath id="${id}bed"><path d="M-110-100H26Q10-40 25 12H-110Z"/></clipPath><clipPath id="${id}bedIn"><path d="${shape}"/></clipPath>` + group(
  soft(shape, '#EE7086', 8) + group(path('M-110-100H40V20H-110Z', '#F2788C') + line('M-52-80Q-62-30-54 10M-22-80Q-34-30-24 10', '#F99BAA', 5.5) + line('M-90-22Q-30-30 40-22M-90-44Q-30-54 40-46', '#F99BAA', 5.5), { clipPath: `url(#${id}bedIn)` })
  + group(line('M21-102Q5-40 20 14', '#FFF3EC', 13), { clipPath: `url(#${id}bedIn)` }), { clipPath: `url(#${id}bed)` });

export const bones = (c = '#FFFFFF', edge = '#B9A3D6') => [[edge, 4], [c, 0]].map(([colour, more]) => line('M-22 0H20M-6-9V9M3-8V8M11-6V6', colour, 4 + more) + soft('M20 0L30-8V8Z', colour, 3 + more) + oval(-26, 0, 9 + more / 2, 8 + more / 2, colour)).join('') + oval(-28, -1.5, 2.2, 2.2, edge);
export const bone = (c = '#FFF3DC', edge = '#D9A867') => group(line('M-17 0H17', edge, 15) + [[-20, -6], [-20, 6], [20, -6], [20, 6]].map(([x, y]) => oval(x, y, 9, 9, edge)).join('') + line('M-17 0H17', c, 11) + [[-20, -6], [-20, 6], [20, -6], [20, 6]].map(([x, y]) => oval(x, y, 7, 7, c)).join('') + line('M-12 3H12', edge, 2.4));
export const clover = () => line('M0 2Q2 18-6 26', '#2F9E56', 4) + [0, 90, 180, 270].map(a => `<g transform="rotate(${a + 45})">${heart(9.5, a % 180 ? '#46C06F' : '#3DB266').replace('<path', '<path transform="translate(0 -11)"')}</g>`).join('');

export const string = colour => line('M0-320V0', colour, 2.4);
export const tile = (w = 52) => rect(-w / 2, -13, w, 17, 5.5, '#9AB7D3', { opacity: .45 });
export const lit = (level, w = 52) => rect(-w / 2, -13, w, 17, 5.5, GREEN[level]) + rect(-w / 2 + 5, -10, w - 10, 3.6, 1.8, '#FFF', { opacity: .3 });

// numbers made of icing: one line each, 14 wide and 24 high, standing on 0
const DIGITS = ['M0-24Q7-24 7-12T0 0T-7-12T0-24Z', 'M-5-18L2-24V0', 'M-6-18Q-5-24 1-24Q7-23 6-17Q5-11-7 0H7', 'M-6-22Q-3-25 2-24Q7-22 5-16Q3-13-1-13Q7-12 7-6Q5 0-1 0Q-5 0-7-4', 'M4 0V-24L-7-8H8', 'M6-24H-4L-6-13Q0-16 5-12Q8-6 4-2Q-1 2-7-3', 'M5-23Q-7-19-6-7Q-5 0 1 0Q7-1 6-8Q3-14-2-12Q-6-10-6-6', 'M-7-24H7Q-1-12-2 0', 'M0-13Q-6-15-5-20Q-3-24 0-24T5-20Q6-15 0-13Q-7-11-7-6Q-6 0 0 0T7-6Q7-11 0-13Z', 'M6-17Q5-10-1-11Q-7-13-6-18Q-4-24 1-24Q6-23 6-16Q6-4-3 0'];
export const digit = (n, colour) => line('M0 0V8', '#E9D7BE', 4) + line(DIGITS[n], '#FFFFFF', 9) + line(DIGITS[n], colour, 5.4);
export const flame = () => path('M0-13Q8-2 6 3Q4 8 0 8T-6 3Q-7-3 0-13Z', '#FFB32E') + path('M0-5Q4 1 3 4Q2 7 0 7T-3 4Q-3 1 0-5Z', '#FFF0B8');
export const cake = () => oval(0, -2, 74, 8, '#E3D8EE') + oval(0, -4, 74, 8, '#FFFFFF')
  + path('M-58-44H58V-9Q30 0 0 0T-58-9Z', '#F7B0BE') + path('M-58-30Q0-19 58-30V-19Q0-8-58-19Z', '#FFF6EC')
  + oval(0, -46, 58, 10, '#FFF9F2') + path('M-58-46Q0-34 58-46V-38Q55-31 49-35Q43-24 36-32Q29-20 21-29Q13-17 5-28Q-3-18-11-28Q-19-19-27-30Q-35-23-41-34Q-48-26-53-37Q-58-34-58-40Z', '#FFF9F2')
  + [[-40, -47], [40, -47], [-20, -42], [20, -42]].map(([x, y]) => oval(x, y, 5.4, 5.4, '#E8485F') + oval(x - 1.6, y - 1.8, 1.4, 1.4, '#FFF', { opacity: .8 })).join('');

export const wing = (a, b) => path('M0 0C3-17 22-20 21-8C20 0 10 2 0 0Z', a) + path('M0 0C10 1 17 6 14 12C10 17 2 11 0 0Z', b) + oval(14, -10, 2.6, 2.6, '#FFF', { opacity: .75 });
export const flyBody = () => line('M0-6V7', '#4B3A57', 4) + line('M0-7Q-2-12-5-13M0-7Q2-12 5-13', '#4B3A57', 1.6);

export const boxBack = () => path('M-82-74H82V-20H-82Z', '#A9713F');
export const boxFlap = side => path(`M0-4H${-84.5 * side}V5H0Z`, '#DDA56B') + path(`M0 2H${-84.5 * side}V5H0Z`, '#C48A50');
export const boxFront = () => path('M-86-76H86L82-3Q82 2 77 2H-77Q-82 2-82-3Z', '#CF9358') + path('M-86-76H86L85.4-66H-85.4Z', '#B97F47') + rect(-17, -76, 34, 26, 2, '#EBC48F')
  + `<g transform="translate(0 -26)">${oval(0, 5, 11, 8.5, '#9C6535')}${[[-13, -5], [-4.8, -11], [4.8, -11], [13, -5]].map(([x, y]) => oval(x, y, 4, 5, '#9C6535')).join('')}</g>`;

// what they wear. Hats stand on the head at 0,0 and are small enough to fit between two ears: nothing reaches further than 22 to a side.
// Scarves go around the neck
export const santa = () => `<g transform="rotate(9)">${path('M-19 2C-18-18-10-36 9-43C17-45 21-40 18-34C15-25 18-12 19 2Z', '#E5484D') + line('M-10-17Q-6-28 3-34', '#F47C80', 3.4) + oval(17, -40, 7.4, 7.4, '#FFFFFF') + rect(-22, -4, 44, 11, 5.5, '#FFFFFF') + line('M-17 6.2Q0 8 17 6.2', '#C6D0E2', 2)}</g>`;
export const cone = () => path('M-18 4L-2-42Q0-46 2-42L18 4Q0 10-18 4Z', '#6C8BFF') + line('M-12.5-10Q0-4 9-15M-7.5-25Q0-22 5-29', '#FFE08A', 4.4) + [[-8, 0], [7, -2]].map(([x, y]) => oval(x, y, 2.6, 2.6, '#FFFFFF')).join('') + spark(10.5, '#FFC83D').replace('<path', '<path transform="translate(0 -46)"');
export const tophat = () => `<g transform="rotate(7)">${rect(-14.5, -31, 29, 34, 4, '#39415C') + path('M-14.5-8H14.5V0H-14.5Z', '#FFC83D') + rect(-22, -1, 44, 8, 4, '#39415C') + line('M-8.5-25V-13', '#69749E', 3.2)}</g>`;
export const horns = () => [-1, 1].map(s => `<g transform="translate(${s * 9} 1) scale(${s} 1)">${path('M-6 2C-7-13-3-26 10-34Q14-35 13-31C8-22 7-10 7 2Z', '#F0D2A0') + line('M-5-6L6-4M-4-14L6-11M-1-22L8-18', '#C79A58', 2.6)}</g>`).join('') + line('M-19 5Q0-3 19 5', '#E5484D', 7) + oval(0, 1, 5.6, 5.6, '#FFC83D') + oval(0, 1, 2.2, 2.2, '#E5484D');
export const festive = () => path('M-18 3C-19-18-10-27 0-27S19-18 18 3Z', '#D93A40') + line('M0-25V-2M-10-21Q-12.5-10-11-2M10-21Q12.5-10 11-2', '#B92B31', 2.4) + rect(-22, -4, 44, 11, 5.5, '#FFC83D') + oval(0, -30, 6, 6, '#FFC83D');
export const scarf = (a, b) => path('M-38 28C-20 46 20 46 38 28L42 42C24 60-24 60-42 42Z', a) + line('M-22 40L-27 52M0 44V56M22 40L27 52', b, 5);
export const scarfEnd = (a, b) => path('M-11 2L11-3L17 28L-1 32Z', a) + line('M-3 21L14.5 17', b, 5);          // hangs down from 19,44
export const bowtie = () => path('M0 48L-22 36Q-27 48-22 60ZM0 48L22 36Q27 48 22 60Z', '#E5484D') + oval(0, 48, 6.5, 6.5, '#FFC83D');

// what hangs from the ceiling
export const bulb = colour => rect(-3, -1, 6, 6, 1.5, '#7A8194') + path('M0 3C8 5 8 17 0 21C-8 17-8 5 0 3Z', colour);
export const lantern = () => line('M0-30V-14', '#C79A3A', 2) + rect(-9, -16, 18, 5, 2, '#FFC83D') + oval(0, 3, 21, 16, '#E5484D') + line('M0-13V19M-10-10Q-17 3-10 16M10-10Q17 3 10 16', '#F47C80', 2) + rect(-9, 17, 18, 5, 2, '#FFC83D') + line('M-4 22V33M0 22V37M4 22V33', '#FFC83D', 2);
export const burst = (colour, r = 52) => {
  const at = (a, k) => `${(Math.cos(a) * k).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`, rays = Array.from({ length: 12 }, (_, i) => i * Math.PI / 6);
  return line(rays.map((a, i) => `M${at(a, r * .42)}L${at(a, i % 2 ? r * .66 : r * .8)}`).join(''), colour, 5) + rays.map((a, i) => { const [x, y] = at(a, i % 2 ? r * .86 : r).split(' ').map(Number); return oval(x, y, 3, 3, i % 2 ? '#FFE3A0' : colour); }).join('');
};
