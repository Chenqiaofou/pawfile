// Looks at the real pixels of every pet in every scene:  node tools/check.mjs [folder for pictures of what looks odd]
// - the end of a loop has to look like its beginning
// - where something changes at once (another mouth, a thing put away) the picture must not jump
// - every picture has to open as an <img>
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
    cut.forEach((n, i) => cuts[i][k] && say(n < 440 + 1.25 * Math.max(before[i], after[i]), `${list[i].pet} ${list[i].scene} at ${cuts[i][k]}s: ${n} pixels change at once (${before[i]} before, ${after[i]} after)`));
  }
}));

// the way GitHub shows them: as an <img>, where a page cannot help a broken picture
const shown = withPage('<body>', {}, async p => {
  for (const pet of Object.keys(PETS)) for (const scene of SCENES) for (const holiday of [null, ...Object.keys(HOLIDAYS)]) for (const dark of [false, true]) {
    const data = Buffer.from(draw({ pet, scene, holiday, year: 2027, dark })).toString('base64');
    say(await p.js(`new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src='data:image/svg+xml;base64,${data}'})`), `${pet} ${scene} ${holiday || ''}: an <img> does not show it`);
  }
});

const calm = withPage(page(), { ...size, still: true }, async p => {
  say(await p.js(`document.getAnimations().length`) === 0, 'something still moves when motion is reduced');
  if (folder) await p.shot(`${folder}/still.png`);
});

await Promise.all([seams, ...jumps, shown, calm]);
console.log(bad ? `${bad} to look at` : `${list.length} scenes: every <img> opens, loops close, nothing jumps, and they stand still when asked to`);
process.exit(bad ? 1 : 0);
