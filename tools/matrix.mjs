// Every scene of one pet, eight moments each:  node tools/matrix.mjs out.png dog [dark] [holiday] [scenes,…]
import { draw, SCENES } from '../src/draw/index.js';
import { scenes } from '../src/draw/scenes.js';
import { withPage } from './look.mjs';
const [out, pet = 'cat', theme = 'light', holiday = '', only = ''] = process.argv.slice(2);
const list = only ? only.split(',') : SCENES, many = 8;
let cells = '';
for (const [n, scene] of list.entries()) {
  const svg = draw({ id: 'abcdefghijklmnop'[n], scene, pet, dark: theme === 'dark', holiday, year: 2027, years: 12, meal: 9, stars: 3 }).replace(/width="\d+" height="\d+"/, 'width="100%"');
  for (let i = 0; i < many; i++) cells += `<div class="f" data-t="${scenes[scene].seconds * (i + .5) / many}">${svg}</div>`;
}
const html = `<body style="margin:0;background:${theme === 'dark' ? '#0d1117' : '#fff'}"><div style="display:grid;grid-template-columns:repeat(${many},1fr);gap:4px;padding:4px">${cells}</div>`;
await withPage(html, { width: 1960, height: list.length * 92 + 8 }, async p => {
  await p.js(`document.querySelectorAll('.f').forEach(f=>f.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=f.dataset.t*1000}));new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
  await p.shot(out);
});
