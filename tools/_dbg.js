const fs=require('fs'),path=require('path');
const re=/(<rect|<path|<circle|<ellipse|<g[^>]*fill="[^"]+"|<polygon|<defs|<linearGradient|<svg)/g;
for(const f of ['travel-1.svg','travel-2.svg','travel-7.svg']){
 const s=fs.readFileSync(path.join('public','images',f),'utf8');
 const tags=[...s.matchAll(re)].map(m=>m[1]);
 const counts={};tags.forEach(t=>{const k=t.replace(/<g.*/,'<g').replace(/<defs|<linearGradient|<svg/,'def');counts[k]=(counts[k]||0)+1});
 console.log(f,JSON.stringify(counts));
}
