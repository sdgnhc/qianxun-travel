const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
l[319]='  cmap.writeUInt16BE(0, sub + 8);';
l[320]='  cmap.writeUInt16BE(0, sub + 10);';
l[321]='  cmap.writeUInt16BE(0, sub + 12);';
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log(l.slice(309,336).map((x,i)=>(i+310)+': '+x).join('\n'));
