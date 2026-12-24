// Looks at the real pixels of every pet in every scene:  node tools/check.mjs [folder for pictures of what looks odd]
// - the end of a loop has to look like its beginning
// - where something changes at once (another mouth, a thing put away) the picture must not jump. When a pet sits down one body
//   takes the place of another: that may be seen, but the head and the tail have to glide on
// - every picture has to open as an <img>
// - ears stand free of every hat, a tail is one smooth bow, a hat stays inside the picture, and no mouth is cut by the rim of the box
// - with "reduce motion" there has to be a still picture with the pet in it
import { compose, draw, HOLIDAYS, PETS, SCENES } from '../src/draw/index.js';
import { withPage } from './look.mjs';
const folder = process.argv[2], CW = 358, CH = 131, columns = 5;
const list = Object.keys(PETS).flatMap(pet => SCENES.map(scene => ({ pet, scene, ...compose({ id: `${pet}${scene}z`, pet, scene, meal: 9, years: 12 }) })));
const page = still => `<body style="margin:0;background:#fff"><div style="display:grid;grid-template-columns:repeat(${columns},${CW}px)">${list.map(l => `<div class="f" style="height:${CH}px">${l.svg.replace(/width="\d+" height="\d+"/, `width="${CW}" height="${CH}"`)}</div>`).join('')}</div>`;
const size = { width: CW * columns, height: CH * Math.ceil(list.length / columns) };
let bad = 0; const say = (ok, text) => { if (!ok) { bad++; console.log('LOOK AT', text); } };

async function pixels(p) {
  await p.js(`window.cells=[...document.querySelectorAll('.f')].map(f=>f.getAnimations({subtree:true}));cells.flat().forEach(a=>a.pause());
    window.at=ts=>{cells.forEach((c,i)=>c.forEach(a=>a.currentTime=ts[i]*1000));return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))};
    window.keep={};window.load=async(k,b)=>{const m=await createImageBitmap(await(await fetch('data:image/png;base64,'+b)).blob());const c=new OffscreenCanvas(m.width,m.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0);keep[k]=x.getImageData(0,0,m.width,m.height)};
    window.differ=(a,b)=>cells.map((_,i)=>{const X=i%${columns}*${CW},Y=Math.floor(i/${columns})*${CH},A=keep[a].data,B=keep[b].data,W=keep[a].width;let n=0;for(let y=Y;y<Y+${CH};y++)for(let x=X;x<X+${CW};x++){const o=(y*W+x)*4;if(Math.abs(A[o]-B[o])+Math.abs(A[o+1]-B[o+1])+Math.abs(A[o+2]-B[o+2])>60)n++}return n})`);
  const shot = async (key, times) => { await p.js(`at(${JSON.stringify(times)})`); await p.js(`load('${key}','${await p.shot()}')`); };
  return { shot, differ: (a, b) => p.js(`differ('${a}','${b}')`) };
}

const seams = withPage(page(), size, async p => {
  const { shot, differ } = await pixels(p);
  // on a busy computer a picture is sometimes taken too early, so what looks wrong has to look wrong again
  let wrong = list.map(() => Infinity);
  for (let again = 0; again < 3 && wrong.some(n => n >= 12); again++) {
    if (again) await new Promise(r => setTimeout(r, 400));
    await shot('a', list.map(() => 0)); await shot('b', list.map(l => l.film.seconds - .001));
    wrong = (await differ('a', 'b')).map((n, i) => Math.min(n, wrong[i]));
  }
  wrong.forEach((n, i) => say(n < 12, `${list[i].pet} ${list[i].scene}: the end of the loop differs from its beginning in ${n} pixels`));
});

