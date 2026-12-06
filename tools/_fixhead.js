const fs=require('fs');
const s=Buffer.from(fs.readFileSync(process.argv[2]));
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const body=Buffer.alloc(Math.ceil(dir.head.len/4)*4); s.copy(body,0,dir.head.o,dir.head.o+dir.head.len);
body.writeUInt32BE(0,8);
let sum=0;for(let i=0;i<body.length;i+=4)sum=(sum+body.readUInt32BE(i))>>>0;
s.writeUInt32BE((0xB1B0AFBA-sum)>>>0, dir.head.o+8);
fs.writeFileSync(process.argv[3], s);
