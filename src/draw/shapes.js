// Small helpers that write SVG shapes.
import { num } from './film.js';

const attrs = more => Object.entries(more || {}).filter(([, v]) => v != null).map(([k, v]) => ` ${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${typeof v === 'number' ? num(v) : v}"`).join('');

export const path = (d, fill = 'none', more) => `<path d="${d}" fill="${fill}"${attrs(more)}/>`;
export const oval = (x, y, rx, ry, fill, more) => rx === ry
  ? `<circle cx="${num(x)}" cy="${num(y)}" r="${num(rx)}" fill="${fill}"${attrs(more)}/>`
  : `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(rx)}" ry="${num(ry)}" fill="${fill}"${attrs(more)}/>`;
export const rect = (x, y, w, h, r, fill, more) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${num(r)}" fill="${fill}"${attrs(more)}/>`;
export const line = (d, colour, width, more) => `<path d="${d}"${attrs({ fill: 'none', stroke: colour, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', ...more })}/>`;
export const group = (inside, more) => `<g${attrs(more)}>${inside}</g>`;
// a filled shape whose corners are softened by a stroke of the same colour
export const soft = (d, colour, width, more) => `<path d="${d}"${attrs({ fill: colour, stroke: colour, strokeWidth: width, strokeLinejoin: 'round', ...more })}/>`;
