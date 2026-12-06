const fs=require('fs');
let s=fs.readFileSync('tools/buildIcons.js','utf8');
// 抽出 ICONS 定义，写入 tools/icons.js（数据文件）
const a=s.indexOf('/* 路径使用 0~24 坐标系');
const b=s.indexOf('const svg = (inner');
const block=s.slice(a,b);
const head="/*!\n * 千寻旅记 · 图标路径数据（24×24 网格，描边风格）\n * 姓名：______  学号：______  时间：2026-12-02\n * 说明：单一数据源；buildIcons.js（生成本地 SVG 图片）与 build_iconfont.py（生成 iconfont 字体）都从这里读取。\n */\n'use strict';\nconst QX_ICON_STROKE = 1.9;\n";
fs.writeFileSync('tools/icons.js', head + block + "\nif (typeof module !== 'undefined') module.exports = { QX_ICON_PATHS: ICONS, QX_ICON_STROKE };\n");
console.log('icons.js written', block.length);
