const fs=require('fs');
let l=fs.readFileSync('tools/buildIconfont.js','utf8').split('\n');
l[0]='/**';
l.splice(1,0,' * 千寻旅记 · iconfont 图标字体生成器（离线运行，不引入任何 CDN 资源）');
l.splice(2,0,' * 姓名：______  学号：______  时间：2026-12-01');
l.splice(3,0,' * 原理：多边形扫描线光栅化 → 左右边界配对成轮廓 → 映射为 600 em 的 TrueType 字形；');
l.splice(4,0,' * 码位 E001~E01C，页面通过 css/qianxun-iconfont.css 中的类名引用。');
l.splice(5,0,' */');
const a=l.findIndex(x=>x.includes('function buildTTF(glyphs) {'));
const b=l.findIndex((x,i)=>i>a && x.startsWith('/* ------------------------------ 主流程'));
const funcs=`function rasterize(glyphs) {
  const items = glyphs.map((g) => {
    const r = raster(g.icon);
    return { ...g, polys: buildPolygons(r) };
  });
  return items;
}

module.exports = { ICONS, CODES, raster, buildPolygons, rasterize };
`;
l = l.slice(0, a).concat(funcs.split('\n'), l.slice(b));
fs.writeFileSync('tools/buildIconfont.js', l.join('\n'));
console.log(l.slice(0,10).join('\n'));
