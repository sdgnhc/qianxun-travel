const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=s.indexOf('/* ------------------------------ 主流程 ------------------------------ */');
const b=s.indexOf('module.exports =');
const main=`/* ------------------------------ 主流程 ------------------------------ */
if (require.main === module) {
  const entries = Object.entries(ICONS).map(([name, frags]) => {
    const shapes = shapesOf(frags);
    const polys = simplifyAll(shapes);
    return { name, code: CODES[name], polys, data: makeGlyph(polys) };
  });
  const font = buildFont(entries);
  fs.writeFileSync(path.join(OUT_FONT, 'qianxun-iconfont.ttf'), font);
  const classes = entries.slice().sort((a, b) => a.code - b.code)
    .map((g) => \`.qx-icon-\${g.name}:before { content: "\\\\\${g.code.toString(16)}"; }\`).join('\\n');
  fs.writeFileSync(
    path.join(OUT_CSS, 'qianxun-iconfont.css'),
    [
      '@font-face {',
      '  font-family: "qx-iconfont";',
      '  src: url("../fonts/qianxun-iconfont.ttf") format("truetype");',
      '  font-weight: normal;',
      '  font-style: normal;',
      '  font-display: block;',
      '}',
      '.qx-icon, .qx-icon:before, [class*="qx-icon-"] { font-family: "qx-iconfont"; font-style: normal; font-weight: normal; -webkit-font-smoothing: antialiased; font-variant: normal; }',
      '.qx-icon { display: inline-block; line-height: 1; }',
      classes,
      ''
    ].join('\\n')
  );
  console.log(entries.map((e) => \`\${e.name}(\${e.polys.length})\`).join(' '));
  console.log('font bytes:', font.length);
}

/** 多边形抽稀：映射到 em 坐标并去掉近共线点，保证 TrueType 点数为正 */
function simplifyAll(shapes) {
  const out = [];
  const toEmPt = (x, y) => [Math.round((x / GRID) * EM + PAD), Math.round(EM + PAD - (y / GRID) * EM)];
  shapes.forEach((shape) => {
    shape.polys.forEach((poly) => {
      const pts = poly.map(([x, y]) => toEmPt(x, y));
      const kept = [];
      for (let i = 0; i < pts.length; i += 1) {
        const prev = kept[kept.length - 1] || pts[pts.length - 1];
        const cur = pts[i];
        const next = pts[(i + 1) % pts.length];
        if (cur[0] === prev[0] && cur[1] === prev[1]) continue;
        const cross = (cur[0] - prev[0]) * (next[1] - prev[1]) - (cur[1] - prev[1]) * (next[0] - prev[0]);
        if (Math.abs(cross) <= 0.5 && kept.length > 1) continue;
        kept.push(cur);
      }
      if (kept.length >= 3) out.push(kept);
    });
  });
  return out;
}

`;
s=s.slice(0,a)+main+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js', s);
console.log('main rewritten');
