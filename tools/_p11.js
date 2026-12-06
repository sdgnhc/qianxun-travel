const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("const cmap = Buffer.alloc(34 + 4 + 8 * segCount);","const cmap = Buffer.alloc(42 + 8 * segCount);");
fs.writeFileSync('tools/buildIconfont.js',s);
