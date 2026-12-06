const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace(/module\.exports = \{[^}]*\};/g,'');
s=s.trimEnd()+"\n\nmodule.exports = { ICONS, CODES, raster, buildPolygons, rasterize };\n";
fs.writeFileSync('tools/buildIconfont.js', s);
