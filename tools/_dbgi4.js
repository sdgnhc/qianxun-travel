const ic=require('./buildIconfont.js');
const shapes=ic.shapesOf(ic.ICONS.search);
const spans=ic.rowSpans(shapes);
const polys=ic.extractContours(spans).map(ic.toEm);
console.log('polys', polys.length, polys.map(p=>p.length), polys[0].slice(0,6));
const g=ic.makeGlyph(polys);
console.log('glyph bytes', g.length, 'nc', g.readInt16BE(0), 'bbox', g.readInt16BE(2), g.readInt16BE(4), g.readInt16BE(6), g.readInt16BE(8));
const prev=g.readInt16BE(1*2+10) + 1; console.log('points', prev);
