const fs=require('fs');
let s=fs.readFileSync('tools/packIconfont.js','utf8');
const a=s.indexOf('function makeGlyph');
const b=s.indexOf('function makeName');
const newGlyph='function makeGlyph(contours) {\n' +
'  const polys = contours.map((c) => c.map(([x, y]) => [Math.round(x), Math.round(y)])).filter((c) => c.length >= 3);\n' +
'  const pts = polys.flat();\n' +
'  if (!pts.length) return Buffer.alloc(0);\n' +
'  const xs = pts.map((q) => q[0]);\n' +
'  const ys = pts.map((q) => q[1]);\n' +
'  const head = Buffer.alloc(10);\n' +
'  head.writeInt16BE(polys.length, 0);\n' +
'  head.writeInt16BE(Math.min(...xs), 2);\n' +
'  head.writeInt16BE(Math.min(...ys), 4);\n' +
'  head.writeInt16BE(Math.max(...xs), 6);\n' +
'  head.writeInt16BE(Math.max(...ys), 8);\n' +
'  const ends = Buffer.alloc(polys.length * 2);\n' +
'  let k = -1;\n' +
'  polys.forEach((c, i) => {\n' +
'    k += c.length;\n' +
'    ends.writeUInt16BE(k, i * 2);\n' +
'  });\n' +
'  const flags = Buffer.alloc(pts.length, 0x01);\n' +
'  const xb = Buffer.alloc(pts.length * 2);\n' +
'  const yb = Buffer.alloc(pts.length * 2);\n' +
'  pts.forEach(([x, y], i) => {\n' +
'    xb.writeInt16BE(x, i * 2);\n' +
'    yb.writeInt16BE(y, i * 2);\n' +
'  });\n' +
'  return Buffer.concat([head, ends, Buffer.alloc(2), flags, xb, yb]);\n' +
'}\n\n';
s = s.slice(0,a) + newGlyph + s.slice(b);
fs.writeFileSync('tools/packIconfont.js', s);
// 输出当前 makeGlyph 的关键行，确认没有被多余对象破坏
console.log(s.slice(a, a+600));
