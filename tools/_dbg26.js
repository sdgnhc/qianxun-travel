const fs=require('fs');
const p=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=p.readUInt16BE(4); const d={};
for(let i=0;i<num;i++){const o=12+16*i;d[p.toString('latin1',o,o+4)]={o:p.readUInt32BE(o+8),len:p.readUInt32BE(o+12),cs:p.readUInt32BE(o+4)};}
const L=d.loca.o, len=d.loca.len;
const loca=[]; for(let i=0;i<len/4;i++) loca.push(p.readUInt32BE(L+i*4));
console.log('nLoca',loca.length,'max',loca[loca.length-1],'glyf',d.glyf.len);
let bad=0; for(let i=0;i<loca.length-1;i++){ if(loca[i]>loca[i+1]) bad++; }
console.log('non-monotonic',bad);
for(let i=0;i<loca.length-1;i++){ const nc = loca[i+1]>loca[i]? p.readInt16BE(d.glyf.o+loca[i]) : 0; process.stdout.write(i+':'+loca[i]+'-'+loca[i+1]+'(nc'+nc+') '); }
console.log();
