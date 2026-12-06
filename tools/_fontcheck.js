const fs=require('fs');
const buf=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=buf.readUInt16BE(4); let off=12; const dir={};
for(let i=0;i<num;i++){const tag=buf.toString('latin1',off,off+4);dir[tag]={sum:buf.readUInt32BE(off+4),o:buf.readUInt32BE(off+8),len:buf.readUInt32BE(off+12)};off+=16;}
console.log(Object.keys(dir));
const cm=dir.cmap.o; const fmt=buf.readUInt16BE(cm+20); console.log('subtable offset',buf.readUInt32BE(cm+16),'fmt',fmt);
const st=cm+buf.readUInt32BE(cm+16);
const segX2=buf.readUInt16BE(st+6); const seg=segX2/2; console.log('segCount',seg);
const ends=[];for(let i=0;i<seg;i++)ends.push(buf.readUInt16BE(st+14+i*2));console.log('ends',ends.map(x=>x.toString(16)).join(','));
const h=dir.head.o;console.log('head magic',buf.readUInt32BE(h+12).toString(16),'upm',buf.readUInt16BE(h+18),'indexToLoc',buf.readInt16BE(h+50));
console.log('glyf len',dir.glyf.len,'loca len',dir.loca.len);
const maxp=dir.maxp.o;console.log('numGlyphs',buf.readUInt16BE(maxp+4));
// first glyph after notdef
const locaB=dir.loca.o; const l1=buf.readUInt32BE(locaB+4),l2=buf.readUInt32BE(locaB+8);
console.log('glyph1 loca',l1,l2,'nc',buf.readInt16BE(dir.glyf.o+l1));
