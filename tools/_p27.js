const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
l.splice(319,0,
'  cmap.writeUInt16BE(0, sub + 4);',
'  cmap.writeUInt16BE(sc2, sub + 6);');
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log(l.slice(316,338).map((x,i)=>(i+317)+': '+x).join('\n'));
