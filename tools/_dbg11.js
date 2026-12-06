const fs=require('fs');
const s=fs.readFileSync('public/fonts/_test-B.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const g=dir.glyf.o; const L=dir.loca.o;
console.log('numTables',num,'glyf',dir.glyf.len,'loca',dir.loca.len);
for(let i=0;i<5;i++){const a=s.readUInt32BE(L+i*4), b2=s.readUInt32BE(L+(i+1)*4); console.log('glyph',i,'off',a,b2,'nc',a<b2?s.readInt16BE(g+a):'-','bbox',a<b2?[s.readInt16BE(g+a+2),s.readInt16BE(g+a+4),s.readInt16BE(g+a+6),s.readInt16BE(g+a+8)]:'');}
console.log('head', dir.head, 'hhea', dir.hhea, 'maxp numGlyphs', s.readUInt16BE(dir.maxp.o+4));
console.log('head upm', s.readUInt16BE(dir.head.o+18), 'locfmt', s.readInt16BE(dir.head.o+50), 'hhea nhm', s.readUInt16BE(dir.hhea.o+34));
