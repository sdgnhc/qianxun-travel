const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
l.splice(322,2); // 删除 323、324 行
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log(l.slice(316,334).map((x,i)=>(i+317)+': '+x).join('\n'));
