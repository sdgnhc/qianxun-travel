const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=s.indexOf("  fs.writeFileSync(path.join(OUT_CSS, 'qianxun-iconfont.css'),");
const b=s.indexOf("console.log('\\nfont bytes:'");
const repl=`  fs.writeFileSync(path.join(OUT_CSS, 'qianxun-iconfont.css'),
    '@font-face {\\n  font-family: "qx-iconfont";\\n  src: url("../fonts/qianxun-iconfont.ttf") format("truetype");\\n  font-weight: normal;\\n  font-style: normal;\\n  font-display: block;\\n}\\n' +
    '.qx-icon, .qx-icon:before, [class*="qx-icon-"] { font-family: "qx-iconfont"; font-style: normal; font-weight: normal; -webkit-font-smoothing: antialiased; font-variant: normal; }\\n' +
    '.qx-icon { display: inline-block; line-height: 1; }\\n' +
    classes + '\\n');
  `;
s=s.slice(0,a)+repl+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js',s);
console.log('patched');
