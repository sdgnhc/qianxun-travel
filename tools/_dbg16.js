const fs=require('fs');
const s=Buffer.from(fs.readFileSync('public/fonts/qianxun-iconfont.ttf'));
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const cm=dir.cmap.o; const st=cm+12;
const seg=s.readUInt16BE(st+6)/2; console.log('segCount',seg, 'len', s.readUInt16BE(st+2));
const ends=[],starts=[],deltas=[],ros=[];
for(let i=0;i<seg;i++){ends.push(s.readUInt16BE(st+14+i*2)); starts.push(s.readUInt16BE(st+16+seg*2+2+i*2)); }
const dbase=st+16+seg*4+2;
for(let i=0;i<seg;i++){deltas.push(s.readInt16BE(dbase+i*2)); ros.push(s.readUInt16BE(dbase+seg*2+i*2));}
console.log('starts',starts.map(x=>x.toString(16)).join(','));
console.log('ends',ends.map(x=>x.toString(16)).join(','));
console.log('deltas',deltas.slice(0,3),'ros',ros.slice(0,3));
const gia=dbase+seg*2;
for(const c of [0xE001,0xE002,0xE011]){
  let g=0;
  for(let i=0;i<seg;i++){ if(c<=ends[i]){ if(c>=starts[i]){ if(ros[i]===0) g=(c+deltas[i])&0xFFFF; else { const idx=dbase+seg*2+i*2 + ros[i] + (c-starts[i])*2; const off=s.readUInt16BE(idx); g=off? (off+deltas[i])&0xFFFF:0; } } else g=0; break; } }
  console.log('code',c.toString(16),'-> gid',g);
}
