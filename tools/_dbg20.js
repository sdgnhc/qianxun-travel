const fs=require('fs');
const s=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const g=dir.glyf.o, L=dir.loca.o;
const a=s.readUInt32BE(L+4), b=s.readUInt32BE(L+8);
console.log('glyph1', a, b, 'nc', s.readInt16BE(g+a), 'bbox', s.readInt16BE(g+a+2), s.readInt16BE(g+a+4), s.readInt16BE(g+a+6), s.readInt16BE(g+a+8));
console.log([...s.slice(g+a, g+a+40)]);
console.log('loca', [...s.slice(L, L+40)]);
