const b=require('./buildIconfont.js');
const g=b.ICONS.home;
console.log(JSON.stringify(g.fill.map(p=>p.slice(0,4))).slice(0,200));
const grid=b.raster(g);
const polys=b.buildPolygons(grid);
console.log('polys',polys.length, polys.map(p=>p.length), JSON.stringify(polys[0] && polys[0].slice(0,5)));
const font=b.buildTTF([{code:0xE001,data:(()=>{ const c=require('./buildIconfont.js'); return null; })()}]);
