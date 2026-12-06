const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("for (const shape of icon.fill) {","for (const shape of [...icon.fill, ...(icon.hole || [])]) {");
fs.writeFileSync('tools/buildIconfont.js',s);
