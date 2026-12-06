const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
// 1-based 行号 → 0-based 索引
l[326]='  ends.forEach((v, i) => cmap.writeUInt16BE(v, base + i * 2));';          // 327
l[327]='  cmap.writeUInt16BE(0, base + sc2);';                                   // 328
l[328]='  starts.forEach((sp, i) => cmap.writeUInt16BE(sp, base + sc2 + 2 + i * 2));';  // 329
l[329]='  deltas.forEach((dl, i) => cmap.writeUInt16BE(dl, base + sc2 * 2 + 2 + i * 2));'; // 330
l[330]='  starts.forEach((sp, i) => cmap.writeUInt16BE(0, base + sc2 * 3 + 2 + i * 2));'; // 331
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
