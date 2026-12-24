// A sheet of moments from one scene:  node tools/sheet.mjs out.png star cat [dark] [from] [to] [how many]
import { draw } from '../src/draw/index.js';
import { scenes } from '../src/draw/scenes.js';
import { withPage } from './look.mjs';
const [out, scene, pet = 'cat', theme = 'light', from = 0, to, many = 24, extra = '{}'] = process.argv.slice(2);
const svg = draw({ scene, pet, dark: theme === 'dark', ...JSON.parse(extra) }), seconds = scenes[scene].seconds;
const a = +from, b = to ? +to : seconds, times = Array.from({ length: +many }, (_, i) => a + (b - a) * i / many);
const html = `<body style="margin:0;background:${theme === 'dark' ? '#0d1117' : '#fff'};font:12px system-ui;color:#888">
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px">${times.map(t => `<div>${t.toFixed(2)}<div class="f" data-t="${t}">${svg.replace(/width="\d+" height="\d+"/, 'width="100%"')}</div></div>`).join('')}</div>`;
await withPage(html, { width: 1500, height: Math.ceil(+many / 4) * 158 + 10 }, async p => {
  await p.js(`document.querySelectorAll('.f').forEach(f=>f.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=f.dataset.t*1000}));new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
  await p.shot(out);
});
console.log(scene, pet, (svg.length / 1024).toFixed(1) + ' KB', seconds + 's');
