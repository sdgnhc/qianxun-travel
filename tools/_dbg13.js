const fs=require('fs');
const s=fs.readFileSync('public/fonts/_test-B.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const cs=(buf)=>{let sum=0;for(let i=0;i<buf.length;i+=4)sum=(sum+buf.readUInt32BE(i))>>>0;return sum;};
const body=Buffer.alloc(Math.ceil(dir.head.len/4)*4); s.copy(body,0,dir.head.o,dir.head.o+dir.head.len);
body.writeUInt32BE(0,8);
const stored=s.readUInt32BE(dir.head.o+8);
const want=(0xB1B0AFBA - cs(body))>>>0;
console.log('stored',stored.toString(16),'want',want.toString(16), 'match', stored===want);
// also whole-font checksum
const all=Buffer.alloc(Math.ceil(s.length/4)*4+4); s.copy(all,0); console.log('font sum', (cs(all)).toString(16));
