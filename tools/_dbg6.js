const b=require('./buildIconfont.js');
const g=b.raster(b.ICONS.home);
const polys=b.buildPolygons(g);
const romans=[{code:0xE001,data:Buffer.from([1,0,0,0,0,0,0x02,0x58,0,0,0x02,0x58,0,0,3,0,2,0,1,2,3,5,0,0x21,0,0x02,0x58,0,0,0x01,0x2c,0x01,0x2c,0x01,0x2c,0])},{code:0xE002,data:Buffer.from([1,0,0,0,0,0,0x02,0x58,0,0,0x02,0x58,0,0,3,0,2,0,1,2,3,5,0,0x21,0,0x02,0x58,0,0,0x01,0x2c,0x01,0x2c,0x01,0x2c,0])}];
require('fs').writeFileSync('public/fonts/_test-roman.ttf', b.buildTTF(romans));
console.log('roman ok');
// 只含 home 一个字形，并且把它也放进 e002（同一字形）
const g1={code:0xE001,data:glyph};
// 直接调用内部 glyph 构造
