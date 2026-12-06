const fs=require('fs');
const s=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
console.log([...s.slice(dir.cmap.o+12+64, dir.cmap.o+12+64+60)].map(b=>b.toString(16).padStart(2,'0')).join(' '));
