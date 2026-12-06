const fs=require('fs');
const s=Buffer.from(fs.readFileSync('public/fonts/qianxun-iconfont.ttf'));
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12),sum:s.readUInt32BE(o+4)};}
const cs=(buf)=>{let sum=0;for(let i=0;i<buf.length;i+=4)sum=(sum+buf.readUInt32BE(i))>>>0;return sum;};
for(const [k,d] of Object.entries(dir)){const body=Buffer.alloc(Math.ceil(d.len/4)*4);s.copy(body,0,d.o,d.o+d.len);if(k==='head')body.writeUInt32BE(0,8);const c=cs(body);if(k!=='head'&&c!==d.sum)console.log('BAD SUM',k,c.toString(16),d.sum.toString(16));}
const all=Buffer.alloc(Math.ceil(s.length/4)*4); s.copy(all,0); console.log('font sum', cs(all).toString(16));
const h=dir.head.o; console.log('adj', s.readUInt32BE(h+8).toString(16));
const L=dir.loca.o; const g=dir.glyf.o;
for(let i=0;i<4;i++){const a=s.readUInt32BE(L+i*4), b2=s.readUInt32BE(L+(i+1)*4); console.log('glyph',i,a,b2, a<b2?s.readInt16BE(g+a):'-');}
console.log('cmap subtables:'); const cm=dir.cmap.o; const n=s.readUInt16BE(cm+2); for(let i=0;i<n;i++){const off=s.readUInt32BE(cm+8+8*i); console.log(' off',off,'fmt',s.readUInt16BE(cm+off));}
