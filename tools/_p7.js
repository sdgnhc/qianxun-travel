const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("  pts.forEach(([x, y], i) => { xb.writeInt16BE(toU16(x) > 32767 ? 32767 : x, i * 2); yb.writeInt16BE(toU16(y) > 32767 ? 32767 : y, i * 2); });",
"  pts.forEach(([x, y], i) => { xb.writeUInt16BE(x, i * 2); yb.writeUInt16BE(y, i * 2); });");
s=s.replace("  const pts = polys.flat();\n  if (!pts.length) return Buffer.alloc(0);",
"  const clamp = (v) => Math.max(0, Math.min(65000, Math.round(v)));\n  const pts = polys.flat().map(([x, y]) => [clamp(x), clamp(y)]);\n  if (!pts.length) return Buffer.alloc(0);");
fs.writeFileSync('tools/buildIconfont.js',s);
console.log(s.includes('toU16'));
