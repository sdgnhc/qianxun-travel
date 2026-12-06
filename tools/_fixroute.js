const fs=require('fs');
let s=fs.readFileSync('server/pxServer.js','utf8');
const a=s.indexOf("/** 前台：攻略详情（按 id） */");
const b=s.indexOf("/** 前台：榜单");
const block=s.slice(a,b);
s=s.slice(0,a)+s.slice(b);
const anchor="/** 前台：攻略详情（按 id） */";
// 在详情路由前插入：把固定路径路由放在动态参数路由之前（避免 /api/travels/banners 被 :id 匹配）
s=s.replace("/** 前台：攻略详情（按 id） */", "/* 注意：固定路径的路由必须先于 /api/travels/:id 注册，否则会被动态参数路由抢占 */\n/** 前台：攻略详情（按 id） */");
fs.writeFileSync('server/pxServer.js', s);
console.log('moved block length', block.length);
