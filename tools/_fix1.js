const fs=require('fs');
let s=fs.readFileSync('public/js/qianxun-detail.js','utf8');
s=s.replace("  const liked = localStorage.getItem('qx_liked_' + travel.id) === '1';","  let liked = localStorage.getItem('qx_liked_' + travel.id) === '1';");
s=s.replace("    liked = on;\n    void liked;\n    label();","    liked = on;\n    label();");
fs.writeFileSync('public/js/qianxun-detail.js',s);
console.log('ok', s.includes('let liked'));
