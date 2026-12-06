function makeCmap(codes) {
  const n = codes.length + 1;
  const sc2 = n * 2;
  const cmap = Buffer.alloc(12 + 14 + sc2 * 4 + 2);
  cmap.writeUInt16BE(0, 0);
  cmap.writeUInt16BE(1, 2);
  cmap.writeUInt16BE(3, 4);
  cmap.writeUInt16BE(1, 6);
  cmap.writeUInt32BE(12, 8);
  const p = 12;
  cmap.writeUInt16BE(4, p);
  cmap.writeUInt16BE(16 + sc2 * 3, p + 2);
  cmap.writeUInt16BE(0, p + 4);
  cmap.writeUInt16BE(sc2, p + 6);
  cmap.writeUInt16BE(0, p + 8);
  cmap.writeUInt16BE(0, p + 10);
  cmap.writeUInt16BE(0, p + 12);
  const endBase = p + 14;
  const startBase = endBase + sc2 + 2;
  const deltaBase = startBase + sc2;
  const rangeBase = deltaBase + sc2;
  codes.forEach((c, i) => {
    cmap.writeUInt16BE(c, endBase + i * 2);
    cmap.writeUInt16BE(c, startBase + i * 2);
    cmap.writeUInt16BE((i + 1 - c) & 0xffff, deltaBase + i * 2);
    cmap.writeUInt16BE(0, rangeBase + i * 2);
  });
  cmap.writeUInt16BE(0xffff, endBase + codes.length * 2);
  cmap.writeUInt16BE(0xffff, startBase + codes.length * 2);
  cmap.writeUInt16BE(1, deltaBase + codes.length * 2);
  cmap.writeUInt16BE(0, rangeBase + codes.length * 2);
  return cmap;
}

function makeName() {
  const names = [[0, 'Copyright 2026 Qianxun Travel Project. Hand-drawn icon glyphs.'], [1, 'QianxunTravel'], [2, 'Regular'], [3, 'QianxunTravel-Regular'], [4, 'QianxunTravel Regular'], [5, 'Version 1.0'], [6, 'QianxunTravel-Regular']];
  const bufs = names.map(([, t]) => utf16be(t));
  let off = 0;
  const recs = names.map(([id], i) => { const r = { id, len: bufs[i].length, off }; off += r.len; return r; });
  const head = Buffer.alloc(6 + recs.length * 12);
  head.writeUInt16BE(0, 0); head.writeUInt16BE(recs.length, 2); head.writeUInt16BE(6 + recs.length * 12, 4);
  recs.forEach((r, i) => {
    head.writeUInt16BE(3, 6 + i * 12); head.writeUInt16BE(1, 8 + i * 12); head.writeUInt16BE(0x409, 10 + i * 12);
    head.writeUInt16BE(r.id, 12 + i * 12); head.writeUInt16BE(r.len, 14 + i * 12); head.writeUInt16BE(r.off, 16 + i * 12);
  });
  return Buffer.concat([head, ...bufs]);
}

function buildFont(entries) {
  const tables = {};
  const sorted = entries.slice().sort((a, b) => a.code - b.code);
  const numGlyphs = sorted.length + 1;
  tables.cmap = makeCmap(sorted.map((g) => g.code));
  const parts = [Buffer.alloc(0)];
  sorted.forEach((g) => parts.push(g.data));
  parts.push(Buffer.alloc((4 - (Buffer.concat(parts).length % 4)) % 4));
  const loca = Buffer.alloc((parts.length + 1) * 4);
  let loc = 0;
  parts.forEach((p, i) => { loca.writeUInt32BE(loc, i * 4); loc += p.length; });
  loca.writeUInt32BE(loc, parts.length * 4);
  tables.glyf = Buffer.concat(parts);
  tables.loca = loca;

  const maxp = Buffer.alloc(32);
  maxp.writeUInt32BE(0x00010000, 0);
  maxp.writeUInt16BE(numGlyphs, 4);
  maxp.writeUInt16BE(0x0030, 6);
  maxp.writeUInt16BE(4, 8);
  maxp.writeUInt16BE(4, 10);
  maxp.writeUInt16BE(4, 12);
  maxp.writeUInt16BE(4, 14);
  tables.maxp = maxp;

  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0x5f0f3cf5, 12);
  head.writeUInt16BE(0x000b, 16);
  head.writeUInt16BE(1000, 18);
  head.writeUInt16BE(0, 44);
  head.writeUInt16BE(8, 46);
  head.writeInt16BE(2, 48);
  head.writeInt16BE(1, 50);
  tables.head = head;

  const hhea = Buffer.alloc(36);
  hhea.writeUInt32BE(0x00010000, 0);
  hhea.writeInt16BE(640, 4);
  hhea.writeInt16BE(-100, 6);
  hhea.writeUInt16BE(640, 10);
  hhea.writeInt16BE(140, 12);
  hhea.writeInt16BE(200, 18);
  hhea.writeInt16BE(1, 20);
  hhea.writeUInt16BE(numGlyphs, 34);
  tables.hhea = hhea;

  const hmtx = Buffer.alloc(numGlyphs * 4);
  for (let i = 0; i < numGlyphs; i += 1) hmtx.writeUInt16BE(640, i * 4);
  tables.hmtx = hmtx;
  tables.name = makeName();
  const post = Buffer.alloc(32);
  post.writeUInt32BE(0x00030000, 0);
  tables.post = post;

  const tags = Object.keys(tables).sort();
  const numTables = tags.length;
  const header = Buffer.alloc(12);
  header.writeUInt32BE(0x00010000, 0);
  header.writeUInt16BE(numTables, 4);
  const pow = 2 ** Math.floor(Math.log2(numTables));
  header.writeUInt16BE(pow * 16, 6);
  header.writeUInt16BE(Math.log2(pow), 8);
  header.writeUInt16BE(numTables * 16 - pow * 16, 10);
  const padded = tags.map((t) => pad4(tables[t]));
  let cursor = 12 + numTables * 16;
  const dirs = tags.map((t, i) => {
    const d = Buffer.alloc(16);
    d.write(t, 0, 'latin1');
    d.writeUInt32BE(checksum(padded[i]), 4);
    d.writeUInt32BE(cursor, 8);
    d.writeUInt32BE(tables[t].length, 12);
    cursor += padded[i].length;
    return d;
  });
  const font = Buffer.concat([header, ...dirs, ...padded]);
  const headPos = 12 + numTables * 16 + padded.slice(0, tags.indexOf('head')).reduce((s, b) => s + b.length, 0);
  const aligned = Buffer.concat([font, Buffer.alloc((4 - (font.length % 4)) % 4)]);
  font.writeUInt32BE((0xb1b0afba - checksum(aligned)) >>> 0, headPos + 8);
  return font;
}

