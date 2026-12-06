const fs=require('fs');
const ext={head:1,hhea:1,maxp:1,hmtx:1,name:1,post:1};
const take=(file,prefix)=>{ const f=fs.readFileSync(file); const num=f.readUInt16BE(4); const t={};
  for(let i=0;i<num;i++){const o=12+16*i;const tag=f.toString('latin1',o,o+4);const off=f.readUInt32BE(o+8),len=f.readUInt32BE(o+12);if(ext[tag])t[tag]=f.slice(off,off+len);} return t; };
const P=take('public/fonts/qianxun-iconfont.ttf');
const U=take('public/fonts/_test-B.ttf');
let out={}; for(const k of Object.keys(ext)) out[k]=P[k];
const files=[['_exp1.ttf',{}],['_exp2.ttf',{cmap:'U'}],['_exp3.ttf',{loca:'U'}],['_exp4.ttf',{cmap:'U',loca:'U',glyf:'U'}],['_exp5.ttf',{glyf:'U'}]];
// 直接修改 packIconfont 的 buildFont 不接受覆盖；这里通过构造源码变体生成实验字体
let src=fs.readFileSync('tools/packIconfont.js','utf8');
module.exports={};
console.log(Object.keys(P).join(','));
