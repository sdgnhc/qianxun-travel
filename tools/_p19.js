const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split(/\r?\n/);
l[332]='  ends.forEach((sp, i) => cmap.writeUInt16BE(sp, base + sc2 * 4 + 2 + i * 2));';
l[334]='    const rel = 2 + !!(sc2 % 2) + (sc2 + 2 * i);';
l[335]='';
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
