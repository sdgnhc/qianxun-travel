const b=require('./buildIconfont.js');
const g=b.raster(b.ICONS.home);
console.log('S',b.S,'ones',g.reduce((a,v)=>a+v,0));
const src=require('fs').readFileSync('tools/buildIconfont.js','utf8');
console.log(src.includes('filled'), src.match(/return contours[\s\S]{0,300}/)[0]);
