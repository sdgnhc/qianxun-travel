const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("  const cmap = Buffer.alloc(512 + 8 * segCount * 6);","  const cmap = Buffer.alloc(512 * 16 + 8 * segCount * 6);");
fs.writeFileSync('tools/buildIconfont.js',s);
