// Run with Node 20+ and an extracted UCI Optical Digits distribution.
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2] || '.work/optdigits';
const load = name => fs.readFileSync(path.join(dir, name), 'utf8').trim().split(/\r?\n/).map(line => {
  const values = line.trim().split(',').map(Number);
  if (values.length !== 65 || values.some(v => !Number.isInteger(v))) throw Error('Invalid digit row');
  return {y: values.pop(), x: Uint8Array.from(values)};
});
const train = load('optdigits.tra'), test = load('optdigits.tes');
if (train.length !== 3823 || test.length !== 1797) throw Error('Unexpected split sizes');
const means = Array.from({length:10}, () => new Float64Array(64)), counts = Array(10).fill(0);
for (const {x,y} of train) {counts[y]++; x.forEach((n,i)=>means[y][i]+=n);}
means.forEach((m,y)=>m.forEach((n,i)=>m[i]=n/counts[y]));
function dist(a,b) {let s=0; for(let i=0;i<a.length;i++) s+=(a[i]-b[i])**2; return s;}
const rows = test.map(({x,y},i) => {
  const distances = means.map(m => dist(m,x));
  const old = distances.indexOf(Math.min(...distances));
  // 1-nearest neighbour, using training row order for exact ties.
  let best = Infinity, next = -1;
  for (const sample of train) {const d=dist(x,sample.x); if(d<best) {best=d;next=sample.y;}}
  return [String(i+1).padStart(4,'0'),y,old,next,Buffer.from(x).toString('base64')];
});
fs.writeFileSync('demo.js','// UCI Optical Digits, CC BY 4.0. See NOTICE.md. Generated with tools/build-demo.mjs.\nglobalThis.FLIP_DEMO='+JSON.stringify(rows)+';\n');
console.log({samples:rows.length,corrected:rows.filter(([,y,a,b])=>a!==y&&b===y).length,regressed:rows.filter(([,y,a,b])=>a===y&&b!==y).length});
