const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const anchor="function buildTTF(glyphs) {";
const decl="\n  const tables = {};\n  const n = glyphs.length + 1;\n  const sorted = glyphs.slice().sort((a, b) => a.code - b.code);\n  const segCount = sorted.length + 1;";
if(!s.includes("const n = glyphs.length + 1;")){ s=s.replace(anchor, anchor+decl); }
s=s.replace("/* cmap 头：两个编码记录（platform 3 / encoding 1，二者指向同一个 format 4 子表） */","/* cmap 头：一条编码记录（platform 3 / encoding 1）指向 format 4 子表 */");
fs.writeFileSync('tools/buildIconfont.js',s);
console.log('has n:', s.includes("const n = glyphs.length + 1;"));
