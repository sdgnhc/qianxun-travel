const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("  cmap.writeUInt16BE(16 + sc2 * 4 + glyphIdArray.length * 2, sub + 2);","  cmap.writeUInt16BE(16 + sc2 * 3 + sc2 + glyphIdArray.length * 2, sub + 2);");
s=s.replace("  ends.forEach((v, i) => cmap.writeUInt16BE(v, base + i * 2));\n  cmap.writeUInt16BE(0, base + sc2);\n  starts.forEach((sp, i) => cmap.writeUInt16BE(sp, base + sc2 + 2 + i * 2));",
"  ends.forEach((v, i) => cmap.writeUInt16BE(v, base + i * 2));\n  cmap.writeUInt16BE(0, base + sc2);\n  starts.forEach((sp, i) => cmap.writeUInt16BE(sp, base + sc2 * 2 + 2 + i * 2));");
s=s.replace("  starts.forEach((sp, i) => {\n    cmap.writeUInt16BE(0, base + sc2 * 2 + 2 + i * 2);","  starts.forEach((sp, i) => {\n    cmap.writeUInt16BE(0, base + sc2 * 3 + 2 + i * 2);");
s=s.replace("    const ro = base + sc2 * 3 + 2 + i * 2;","    const ro = base + sc2 * 4 + 2 + i * 2;");
s=s.replace("  glyphIdArray.forEach((gid, i) => cmap.writeUInt16BE(gid, base + sc2 * 4 + 2 + i * 2));\n  cmap.writeUInt16BE(0, base + sc2 * 4 + 2 + glyphIdArray.length * 2);",
"  glyphIdArray.forEach((gid, i) => cmap.writeUInt16BE(gid, base + sc2 * 5 + 2 + i * 2));\n  cmap.writeUInt16BE(0, base + sc2 * 5 + 2 + glyphIdArray.length * 2);");
fs.writeFileSync('tools/buildIconfont.js',s);
console.log('ok');
