const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
l[317]='  const ends = sorted.map((g) => g.code).slice();';                                  // 318: 27 ends
l[328]='  const segCodes = sorted.map((g) => g.code);';                                     // 329: 27 codes
l[329]='  segCodes.forEach((sp, i) => cmap.writeUInt16BE(sp, base + sc2 + 2 + i * 2));';    // 330: 27 starts
l[330]='  segCodes.forEach((sp, i) => cmap.writeUInt16BE(0, base + sc2 * 2 + 2 + i * 2));'; // 331: 27 idDelta
l[331]='  segCodes.forEach((sp, i) => cmap.writeUInt16BE(0, base + sc2 * 3 + 2 + i * 2));'; // 332: 27 idRangeOffset
l[332]='  cmap.writeUInt16BE(0xFFFF, base + 27 * 2);';                                     // 333: sentinel end
l[333]='  cmap.writeUInt16BE(0, base + sc2 + 54);';                                        // 334: sentinel start
l[334]='  cmap.writeUInt16BE(1, base + sc2 * 2 + 54);';                                    // 335: sentinel delta
l[335]='  cmap.writeUInt16BE(0, base + sc2 * 3 + 54);';                                    // 336
l[336]='  deltas.forEach((dl, i) => cmap.writeUInt16BE(dl, base + 54 + i * 2));';          // 337: 27 deltas (覆盖 idDelta 前 27 项)
l[337]='  tables.cmap = cmap;';                                                            // 338
l[338]='';                                                                                 // 339
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log('ok');
