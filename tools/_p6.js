const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
if(!s.includes('const toU16 =')) {
  s=s.replace("  const xs = pts.map((q) => q[0]);\n  const ys = pts.map((q) => q[1]);\n  const head = Buffer.alloc(10);\n  head.writeInt16BE(polys.length, 0);\n  head.writeInt16BE(Math.min(...xs), 2); head.writeInt16BE(Math.min(...ys), 4);\n  head.writeInt16BE(Math.max(...xs), 6); head.writeInt16BE(Math.max(...ys), 8);",
  "  const xs = pts.map((q) => q[0]);\n  const ys = pts.map((q) => q[1]);\n  // 坐标必须落在 int16 范围内部，否则会写成负数（例如 833 以 0x0341 写入时最高位为 0，但 8336 等大值会变成负坐标）\n  const toU16 = (v) => Math.max(0, Math.min(65000, v));\n  const head = Buffer.alloc(10);\n  head.writeUInt16BE(polys.length, 0);\n  head.writeInt16BE(Math.min(...xs), 2); head.writeInt16BE(Math.min(...ys), 4);\n  head.writeInt16BE(Math.max(...xs), 6); head.writeInt16BE(Math.max(...ys), 8);");
  s=s.replace("pts.forEach(([x, y], i) => { xb.writeInt16BE(x, i * 2); yb.writeInt16BE(y, i * 2); });",
  "pts.forEach(([x, y], i) => { xb.writeInt16BE(toU16(x) > 32767 ? 32767 : x, i * 2); yb.writeInt16BE(toU16(y) > 32767 ? 32767 : y, i * 2); });");
  s=s.replace("const em = 600","const em = 600");
  fs.writeFileSync('tools/buildIconfont.js',s);
  console.log('patched', s.includes('toU16'));
}
