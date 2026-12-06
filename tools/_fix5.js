const fs=require('fs');
let s=fs.readFileSync('public/css/qianxun.css','utf8');
// 渐入动画：延迟 1.2 秒后自动完成，避免 IntersectionObserver 在无滚动环境下让内容长期半透明
s=s.replace(".qx-reveal.is-in { animation: qx-fade-up 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) forwards; }",
".qx-reveal.is-in { animation: qx-fade-up 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) forwards; }\n.qx-reveal { animation: qx-fade-up 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) 1.2s forwards; }");
fs.writeFileSync('public/css/qianxun.css', s);
let b=fs.readFileSync('tools/buildImages.js','utf8');
b=b.replace("desert: { sky: ['#ffe0b2', '#f08c4a'], water: ['#d8a45c', '#b07a3a'], sun: '#fff4d1', cloud: '#ffe9cf', mountain: ['#c98a4b', '#a4652f'], fore: '#7a5330'","desert: { sky: ['#ffe0b2', '#f08c4a'], water: ['#d8a45c', '#b07a3a'], sun: '#fff4d1', cloud: '#ffe9cf', mountain: ['#e0a868', '#c78b4f'], fore: '#a86f3c'");
fs.writeFileSync('tools/buildImages.js', b);
let i=fs.readFileSync('public/images/icon-trail.svg','utf8');
console.log(i.slice(0,200).length, i.length);
