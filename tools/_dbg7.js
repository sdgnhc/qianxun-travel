const b=require('./buildIconfont.js');
// 测试 1：用 Roman H 的轮廓数据但改用真正的字形构造方式（flag 0x01 简单字形），检查是否是字形数据问题
function glyph(contours){
  const pts=contours.flat(); const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  const head=Buffer.alloc(10); head.writeInt16BE(contours.length,0); head.writeInt16BE(Math.min(...xs),2); head.writeInt16BE(Math.min(...ys),4); head.writeInt16BE(Math.max(...xs),6); head.writeInt16BE(Math.max(...ys),8);
  const ends=Buffer.alloc(contours.length*2); let k=-1; contours.forEach((c,i)=>{k+=c.length; ends.writeUInt16BE(k,i*2);});
  const flags=Buffer.alloc(pts.length,0x01); const xb=Buffer.alloc(pts.length*2), yb=Buffer.alloc(pts.length*2);
  pts.forEach(([x,y],i)=>{xb.writeInt16BE(x,i*2); yb.writeInt16BE(y,i*2);});
  return Buffer.concat([head,ends,Buffer.alloc(2),flags,xb,yb]);
}
const H=[[[100,0],[300,0],[300,250],[400,250],[400,0],[600,0],[600,600],[400,600],[400,350],[300,350],[300,600],[100,600]]];
require('fs').writeFileSync('public/fonts/_test-h.ttf', b.buildTTF([{code:0xE001,data:glyph(H)},{code:0xE002,data:glyph(H)}]));
console.log('H font ok');
