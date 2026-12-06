// Remove a white studio background by flood-filling from the image border,
// so white areas INSIDE the object (paper sleeve, highlights) are kept.
// usage: node cut.js in.png out.png [minChannel=246] [maxSat=14]
const fs = require('fs'); const { PNG } = require('pngjs');
const [,, inp, out, minC = 246, maxS = 14] = process.argv;
const png = PNG.sync.read(fs.readFileSync(inp));
const { width: W, height: H, data: d } = png;
const isBg = i => { const r=d[i],g=d[i+1],b=d[i+2]; const mn=Math.min(r,g,b), mx=Math.max(r,g,b); return mn>=+minC && mx-mn<=+maxS; };
const bg = new Uint8Array(W*H); const q = new Int32Array(W*H); let h=0,t=0;
const push = p => { if(!bg[p] && isBg(p*4)){ bg[p]=1; q[t++]=p; } };
for(let x=0;x<W;x++){ push(x); push((H-1)*W+x); }
for(let y=0;y<H;y++){ push(y*W); push(y*W+W-1); }
while(h<t){ const p=q[h++], x=p%W, y=(p/W)|0;
  if(x>0)push(p-1); if(x<W-1)push(p+1); if(y>0)push(p-W); if(y<H-1)push(p+W); }
// distance (in px, up to 3) from background for a soft anti-aliased edge
const dist = new Uint8Array(W*H).fill(255);
for(let p=0;p<W*H;p++) if(bg[p]) dist[p]=0;
for(let k=1;k<=3;k++) for(let p=0;p<W*H;p++){ if(dist[p]!==255) continue; const x=p%W,y=(p/W)|0;
  if((x>0&&dist[p-1]===k-1)||(x<W-1&&dist[p+1]===k-1)||(y>0&&dist[p-W]===k-1)||(y<H-1&&dist[p+W]===k-1)) dist[p]=k; }
let x0=W,y0=H,x1=0,y1=0;
for(let p=0;p<W*H;p++){ const i=p*4;
  if(bg[p]){ d[i+3]=0; continue; }
  if(dist[p]<=3){ // near the edge: lighter pixels fade out (removes the white fringe)
    const mn=Math.min(d[i],d[i+1],d[i+2]); const a=Math.max(0,Math.min(1,(255-mn)/40)); d[i+3]=Math.round(255*Math.max(a, dist[p]/3)); }
  const x=p%W,y=(p/W)|0; if(x<x0)x0=x; if(y<y0)y0=y; if(x>x1)x1=x; if(y>y1)y1=y; }
// crop to the object
const cw=x1-x0+1, ch=y1-y0+1, o=new PNG({width:cw,height:ch});
for(let y=0;y<ch;y++) d.copy(o.data,(y*cw)*4,((y+y0)*W+x0)*4,((y+y0)*W+x0+cw)*4);
fs.writeFileSync(out, PNG.sync.write(o)); console.log(out.split(/[\\/]/).pop(), cw+'x'+ch);
