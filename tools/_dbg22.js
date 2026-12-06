const fs=require('fs');
const t=fs.readFileSync('public/fonts/_test-A.ttf');       // glyph1 = H（渲染失败）
const u=fs.readFileSync('public/fonts/_test-B.ttf');       // glyph2 = H（渲染失败）
const p=fs.readFileSync('public/fonts/qianxun-iconfont.ttf'); // glyph1 = home
const num=t.readUInt16BE(4); const d={};
for(let i=0;i<num;i++){const o=12+16*i;d[t.toString('latin1',o,o+4)]={o:t.readUInt32BE(o+8),len:t.readUInt32BE(o+12)};}
const g=d.glyf.o, L=d.loca.o;
console.log('A loca',[...t.slice(L,L+16)]);
console.log('A glyph1',[...t.slice(g, g+34)]);
const num2=u.readUInt16BE(4); const d2={};
for(let i=0;i<num2;i++){const o=12+16*i;d2[u.toString('latin1',o,o+4)]={o:u.readUInt32BE(o+8),len:u.readUInt32BE(o+12)};}
const g2=d2.glyf.o, L2=d2.loca.o;
console.log('B loca',[...u.slice(L2,L2+16)]);
console.log('B hhea',[...u.slice(d2.hhea.o,d2.hhea.o+22)]);
console.log('P head',[...p.slice(d.head.o, d.head.o+54)]);