const jumps = [0, 1, 2].map(part => withPage(page(), size, async p => {
  const { shot, differ } = await pixels(p), cuts = list.map(l => [...l.film.cuts].filter(t => t < l.film.seconds - .01).sort((a, b) => a - b));
  for (let k = part; k < Math.max(...cuts.map(c => c.length)); k += 3) {
    // what changes at the cut, compared with what the same movement changes just before and just after it
    const at = d => cuts.map(c => Math.max(0, (c[k] ?? 1) + d));
    await shot('a', at(-.0125)); await shot('b', at(-.0025)); await shot('c', at(.0075)); await shot('d', at(.0175));
    const [before, cut, after] = [await differ('a', 'b'), await differ('b', 'c'), await differ('c', 'd')];
    cut.forEach((n, i) => cuts[i][k] && say(n < (list[i].film.swaps.has(cuts[i][k]) ? 1500 : 440) + 1.25 * Math.max(before[i], after[i]), `${list[i].pet} ${list[i].scene} at ${cuts[i][k]}s: ${n} pixels change at once (${before[i]} before, ${after[i]} after)`));
  }
}));

// the way GitHub shows them: as an <img>, where a page cannot help a broken picture
const shown = withPage('<body>', {}, async p => {
  for (const pet of Object.keys(PETS)) for (const scene of SCENES) for (const holiday of [null, ...Object.keys(HOLIDAYS)]) for (const dark of [false, true]) {
    const data = Buffer.from(draw({ pet, scene, holiday, year: 2027, dark })).toString('base64');
    say(await p.js(`new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src='data:image/svg+xml;base64,${data}'})`), `${pet} ${scene} ${holiday || ''}: an <img> does not show it`);
  }
});

