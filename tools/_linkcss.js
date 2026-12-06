const fs=require('fs');
const path=require('path');
// 1) 在所有引用 qianxun-iconfont.css 的页面 head 中加载（若未引用则添加）
const pages=['index.html','travel-list.html','travel-detail.html','search.html','login.html','register.html','my.html','planner.html','assistant.html','about.html','404.html','admin/login.html','admin/index.html','admin/travels.html','admin/categories.html','admin/users.html','admin/comments.html'];
pages.forEach(p=>{
  const f=path.join('public',p);
  if(!fs.existsSync(f)) { console.log('missing', p); return; }
  let s=fs.readFileSync(f,'utf8');
  if(s.includes('qianxun-iconfont.css')) return;
  const prefix = p.startsWith('admin/') ? '../css/' : 'css/';
  s=s.replace(/(\s*)<link rel="stylesheet" href="(\.\.\/)?css\/qianxun(-admin)?\.css">/, (m)=> m + `\n  <link rel="stylesheet" href="${prefix}qianxun-iconfont.css">`);
  fs.writeFileSync(f,s);
  console.log('linked', p);
});
