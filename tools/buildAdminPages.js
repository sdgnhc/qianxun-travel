/**
 * 千寻旅记 · 后台管理页面生成（根据 docs/_admin-template.html 生成各管理页）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：替换使用 split/join，避免 HTML 中的 $& 等特殊替换模式被解释。
 *
 */
﻿const fs=require('fs');
const tpl=fs.readFileSync('docs/_admin-template.html','utf8').replace(/^\uFEFF/,'');
const PAGES=[
 {file:'travels.html',title:'攻略管理',script:'../js/qianxun-admin-travels.js',columns:['编号','封面','标题','分类','城市','天数','预算','浏览','作者','推荐','发布时间','操作'],toolbar:'<input id="qx-search" type="search" placeholder="搜索标题 / 城市 / 作者"><select id="qx-category"><option value="0">全部分类</option></select><button class="qx-btn qx-btn--sm qx-spacer" id="qx-add">+ 新增攻略</button>'},
 {file:'categories.html',title:'分类管理',script:'../js/qianxun-admin-categories.js',columns:['编号','图标','分类名称','标识（slug）','排序','状态','说明','操作'],toolbar:'<input id="qx-search" type="search" placeholder="搜索分类名称 / 标识"><button class="qx-btn qx-btn--sm qx-spacer" id="qx-add">+ 新增分类</button>'},
 {file:'users.html',title:'用户管理',script:'../js/qianxun-admin-users.js',columns:['编号','用户','邮箱','手机号','角色','状态','注册时间','操作'],toolbar:'<input id="qx-search" type="search" placeholder="搜索用户名 / 昵称 / 邮箱"><button class="qx-btn qx-btn--sm qx-spacer" id="qx-add">+ 新增用户</button>'},
 {file:'comments.html',title:'评论管理',script:'../js/qianxun-admin-comments.js',columns:['编号','所属攻略','评论人','评分','内容','状态','时间','操作'],toolbar:'<input id="qx-search" type="search" placeholder="搜索评论内容 / 评论人"><button class="qx-btn qx-btn--sm qx-spacer" id="qx-add">+ 新增评论</button>'}
];
for(const p of PAGES){
  let parts=tpl.split('__TITLE__');
  let html=parts[0]+p.title+parts[1]+p.title+parts.slice(2).join('__TITLE__');
  html=html.split('__SCRIPT__').join(p.script);
  html=html.split('__TOOLBAR__').join(p.toolbar);
  html=html.split('__COLUMNS__').join(p.columns.map(c=>'<th>'+c+'</th>').join(''));
  fs.writeFileSync('public/admin/'+p.file, html);
  console.log(p.file, 'left placeholders:', (html.match(/__(TITLE|TOOLBAR|COLUMNS|SCRIPT)__/g)||[]).length);
}
