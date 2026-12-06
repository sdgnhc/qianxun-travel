const fs=require('fs');
const s=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const cm=dir.cmap.o; const st=cm+12;
console.log('cmap bytes:'); console.log([...s.slice(cm, cm+40)].map(b=>b.toString(16).padStart(2,'0')).join(' '));
console.log('subtable len', s.readUInt16BE(st+2), 'segX2', s.readUInt16BE(st+6));
console.log('after sub:', [...s.slice(st+30, st+64)].map(b=>b.toString(16).padStart(2,'0')).join(' '));
