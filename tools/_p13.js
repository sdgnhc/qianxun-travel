const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
if(!s.includes('const p = 28;')){
  s=s.replace("cmap.writeUInt16BE(0, 0); cmap.writeUInt16BE(2, 2); cmap.writeUInt16BE(0, 4); cmap.writeUInt16BE(3, 6); cmap.writeUInt32BE(12, 8);",
              "cmap.writeUInt16BE(0, 0); cmap.writeUInt16BE(2, 2); cmap.writeUInt16BE(0, 4); cmap.writeUInt16BE(3, 6); cmap.writeUInt32BE(20, 8);");
  s=s.replace("  const p = 20;","  const p = 28;");
  console.log('re-applied');
}
fs.writeFileSync('tools/buildIconfont.js',s);
