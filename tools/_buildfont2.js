function buildFont(entries) {
  const sorted = entries.slice().sort((a, b) => a.code - b.code);
  const numGlyphs = sorted.length + 1;
  const tables = {};
  tables.cmap = makeCmap(sorted.map((g) => g.code));
  const parts = [Buffer.alloc(0)];
  sorted.forEach((g) => parts.push(g.data));
  parts.push(Buffer.alloc((4 - (Buffer.concat(parts).length % 4)) % 4));
  const loca = Buffer.alloc((parts.length + 1) * 4);
  let loc = 0;
  parts.forEach((p, i) => {
    loca.writeUInt32BE(loc, i * 4);
    loc += p.length;
  });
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

  const order = ['cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'post'];
  const numTables = order.length;
  const header = Buffer.alloc(12);
  header.writeUInt32BE(0x00010000, 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(128, 6);
  header.writeUInt16BE(3, 8);
  header.writeUInt16BE(16, 10);
  let cursor = 12 + numTables * 16;
  const dirs = [];
  const data = [];
  for (const tag of order) {
    const body = pad4(tables[tag]);
    const d = Buffer.alloc(16);
    d.write(tag, 0, 'latin1');
    d.writeUInt32BE(checksum(body), 4);
    d.writeUInt32BE(cursor, 8);
    d.writeUInt32BE(tables[tag].length, 12);
    dirs.push(d);
    data.push(body);
    cursor += body.length;
  }
  const font = Buffer.concat([header, ...dirs, ...data]);
  const headPos = 12 + numTables * 16 + pad4(tables.cmap).length + pad4(tables.glyf).length;
  const aligned = Buffer.concat([font, Buffer.alloc((4 - (font.length % 4)) % 4)]);
  font.writeUInt32BE((0xb1b0afba - checksum(aligned)) >>> 0, headPos + 8);
  return font;
}

