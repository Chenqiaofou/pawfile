// The still picture of many combinations:  node tools/posters.mjs out.png columns 'cat/dinner/light/christmas' 'dog/star/dark@4.2' …   (@ = at that second)
import { draw } from '../src/draw/index.js';
import { withPage } from './look.mjs';
const [out, columns, ...list] = process.argv.slice(2), n = +columns, wide = Math.round(1560 / n);
const cells = list.map((what, i) => {
  const [name, at] = what.split('@'), [pet, scene, theme = 'light', holiday = '', year = 2027, years = 7] = name.split('/');
  const svg = draw({ id: 'x' + i + 'z', scene, pet, dark: theme === 'dark', holiday, year: +year, years: +years, stars: 3 }).replace(/width="\d+" height="\d+"/, 'width="100%"');
  return `<div class="f" data-t="${at ?? ''}" style="background:${theme === 'dark' ? '#0d1117' : '#fff'};padding:6px">${svg}</div>`;
}).join('');
await withPage(`<body style="margin:0"><style>.f[data-t=""] g{animation:none!important}</style><div style="display:grid;grid-template-columns:repeat(${n},1fr)">${cells}</div>`, { width: 1560, height: Math.ceil(list.length / n) * Math.round((wide - 12) * .366 + 13) }, async p => {
  await p.js(`document.querySelectorAll('.f').forEach(f=>f.dataset.t&&f.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=f.dataset.t*1000}));new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
  await p.shot(out);
});
