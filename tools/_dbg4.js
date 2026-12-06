const b=require('./buildIconfont.js');
const g=b.raster(b.ICONS.home);
let out=[];
let prev=[];
for(let y=0;y<1920;y++){
  let segs=[],x=0;while(x<1920){while(x<1920&&!g[y*1920+x])x++;if(x>=1920)break;const s=x;while(x<1920&&g[y*1920+x])x++;segs.push([s,x-1]);}
  const key=JSON.stringify(segs);
  if(key!==prev){out.push(y+': '+segs.map(s=>s.join('-')).join(' '));prev=key;}
}
console.log(out.join('\n'));
