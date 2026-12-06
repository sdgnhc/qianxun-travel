const fs=require('fs');
const t=fs.readFileSync('_test-B.ttf');  // 早先由 buildTTF 生成
const num=t.readUInt16BE(4); const dir={};
for(let i=0;i<num;i++){const o=12+16*i;dir[t.toString('latin1',o,o+4)]={o:t.readUInt32BE(o+8),len:t.readUInt32BE(o+12)};}
const h=t.slice(dir.head.o, dir.head.o+dir.head.len);
// 从测试字体取 head/name/post，字形与 cmap 重新生成
