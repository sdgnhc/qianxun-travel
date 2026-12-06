const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
// 用已知可解析的字体表写法替换 buildFont 内的表构造（字形/轮廓逻辑不变）
const a=s.indexOf('function makeCmap(codes) {');
const b=s.indexOf('/* ------------------------------ 主流程');
const newTables=fs.readFileSync('tools/_fonttables.js','utf8');
s=s.slice(0,a)+newTables+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js', s);
console.log('replaced tables', s.includes('function buildFont(entries)'));
