const fs=require('fs');
const path=require('path');
// 1) 公共脚本：qxUtil.icon 改为返回字体图标标签；页头/页脚不再依赖路径
let c=fs.readFileSync('public/js/qianxun-common.js','utf8');
c=c.replace(/  icon\(name\) \{\n    return `<img class="qx-ico" src="\$\{qxBase\('images\/icon-' \+ name \+ '\.svg'\)\}" alt="\$\{name\}">`;\n  \},/,
"  /** 自定义图标：iconfont 字体（.qx-icon-<name> 类对应 E001 起的私有区码位） */\n  icon(name) {\n    return `<i class=\"qx-icon qx-icon-${name}\" aria-hidden=\"true\"></i>`;\n  },");
fs.writeFileSync('public/js/qianxun-common.js', c);
console.log('common icon() patched:', c.includes('qx-icon qx-icon-'));

// 2) 替换所有 HTML/JS 中的 <img class="qx-ico" src="...icon-NAME.svg" ...>
function replaceIcons(file){
  let s=fs.readFileSync(file,'utf8');
  const before=s;
  s=s.replace(/<img class="qx-ico" src="(?:\.\.\/)?images\/icon-([a-z]+)\.svg" alt=""(?: style="([^"]*)")?>/g, (m,name,style)=>`<i class="qx-icon qx-icon-${name}"${style?` style="${style}"`:''} aria-hidden="true"></i>`);
  s=s.replace(/'<img class="qx-ico" src="images\/icon-([a-z]+)\.svg" alt="">'/g, "'<i class=\"qx-icon qx-icon-$1\" aria-hidden=\"true\"></i>'");
  if(s!==before){ fs.writeFileSync(file,s); return true; }
  return false;
}
const files=[];
function walk(d){ for(const f of fs.readdirSync(d)){ const p=path.join(d,f); const st=fs.statSync(p); if(st.isDirectory()) walk(p); else if(/\.(html|js)$/.test(f)) files.push(p);} }
walk('public'); walk('docs');
let changed=[];
for(const f of files){ if(f.includes('qianxun-iconfont.css')) continue; if(replaceIcons(f)) changed.push(f); }
console.log('changed files:', changed);
