const ic=require('./buildIconfont.js');
const shapes=ic.shapesOf(ic.ICONS.search);
const spans=ic.rowSpans(shapes);
const loops=ic.extractContours(spans);
const l=loops[0];
// 检查是否有重复顶点与自相交迹象
const seen=new Map(); let dup=0;
l.forEach(([x,y],i)=>{const k=Math.round(x)+','+Math.round(y); if(seen.has(k)) dup++; else seen.set(k,i);});
console.log('loop len',l.length,'dups',dup, 'first', l.slice(0,5), 'last', l.slice(-5));
const bbox=[Math.min(...l.map(p=>p[0])),Math.min(...l.map(p=>p[1])),Math.max(...l.map(p=>p[0])),Math.max(...l.map(p=>p[1]))];
console.log('bbox',bbox);
const em=ic.extractContours(spans).map(p=>p);
// 打印 toEm 后的点数量
const toEm=l; // 未导出，以下手工换算
const pts=l.filter((p,i)=>i%2===0||i===l.length-1).map(([x,y])=>[Math.round(x/384*600+36), Math.round(636-y/384*600)]);
console.log('em pts',pts.length, pts.slice(0,4));
