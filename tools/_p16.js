const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const newCmap=`  const cmap = Buffer.alloc(192 + 8 * segCount + 8 * segCount * 2 + 4);
  /* cmap 头：一条编码记录（platform 3 / encoding 1）指向 format 4 子表 */
  cmap.writeUInt16BE(0, 0); /* version */
  cmap.writeUInt16BE(1, 2); /* numTables */
  cmap.writeUInt16BE(3, 4); /* platformID */
  cmap.writeUInt16BE(1, 6); /* encodingID */
  cmap.writeUInt32BE(12, 8); /* offset */
  /* format 4 子表从偏移 12 开始 */
  const sub = 12;
  const sc2 = segCount * 2;
  const ends = sorted.map((g) => g.code).concat([0xFFFF]);
  const starts = ends.slice();
  const base = sub + 14;
  const glyphIdArray = sorted.map((g, i) => i + 1);
  cmap.writeUInt16BE(4, sub);
  cmap.writeUInt16BE(16 + sc2 * 4 + glyphIdArray.length * 2, sub + 2);
  cmap.writeUInt16BE(0, sub + 4);
  cmap.writeUInt16BE(sc2, sub + 6);
  cmap.writeUInt16BE(0, sub + 8);
  cmap.writeUInt16BE(0, sub + 10);
  cmap.writeUInt16BE(0, sub + 12);
  ends.forEach((v, i) => cmap.writeUInt16BE(v, base + i * 2));
  cmap.writeUInt16BE(0, base + sc2);
  starts.forEach((sp, i) => cmap.writeUInt16BE(sp, base + sc2 + 2 + i * 2));
  /* idDelta 全 0；idRangeOffset 指向 glyphIdArray 中该段首个字形 */
  starts.forEach((sp, i) => {
    cmap.writeUInt16BE(0, base + sc2 * 2 + 2 + i * 2);
    const ro = base + sc2 * 3 + 2 + i * 2;
    const rel = sc2 + 2 + i * 2;
    void ro;
    cmap.writeUInt16BE(rel, ro);
  });
  glyphIdArray.forEach((gid, i) => cmap.writeUInt16BE(gid, base + sc2 * 4 + 2 + i * 2));
  cmap.writeUInt16BE(0, base + sc2 * 4 + 2 + glyphIdArray.length * 2);
  tables.cmap = cmap;
`;
const a=s.indexOf("  const cmap = Buffer.alloc(192 + 8 * segCount + 8 * segCount * 2 + 4);");
const b=s.indexOf("  tables.cmap = cmap;")+"  tables.cmap = cmap;\n".length;
s=s.slice(0,a)+newCmap+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js',s);
console.log('ok');
