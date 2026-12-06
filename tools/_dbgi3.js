const ic=require('./buildIconfont.js');
// 导出内部函数做检查
const src=require('fs').readFileSync('tools/buildIconfont.js','utf8');
console.log('has toEm:', src.includes('function toEm'));
const frags=ic.ICONS.search;
console.log('frags:', frags.length, frags[0].slice(0,80));
const shapes=ic.shapesOf(frags);
const spans=ic.rowSpans(shapes);
const loops=ic.extractContours(spans);
const l=loops[0];
// 找 y=52 处的那些点
const ys={}; l.forEach(([x,y])=>{ys[y]=(ys[y]||0)+1});
console.log('distinct y', Object.keys(ys).length, 'min y', Math.min(...Object.keys(ys).map(Number)), 'max y', Math.max(...Object.keys(ys).map(Number)));
const row52=l.filter(p=>p[1]===52); console.log('row52 count', row52.length, row52.slice(0,10));
