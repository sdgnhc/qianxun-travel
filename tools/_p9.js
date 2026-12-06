const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
// 1) 去掉 head 里的硬编码，改为对齐后统一写入
const a=s.indexOf('  const head = Buffer.alloc(54);');
const b=s.indexOf('  tables.head = head;');
const newHead=`  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0); head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0x5F0F3CF5, 12); head.writeUInt16BE(0x000B, 16); head.writeUInt16BE(1000, 18);
  head.writeUInt16BE(0, 44); head.writeUInt16BE(8, 46); head.writeInt16BE(2, 48); head.writeInt16BE(1, 50);
`;
s=s.slice(0,a)+newHead+s.slice(b);
// 2) 调整 fontChecksum：清空 head.checkSumAdjustment，对齐后再算
const c=s.indexOf("  const font = Buffer.concat([header, ...dirs, ...padded]);");
const d=s.indexOf("  return font;\n}", c);
const newChecksum=`  const font = Buffer.concat([header, ...dirs, ...padded]);
  const headIndex = tags.indexOf('head');
  const headPos = 12 + numTables * 16 + padded.slice(0, headIndex).reduce((acc, x) => acc + x.length, 0);
  head.writeUInt32BE(0, 8);
  Buffer.from(head).copy(font, headPos);
  const aligned = Buffer.concat([font, Buffer.alloc((4 - (font.length % 4)) % 4)]);
  font.writeUInt32BE((0xB1B0AFBA - tableChecksum(aligned)) >>> 0, headPos + 8);
`;
s=s.slice(0,c)+newChecksum+s.slice(d);
fs.writeFileSync('tools/buildIconfont.js',s);