// how things are joined, measured and not looked at: every pet in every scene and every dress, five times a second
const joined = Object.keys(PETS).map(pet => {
  const all = SCENES.flatMap(scene => ['', ...Object.keys(HOLIDAYS)].map(holiday => ({ pet, scene, holiday, ...compose({ id: `${pet}${scene}${holiday}j`, pet, scene, holiday, year: 2027, years: 7, stars: 2, mark: true }) })));
  return withPage(`<body style="margin:0">${all.map(l => `<div class="f">${l.svg}</div>`).join('')}`, { width: 800, height: 600 }, async p => {
    const found = await p.js(`(${measure})(${JSON.stringify(all.map(l => ({ seconds: l.film.seconds, boxed: l.scene === 'arrive', swaps: [...l.film.swaps] })))}, ${JSON.stringify({ rim: 156, box: [212, 380], top: 12 })})`);
    found.forEach((f, i) => f.forEach(text => say(false, `${pet} ${all[i].scene} ${all[i].holiday}: ${text}`)));
  });
});
function measure(list, { rim, box, top }) {
  return [...document.querySelectorAll('.f')].map((f, n) => {
    const out = new Map(), odd = (what, t, v) => { if (!out.has(what) || out.get(what)[1] < v) out.set(what, [t, v]); };
    const svg = f.querySelector('svg'), find = name => f.querySelector(`[data-part="${name}"]`), moves = f.getAnimations({ subtree: true }); moves.forEach(a => a.pause());
    const shapes = part => [...part.querySelectorAll('path,rect,ellipse,circle')].filter(s => !s.closest('clipPath') && s.getAttribute('fill') !== 'none');
    const hat = find('hat'), hats = shapes(hat), mouth = find('mouth'), links = []; for (let i = 0, l; (l = find('tail' + i)); i++) links.push(l);
    // points all along the edge of each ear
    const ears = [0, 1].map(i => find('ear' + i)).filter(Boolean).map(e => { const edge = e.querySelector('path'); if (!edge) return null; const long = edge.getTotalLength(); return { edge, points: Array.from({ length: 40 }, (_, k) => edge.getPointAtLength(long * k / 40)) }; }).filter(Boolean);
    const seen = part => { for (let e = part; e && e !== svg; e = e.parentElement) if (getComputedStyle(e).opacity < .5) return false; return true; };
    const brim = hats.map(s => { const long = s.getTotalLength(); return [s, Array.from({ length: 16 }, (_, k) => s.getPointAtLength(long * k / 16))]; });
    let cut = 0;
    const joints = [find('head'), links[0]], where = t => { moves.forEach(a => { a.currentTime = t * 1000; }); const back = svg.getScreenCTM().inverse(); return joints.map(j => { const m = back.multiply(j.getScreenCTM()); return [m.e, m.f]; }); };
    for (const t of list[n].swaps) { const a = where(t - .004), b = where(t + .004); a.forEach(([x, y], i) => { const far = Math.hypot(b[i][0] - x, b[i][1] - y); if (far > 7) odd(i ? 'the tail jumps' : 'the head jumps', t, far); }); }
    for (let t = 0; t < list[n].seconds; t += list[n].boxed ? .1 : .2) {
      moves.forEach(a => { a.currentTime = t * 1000; }); const back = svg.getScreenCTM().inverse(), to = (m, x, y) => new DOMPoint(x, y).matrixTransform(m);
      if (hats.length) {
        const inside = hats.map(s => [s, s.getScreenCTM().inverse()]);
        for (const { edge, points } of ears) {
          const m = edge.getScreenCTM(), here = points.map(p => p.matrixTransform(m)), top = points.reduce((a, b, k) => (b.y < points[a].y ? k : a), 0), free = here.filter(p => !inside.some(([s, i]) => s.isPointInFill(p.matrixTransform(i)))).length / here.length;
          const tip = here[top]; if (free < .85) odd('the hat covers an ear', t, 1 - free);
          if (inside.some(([s, i]) => s.isPointInFill(tip.matrixTransform(i)))) odd('the hat covers the tip of an ear', t, 1);
        }
        const up = Math.min(...brim.flatMap(([s, points]) => { const m = back.multiply(s.getScreenCTM()); return points.map(p => p.matrixTransform(m).y); })); if (seen(hat) && up < top && up > -60) odd('the hat leaves the picture', t, top - up);
      }
      // where each link of the tail starts, ends and points to
      const bones = links.map(l => { const m = l.getScreenCTM(), own = [...l.children].reverse().find(c => c.tagName === 'path'), d = own.getAttribute('d'), long = +/L([\d.]+)/.exec(d)[1], [last, first] = [...d.matchAll(/A([\d.]+)/g)].map(r => +r[1]); return { a: to(m, 0, 0), b: to(m, long, 0), first, last, long }; });
      for (let i = 1; i < bones.length; i++) {
        const p = bones[i - 1], q = bones[i], gap = Math.hypot(q.a.x - p.b.x, q.a.y - p.b.y); if (gap > 1) odd('the tail comes apart', t, gap);
        const bend = Math.abs(((Math.atan2(q.b.y - q.a.y, q.b.x - q.a.x) - Math.atan2(p.b.y - p.a.y, p.b.x - p.a.x)) * 180 / Math.PI + 540) % 360 - 180); if (bones.length > 2 && bend > 20) odd('the tail has a corner', t, bend);
        if (Math.abs(q.first - p.last) > .02) odd('a step in the tail', t, Math.abs(q.first - p.last));
      }
      if (list[n].boxed) {
        const r = mouth.getBoundingClientRect(), a = to(back, r.left, r.top), b = to(back, r.right, r.bottom);
        cut = seen(mouth) && a.y < rim && b.y > rim && a.x > box[0] && b.x < box[1] ? cut + 1 : 0; if (cut > 1) odd('the rim of the box cuts the mouth', t, cut);
      }
    }
    return [...out].map(([what, [t, v]]) => `${what} at ${t.toFixed(1)}s (${v.toFixed(2)})`);
  });
}

const calm = withPage(page(), { ...size, still: true }, async p => {
  say(await p.js(`document.getAnimations().length`) === 0, 'something still moves when motion is reduced');
  if (folder) await p.shot(`${folder}/still.png`);
});

await Promise.all([seams, ...jumps, ...joined, shown, calm]);
console.log(bad ? `${bad} to look at` : `${list.length} scenes: every <img> opens, loops close, nothing jumps, ears and tails are whole, and they stand still when asked to`);
process.exit(bad ? 1 : 0);
