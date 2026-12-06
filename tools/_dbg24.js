const fs=require('fs');
const p=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=p.readUInt16BE(4); const d={};
for(let i=0;i<num;i++){const o=12+16*i;d[p.toString('latin1',o,o+4)]={o:p.readUInt32BE(o+8),len:p.readUInt32BE(o+12)};}
const h=Buffer.from(p.slice(d.head.o, d.head.o+54));
console.log('head:', h.toString('hex').replace(/(.{8})/g,'$1 '));
const cs=(buf)=>{let sum=0;for(let i=0;i<buf.length;i+=4)sum=(sum+buf.readUInt32BE(i))>>>0;return sum;};
h.writeUInt32BE(0,8);
const want=(0xb1b0afba - cs(h))>>>0;
console.log('stored', p.readUInt32BE(d.head.o+8).toString(16), 'want', want.toString(16));
const hh=p.slice(d.hhea.o, d.hhea.o+36); console.log('hhea:', hh.toString('hex'));
