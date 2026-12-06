// Turn the light-gray studio floor shadow (bottom part of a cut-out) into a soft dark transparent shadow,
// so it sits naturally on any background. Only neutral gray pixels touching transparency are affected.
// usage: node shadow.js file.png [fromRow=0.75] [maxSat=7]
const fs = require('fs'); const { PNG } = require('pngjs');
const [,, f, from = 0.75, maxS = 7] = process.argv;
const png = PNG.sync.read(fs.readFileSync(f)); const { width: W, height: H, data: d } = png;
const y0 = Math.floor(H * from);
const ok = p => { const i=p*4; if(d[i+3]===0) return false; const r=d[i],g=d[i+1],b=d[i+2];
  const mn=Math.min(r,g,b), mx=Math.max(r,g,b); return ((p/W)|0)>=y0 && mn>=185 && mx-mn<=+maxS && !(d[i]===70&&d[i+1]===35); };
const seen = new Uint8Array(W*H), q = new Int32Array(W*H); let h=0,t=0;
for(let p=y0*W;p<W*H;p++){ if(d[p*4+3]!==0) continue; const x=p%W;
  for(const n of [p-1,p+1,p-W,p+W]){ if(n<0||n>=W*H) continue; if(Math.abs((n%W)-x)>1) continue; if(!seen[n]&&ok(n)){ seen[n]=1; q[t++]=n; } } }
while(h<t){ const p=q[h++], x=p%W;
  for(const n of [x>0?p-1:-1, x<W-1?p+1:-1, p-W, p+W]){ if(n<0||n>=W*H||seen[n]||!ok(n)) continue; seen[n]=1; q[t++]=n; } }
let c=0;
for(let p=0;p<W*H;p++){ if(!seen[p]) continue; const i=p*4; const mn=Math.min(d[i],d[i+1],d[i+2]);
  const a=Math.max(0,Math.min(1,(252-mn)/55)); d[i]=70; d[i+1]=35; d[i+2]=10; d[i+3]=Math.round(a*0.6*255); c++; }
fs.writeFileSync(f, PNG.sync.write(png)); console.log(f.split(/[\\/]/).pop(), 'shadow px', c);
