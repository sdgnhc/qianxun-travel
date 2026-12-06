const b=require('./_dbg8.js');
const grid=b.raster(b.ICONS.home);
const polys=b.buildPolygons(grid);
console.log('polys', polys.length, polys[0].slice(0,8));
const buf=b.glyphFromPolygons(polys);
console.log('len',buf.length,'nc',buf.readUInt16BE(0),'bbox',buf.readInt16BE(2),buf.readInt16BE(4),buf.readInt16BE(6),buf.readInt16BE(8));
console.log([...buf.slice(0,40)]);
