const ic=require('./buildIconfont.js');
const frags=ic.ICONS.search;
const shapes=ic.shapesOf(frags);
console.log('shapes',shapes.length, shapes.map(s=>s.length));
const spans=ic.rowSpans(shapes);
const used=spans.filter(r=>r.length).length;
console.log('rows with spans', used);
const loops=ic.extractContours(spans);
console.log('loops', loops.length, loops.map(l=>l.length));
const byIds=[];
for(let y=0;y<spans.length;y+=40){ if(spans[y].length) byIds.push(y+':'+JSON.stringify(spans[y].map(s=>s.map(v=>Math.round(v))))); }
console.log(byIds.join(' '));

