const fs=require('fs');
const src=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=src.indexOf('function buildTTF(glyphs) {');
const b=src.indexOf('  const maxp = Buffer.alloc(32);');
const head=`function buildTTF(glyphs) {
  const tables = {};
  const n = glyphs.length + 1;
  const sorted = glyphs.slice().sort((a, b) => a.code - b.code);
  const codes = sorted.map((g) => g.code);
  const segCount = codes.length + 1;
  const sc2 = segCount * 2;
  /* ---- cmap：platform 3 / encoding 1（Microsoft Unicode BMP），format 4 ---- */
  const cmap = Buffer.alloc(4096);
  cmap.writeUInt16BE(0, 0);
  cmap.writeUInt16BE(1, 2);
  cmap.writeUInt16BE(3, 4);
  cmap.writeUInt16BE(1, 6);
  cmap.writeUInt32BE(12, 8);
  const sub = 12;
  const base = sub + 14;
  cmap.writeUInt16BE(4, sub);
  cmap.writeUInt16BE(16 + sc2 * 3 + 2, sub + 2);
  cmap.writeUInt16BE(0, sub + 4);
  cmap.writeUInt16BE(sc2, sub + 6);
  cmap.writeUInt16BE(6, sub + 8);
  cmap.writeUInt16BE(4, sub + 10);
  cmap.writeUInt16BE(sc2 * 4 + 2, sub + 12);
  /* 每个图标单独一段，idDelta = 字形号 - 码位；最后追加 0xFFFF 段 */
  codes.forEach((code, i) => {
    cmap.writeUInt16BE(code, base + 2 * i);
    cmap.writeUInt16BE(code, base + sc2 + 2 + 2 * i);
    cmap.writeUInt16BE((i + 1 - code) & 0xFFFF, base + sc2 * 2 + 2 + 2 * i);
    cmap.writeUInt16BE(0, base + sc2 * 3 + 2 + 2 * i);
  });
  cmap.writeUInt16BE(0xFFFF, base + 2 * codes.length);
  cmap.writeUInt16BE(0xFFFF, base + sc2 + 2 + 2 * codes.length);
  cmap.writeUInt16BE(1, base + sc2 * 2 + 2 + 2 * codes.length);
  cmap.writeUInt16BE(0, base + sc2 * 3 + 2 + 2 * codes.length);
  tables.cmap = cmap;

  /* ---- glyf / loca：长格式 loca ---- */
  const parts = [Buffer.alloc(0)];
  sorted.forEach((g) => parts.push(g.data));
  const loca = Buffer.alloc((parts.length + 1) * 4);
  let off = 0;
  parts.forEach((b2, i) => { loca.writeUInt32BE(off, i * 4); off += b2.length; });
  loca.writeUInt32BE(off, parts.length * 4);
  tables.glyf = Buffer.concat(parts);
  tables.loca = loca;

`;
const out=src.slice(0,a)+head+src.slice(b);
fs.writeFileSync('tools/buildIconfont.js', out);
console.log('rewritten', out.length);
