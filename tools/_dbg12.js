const fs=require('fs');
const s=fs.readFileSync('public/fonts/_test-B.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12),sum:s.readUInt32BE(o+4)};}
const cs=(buf)=>{let sum=0;for(let i=0;i<buf.length;i+=4)sum=(sum+buf.readUInt32BE(i))>>>0;return sum;};
for(const k of Object.keys(dir)){const d=dir[k];const body=Buffer.alloc(Math.ceil(d.len/4)*4);s.copy(body,0,d.o,d.o+d.len); console.log(k,'stored',d.sum.toString(16),'calc',cs(body).toString(16),'off%4',d.o%4);}
