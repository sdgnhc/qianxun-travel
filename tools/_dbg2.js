const b=require('./buildIconfont.js');
const g=b.raster(b.ICONS.home);
let rows=[];for(let y=0;y<b.S;y+=60){let segs=[],x=0;while(x<b.S){while(x<b.S&&!g[y*b.S+x])x++;if(x>=b.S)break;const s=x;while(x<b.S&&g[y*b.S+x])x++;segs.push(s+'-'+(x-1));}rows.push(y+': '+segs.join(' '));}
console.log(rows.join('\n'));
console.log(JSON.stringify(b.buildPolygons(g).map(p=>[p.length])));

