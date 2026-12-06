const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("function buildTTF(glyphs) {\n","function buildTTF(glyphs) {\n  const tables = {};\n  const n = glyphs.length + 1;\n  const sorted = glyphs.slice().sort((a, b) => a.code - b.code);\n  const segCount = sorted.length + 1;\n");
s=s.replace("/* cmap 头：两个编码记录（platform 3 / encoding 1，二者指向同一个 format 4 子表） */","/* cmap 头：一条编码记录（platform 3 / encoding 1）指向 format 4 子表 */");
fs.writeFileSync('tools/buildIconfont.js',s);
console.log(s.includes('const n = glyphs.length + 1;'));
