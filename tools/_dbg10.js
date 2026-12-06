const b=require('./_dbg8.js');
function glyph(contours){
  const pts=contours.flat(); const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  const head=Buffer.alloc(10); head.writeUInt16BE(contours.length,0); head.writeInt16BE(Math.min(...xs),2); head.writeInt16BE(Math.min(...ys),4); head.writeInt16BE(Math.max(...xs),6); head.writeInt16BE(Math.max(...ys),8);
  const ends=Buffer.alloc(contours.length*2); let k=-1; contours.forEach((c,i)=>{k+=c.length; ends.writeUInt16BE(k,i*2);});
  const flags=Buffer.alloc(pts.length,0x01); const xb=Buffer.alloc(pts.length*2), yb=Buffer.alloc(pts.length*2);
  pts.forEach(([x,y],i)=>{xb.writeInt16BE(x,i*2); yb.writeInt16BE(y,i*2);});
  return Buffer.concat([head,ends,Buffer.alloc(2),flags,xb,yb]);
}
const H=[[[100,0],[300,0],[300,250],[400,250],[400,0],[600,0],[600,600],[400,600],[400,350],[300,350],[300,600],[100,600]]];
const polys=b.buildPolygons(b.raster(b.ICONS.home));
const sq=[[280,80],[600,80],[600,600],[280,600]];
require('fs').writeFileSync('public/fonts/_test-A.ttf', b.buildTTF([{code:0xE001,data:glyph([H[0]])},{code:0xE002,data:glyph([H[0],[],H[0]])}]));
require('fs').writeFileSync('public/fonts/_test-B.ttf', b.buildTTF([{code:0xE001,data:glyph([sq])},{code:0xE002,data:glyph([H[0]])},{code:0xE003,data:glyph([H[0],H[0]])},{code:0xE004,data:glyph(polys.map(p=>p.slice(0,500)))}]));
console.log('ok', polys[0].length);
