const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("  if (!pts.length) return Buffer.alloc(0);\n  const xs = pts.map((q) => q[0]);","  if (!pts.length) return Buffer.alloc(0);\n  console.log('glyph pts', pts.length, 'range', Math.min(...pts.map(q=>q[0])), Math.max(...pts.map(q=>q[0])), Math.min(...pts.map(q=>q[1])), Math.max(...pts.map(q=>q[1])));\n  const xs = pts.map((q) => q[0]);");
fs.writeFileSync('tools/_dbg8.js', s.replace("module.exports = { ICONS, CODES, raster, buildPolygons, buildTTF };","module.exports = { ICONS, CODES, raster, buildPolygons, buildTTF, glyphFromPolygons };"));
