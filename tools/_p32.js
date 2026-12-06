const fs=require('fs');
const src=fs.readFileSync('tools/packIconfont.js','utf8');
const a=src.indexOf('/** 生成一个简单字形');
const b=src.indexOf('module.exports');
const newGlyph=`/** 生成一个简单字形（全部为线上点，直线轮廓） */
function makeGlyph(contours) {
  const polys = contours.map((c) => c.map(([x, y]) => [Math.round(x), Math.round(y)])).filter((c) => c.length >= 3);
  const pts = polys.flat();
  if (!pts.length) return Buffer.alloc(0);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const head = Buffer.alloc(10);
  head.writeInt16BE(polys.length, 0);
  head.writeInt16BE(Math.min(...xs), 2);
  head.writeInt16BE(Math.min(...ys), 4);
  head.writeInt16BE(Math.max(...xs), 6);
  head.writeInt16BE(Math.max(...ys), 8);
  const ends = Buffer.alloc(polys.length * 2);
  let k = -1;
  polys.forEach((c, i) => {
    k += c.length;
    ends.writeUInt16BE(k, i * 2);
  });
  const flags = Buffer.alloc(pts.length, 0x01);
  const xb = Buffer.alloc(pts.length * 2);
  const yb = Buffer.alloc(pts.length * 2);
  pts.forEach(([x, y], i) => {
    xb.writeInt16BE(x, i * 2);
    yb.writeInt16BE(y, i * 2);
  });
  return Buffer.concat([head, ends, Buffer.alloc(2), flags, xb, yb]);
}

`;
const body = src.slice(a, b);
const after = body.slice(body.indexOf('function makeName'));
const out = src.slice(0, a) + newGlyph + after + src.slice(b);
fs.writeFileSync('tools/packIconfont.js', out);
console.log('ok');
