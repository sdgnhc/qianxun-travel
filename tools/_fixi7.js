const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=s.indexOf('function buildFont(entries) {');
const b=s.indexOf('/* ------------------------------ 主流程 ------------------------------ */');
const fn=fs.readFileSync('tools/_buildfont2.js','utf8');
s=s.slice(0,a)+fn+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js', s);
console.log('buildFont replaced');
