const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
s=s.replace("cmap.writeUInt16BE(1, 2); cmap.writeUInt16BE(3, 4);","cmap.writeUInt16BE(2, 2); cmap.writeUInt16BE(0, 4); cmap.writeUInt16BE(3, 6);");
s=s.replace("const cmap = Buffer.alloc(32 + 4 + 8 * segCount);","const cmap = Buffer.alloc(34 + 4 + 8 * segCount);");
fs.writeFileSync('tools/buildIconfont.js',s);
let css=fs.readFileSync('public/css/qianxun-iconfont.css','utf8');
css=css.replace('.qx-icon {','.qx-icon, .qx-icon:before, [class*="qx-icon-"] {');
fs.writeFileSync('public/css/qianxun-iconfont.css',css);
console.log('ok');
