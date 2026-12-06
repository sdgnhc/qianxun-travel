const fs=require('fs');
const s=fs.readFileSync('public/fonts/qianxun-iconfont.ttf');
const num=s.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[s.toString('latin1',o,o+4)]={o:s.readUInt32BE(o+8),len:s.readUInt32BE(o+12)};}
const g=dir.glyf.o;
const base=0;
const nc=s.readInt16BE(g+base);
const endPosArr=[]; for(let i=0;i<nc;i++) endPosArr.push(s.readUInt16BE(g+base+10+i*2));
const nPoints=endPosArr[nc-1]+1;
const insLen=s.readUInt16BE(g+base+10+nc*2);
console.log('nc',nc,'nPoints',nPoints,'insLen',insLen,'last end',endPosArr[nc-1]);
const fp=g+base+12+nc*2+insLen;
console.log('flags sample',[...s.slice(fp,fp+10)]);
console.log('expected glyph len', 12+nc*2+nPoints*3);
// 手工统计 flags 消耗
let p=fp,count=0; while(p<g+dir.glyf.len && count<nPoints){const f=s[p++];count+= (f&8)? 1+s[p++] : 1;}
console.log('flags bytes used',p-fp,'count',count);
