const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
// 1) 导出内部函数
s=s.replace("module.exports = { ICONS, CODES, shapesOf, rowSpans, extractContours, buildFont };","module.exports = { ICONS, CODES, shapesOf, rowSpans, extractContours, buildFont, toEm, makeGlyph, S, EM, PAD };");
fs.writeFileSync('tools/buildIconfont.js', s);
