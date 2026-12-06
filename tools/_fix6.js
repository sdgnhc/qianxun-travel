const fs=require('fs');
let s=fs.readFileSync('public/css/qianxun.css','utf8');
s=s.replace(".qx-reveal { opacity: 0; }", ".qx-reveal { opacity: 1; }");
s=s.replace(".qx-reveal { animation: qx-fade-up 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) 1.2s forwards; }", ".qx-reveal { opacity: 1; }");
fs.writeFileSync('public/css/qianxun.css', s);
console.log(s.includes('.qx-reveal { opacity: 0; }') ? 'STILL OLD' : 'ok');
