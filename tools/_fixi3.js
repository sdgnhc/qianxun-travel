const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
// 替换 shapesOf：描边中心线直接折成带状多边形（每个折线单独成形状），不再整体光栅化+追轮廓
const a=s.indexOf('/** 把 SVG 片段转换为“填充区域列表”（坐标 24 网格） */');
const b=s.indexOf('/* ------------------------------ 光栅化 + 轮廓提取 ------------------------------ */');
const shapesFn=`/** 把一条中心线折线加宽成带状多边形（两端为半圆形帽） */
function strokeToPolygon(line, w) {
  const r = w / 2;
  const left = [];
  const right = [];
  for (let i = 0; i < line.length; i += 1) {
    const prev = line[i - 1] || line[i];
    const next = line[i + 1] || line[i];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    left.push([line[i][0] - ty * r, line[i][1] + tx * r]);
    right.push([line[i][0] + ty * r, line[i][1] - tx * r]);
  }
  const capPts = (c, a0) => {
    const out = [];
    for (let k = 0; k <= 10; k += 1) {
      const a = a0 + (Math.PI * k) / 10;
      out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
    }
    return out;
  };
  const end = line[line.length - 1];
  const start = line[0];
  const aEnd = Math.atan2(end[1] - line[line.length - 2][1], end[0] - line[line.length - 2][0]);
  const aStart = Math.atan2(start[1] - line[1][1], start[0] - line[1][0]);
  return [
    ...capPts(end, aEnd - Math.PI / 2),
    ...right.reverse(),
    ...capPts(start, aStart + Math.PI / 2),
    ...left
  ];
}

/** 把 SVG 片段转换为“填充区域列表”（坐标 24 网格）：闭合路径直接填充，开放路径按描边折成多边形 */
function shapesOf(fragments) {
  const shapes = [];
  fragments.forEach((frag) => {
    const parsed = parseSVG([frag]);
    parsed.polys.forEach((p) => {
      if (frag.includes('<rect') && /rx="[1-9]/.test(frag)) {
        // 圆角矩形：用稀疏折线折成描边
        shapes.push(strokeToPolygon(p.concat([p[0]]), STROKE));
      } else {
        shapes.push(p);
      }
    });
    parsed.strokes.forEach((line) => {
      if (line.length < 2) {
        // 孤立的圆（circle 只有一个点序列）：用一条首尾重合的微小折线表达
        const c = line[0];
        const ring = [];
        const r = Math.max(...line.map((p) => 0)) + 0;
        void r;
        for (let k = 0; k <= 32; k += 1) {
          const a = (Math.PI * 2 * k) / 32;
          ring.push([c[0] + 0.01 * Math.cos(a), c[1] + 0.01 * Math.sin(a)]);
        }
        shapes.push(strokeToPolygon(ring, STROKE));
        return;
      }
      shapes.push(strokeToPolygon(line, STROKE));
    });
  });
  return shapes;
}

`;
s=s.slice(0,a)+shapesFn+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js', s);
console.log('shapesOf replaced');
