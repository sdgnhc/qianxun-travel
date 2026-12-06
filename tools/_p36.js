const fs=require('fs');
let s=fs.readFileSync('tools/packIconfont.js','utf8');
const helpers = `
function makeMaxp(numGlyphs) {
  const maxp = Buffer.alloc(32);
  maxp.writeUInt32BE(0x00010000, 0);
  maxp.writeUInt16BE(numGlyphs, 4);
  maxp.writeUInt16BE(0x0030, 6);
  maxp.writeUInt16BE(4, 8);
  maxp.writeUInt16BE(4, 10);
  maxp.writeUInt16BE(4, 12);
  maxp.writeUInt16BE(4, 14);
  return maxp;
}

function makeHead() {
  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0, 8);
  head.writeUInt32BE(0x5f0f3cf5, 12);
  head.writeUInt16BE(0x000b, 16);
  head.writeUInt16BE(1000, 18);
  head.writeUInt16BE(0, 44);
  head.writeUInt16BE(8, 46);
  head.writeInt16BE(2, 48);
  head.writeInt16BE(1, 50);
  head.writeInt16BE(0, 52);
  return head;
}

function makeHhea(numGlyphs) {
  const hhea = Buffer.alloc(36);
  hhea.writeUInt32BE(0x00010000, 0);
  hhea.writeInt16BE(640, 4);
  hhea.writeInt16BE(-100, 6);
  hhea.writeUInt16BE(640, 10);
  hhea.writeInt16BE(140, 12);
  hhea.writeInt16BE(200, 18);
  hhea.writeInt16BE(1, 20);
  hhea.writeUInt16BE(numGlyphs, 34);
  return hhea;
}

function makeHmtx(numGlyphs) {
  const hmtx = Buffer.alloc(numGlyphs * 4);
  for (let i = 0; i < numGlyphs; i += 1) hmtx.writeUInt16BE(640, i * 4);
  return hmtx;
}

function makePost() {
  const post = Buffer.alloc(32);
  post.writeUInt32BE(0x00030000, 0);
  return post;
}

function makeName(nameString) {`;
s = s.replace('\nfunction makeName(nameString) {', helpers);
fs.writeFileSync('tools/packIconfont.js', s);
console.log('helpers', s.includes('function makeMaxp'));
