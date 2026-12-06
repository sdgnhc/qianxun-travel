const fs=require('fs');
const b=fs.readFileSync('tools/packIconfont.js','utf8');
const a=b.indexOf('function buildFont');
const c=b.indexOf('  const tags = Object.keys(tables).sort();');
const newHead = `function buildFont(items) {
  const tables = {};
  const sortedN = items.slice().sort((a, b) => a.code - b.code);
  const numGlyphs = sortedN.length + 1;
  tables.cmap = makeCmap(sortedN.map((g) => g.code));

  const glyphParts = [Buffer.alloc(0)];
  sortedN.forEach((g) => glyphParts.push(pad4(g.data)));
  const loca = Buffer.alloc((glyphParts.length + 1) * 4);
  let loc = 0;
  glyphParts.forEach((buf, i) => {
    loca.writeUInt32BE(loc, i * 4);
    loc += buf.length;
  });
  loca.writeUInt32BE(loc, glyphParts.length * 4);
  tables.glyf = Buffer.concat(glyphParts);
  tables.loca = loca;
  tables.maxp = makeMaxp(numGlyphs);
  tables.head = makeHead();
  tables.hhea = makeHhea(numGlyphs);
  tables.hmtx = makeHmtx(numGlyphs);
  tables.name = makeName('QianxunTravel');
  tables.post = makePost();

`;
const out = b.slice(0,a) + newHead + b.slice(c);
fs.writeFileSync('tools/packIconfont.js', out);
console.log('replaced');
