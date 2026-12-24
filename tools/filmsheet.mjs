// Moments of any moving SVG file:  node tools/filmsheet.mjs out.png file.svg seconds [how many] [from] [to] [columns]
import { readFileSync } from 'node:fs';
import { withPage } from './look.mjs';
const [out, file, seconds, many = 16, from = 0, to = seconds, columns = 3] = process.argv.slice(2), svg = readFileSync(file, 'utf8');
const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number), n = +columns, cw = Math.floor(1500 / n), ch = Math.round(cw * h / w) + 16;
const cells = Array.from({ length: +many }, (_, i) => { const t = +from + (to - from) * i / many; return `<div>${t.toFixed(2)}<div class="f" data-t="${t}">${svg.replace(/width="\d+" height="\d+"/, 'width="100%"')}</div></div>`; }).join('');
await withPage(`<body style="margin:0;font:11px system-ui;color:#888"><div style="display:grid;grid-template-columns:repeat(${n},${cw - 4}px);gap:4px">${cells}</div>`, { width: 1500, height: Math.ceil(many / n) * (ch + 4) }, async p => {
  await p.js(`document.querySelectorAll('.f').forEach(f=>f.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=f.dataset.t*1000}));new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
  await p.shot(out);
});
