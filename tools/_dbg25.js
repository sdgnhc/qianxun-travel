const fs=require('fs');
const p=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=p.readUInt16BE(4); const d={};
for(let i=0;i<num;i++){const o=12+16*i;d[p.toString('latin1',o,o+4)]={o:p.readUInt32BE(o+8),len:p.readUInt32BE(o+12)};}
const u=fs.readFileSync('public/fonts/_test-B.ttf');
const num2=u.readUInt16BE(4); const du={};
for(let i=0;i<num2;i++){const o=12+16*i;du[u.toString('latin1',o,o+4)]={o:u.readUInt32BE(o+8),len:u.readUInt32BE(o+12)};console.log('U',u.toString('latin1',o,o+4),du[u.toString('latin1',o,o+4)]);}
const cp=p.slice(d.cmap.o, d.cmap.o+d.cmap.len);
const cu=u.slice(du.cmap.o, du.cmap.o+du.cmap.len);
console.log('cmap P len',cp.length,'U len',cu.length);
console.log('P',cp.slice(0,40).toString('hex'));
console.log('U',cu.slice(0,40).toString('hex'));
const gp=p.slice(d.glyf.o, d.glyf.o+8).toString('hex'); console.log('P glyf head',gp);
