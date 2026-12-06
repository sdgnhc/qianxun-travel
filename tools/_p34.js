const fs=require('fs');
let s=fs.readFileSync('tools/packIconfont.js','utf8');
const a=s.indexOf('function makeCmap(codes) {');
const b=s.indexOf('/** 生成一个简单字形');
const fn=`function makeCmap(codes) {
  const numCodes = codes.length;
  const segCount = numCodes + 1;
  const sc2 = segCount * 2;
  /* 两个编码记录（platform 0 / platform 3）指向同一个 format 4 子表，兼容不同解析器 */
  const hdr = 20;
  const subLen = 16 + sc2 * 3;
  const cmap = Buffer.alloc(hdr + subLen);
  const ends = new Array(segCount);
  const starts = new Array(segCount);
  const deltas = new Array(segCount);
  const ranges = new Array(segCount);
  for (let i = 0; i < numCodes; i += 1) {
    ends[i] = codes[i];
    starts[i] = codes[i];
    deltas[i] = (i + 1 - codes[i]) & 0xffff;
    ranges[i] = 0;
  }
  ends[numCodes] = 0xffff;
  starts[numCodes] = 0xffff;
  deltas[numCodes] = 1;
  ranges[numCodes] = 0;
  cmap.writeUInt16BE(0, 0);
  cmap.writeUInt16BE(2, 2);
  cmap.writeUInt16BE(0, 4);
  cmap.writeUInt16BE(3, 6);
  cmap.writeUInt32BE(hdr, 8);
  cmap.writeUInt16BE(3, 12);
  cmap.writeUInt16BE(1, 14);
  cmap.writeUInt32BE(hdr, 16);
  const p = hdr;
  cmap.writeUInt16BE(4, p);
  cmap.writeUInt16BE(subLen, p + 2);
  cmap.writeUInt16BE(0, p + 4);
  cmap.writeUInt16BE(sc2, p + 6);
  cmap.writeUInt16BE(2 * 2, p + 8);
  cmap.writeUInt16BE(2, p + 10);
  cmap.writeUInt16BE(sc2 - 4, p + 12);
  const endBase = p + 14;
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
s = s.slice(0,a) + fn + s.slice(b);
fs.writeFileSync('tools/packIconfont.js', s);
console.log('ok');
