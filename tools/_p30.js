const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
// 删除第二个重复注释块（第 6 行起）直到 ' */'
let end=5; while(end<l.length && !l[end].trim().endsWith('*/')) end+=1;
l.splice(5, end-5+1);
const exp = l.findIndex(x=>x.startsWith('module.exports'));
l[exp]='module.exports = { ICONS, CODES, raster, buildPolygons, rasterize };';
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log(l.slice(0,9).join('\n'));
