const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
// 删除第 6 行开始的旧注释块，直到出现 ' */'
let end = 5;
while(end < l.length && !l[end].trim().endsWith('*/')) end+=1;
l.splice(5, end-5+1);
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log(l.slice(0,9).join('\n'));
