const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=s.indexOf('function makeCmap(codes) {');
const b=s.indexOf('function makeName() {');
const fn=`function makeCmap(codes) {
  /* format 4：按码位升序排列，idDelta 为 0，idRangeOffset 指向字形号数组（与浏览器验证通过的写法一致） */
  const sorted = codes.slice().sort((a, b) => a - b);
  return buildFormat4(sorted);
}

function buildFormat4(codes) {
  const n = codes.length + 1;
  const sc2 = n * 2;
  const hdr = 20;
  const subLen = 14 + sc2 * 4 + 2;
  const cmap = Buffer.alloc(hdr + subLen);
  const ends = codes.concat([0xffff]);
  const starts = codes.concat([0xffff]);
  const deltas = codes.map(() => 0).concat([1]);
  const ranges = codes.map(() => 0).concat([0]);
  cmap.writeUInt16BE(0, 0);
  cmap.writeUInt16BE(2, 2);
  cmap.writeUInt16BE(0, 4);
  cmap.writeUInt16BE(3, 6);
  cmap.writeUInt32BE(hdr, 8);
  cmap.writeUInt16BE(3, 12);
  cmap.writeUInt16BE(1, 14);
  cmap.writeUInt32BE(hdr, 16);
  cmap.writeUInt16BE(4, hdr);
  cmap.writeUInt16BE(subLen, hdr + 2);
  cmap.writeUInt16BE(0, hdr + 4);
  cmap.writeUInt16BE(sc2, hdr + 6);
  cmap.writeUInt16BE(6, hdr + 8);
  cmap.writeUInt16BE(10, hdr + 10);
  cmap.writeUInt16BE(0, hdr + 12);
  const endBase = hdr + 14;
  const startBase = endBase + sc2 + 2;
  const deltaBase = startBase + sc2;
  const rangeBase = deltaBase + sc2;
  ends.forEach((v, i) => cmap.writeUInt16BE(v, endBase + i * 2));
  starts.forEach((v, i) => cmap.writeUInt16BE(v, startBase + i * 2));
  deltas.forEach((v, i) => cmap.writeUInt16BE(v, deltaBase + i * 2));
  ranges.forEach((v, i) => cmap.writeUInt16BE(v, rangeBase + i * 2));
  return cmap;
}

`;
s=s.slice(0,a)+fn+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js', s);
console.log('cmap fn replaced');
