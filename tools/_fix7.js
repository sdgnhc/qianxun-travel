const fs=require('fs');
let s=fs.readFileSync('public/css/qianxun.css','utf8');
s=s.replace(".qx-reveal { opacity: 1; }\n.qx-reveal.is-in { animation: qx-fade-up 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) forwards; }\n.qx-reveal { opacity: 1; }",
".qx-reveal { opacity: 1; }\n/* 滚动进入视口时播放淡入上浮动画（IntersectionObserver 添加 is-in 类） */\n.qx-reveal.is-in { animation: qx-fade-up 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) forwards; }");
fs.writeFileSync('public/css/qianxun.css', s);
