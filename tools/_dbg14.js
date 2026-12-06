const fs=require('fs');
const s=Buffer.from(fs.readFileSync('public/fonts/_test-B2.ttf'));
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
for(const [k,d] of Object.entries(dir)){
  // dump cmap subtables
  if(k==='cmap'){
    const n=s.readUInt16BE(d.o+2); console.log('cmap subtables',n);
    for(let i=0;i<n;i++){const pid=s.readUInt16BE(d.o+4+i*8), eid=s.readUInt16BE(d.o+6+i*8), off=s.readUInt32BE(d.o+8+i*8); console.log(' plat',pid,'enc',eid,'off',off,'fmt',s.readUInt16BE(d.o+off));}
  }
}
console.log([...s.slice(dir.glyf.o, dir.glyf.o+40)]);
