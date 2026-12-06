const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=s.indexOf('/** 把一条中心线折线加宽成带状多边形（两端为半圆形帽） */');
const b=s.indexOf('/* ------------------------------ 光栅化 + 轮廓提取 ------------------------------ */');
const fn=`/** 把一条中心线折线加宽成带状多边形；closed=true 时首尾相连（用于圆、圆角矩形等闭合中心线） */
function strokeToPolygon(line, w, closed) {
  const r = w / 2;
  const pts = closed ? (line.slice(-1)[0] + '' === line[0] + '' ? line.slice(0, -1) : line.slice()) : line.slice();
  const n = pts.length;
  if (closed) {
    const outer = [];
    const inner = [];
    for (let i = 0; i < n; i += 1) {
      const prev = pts[(i - 1 + n) % n];
      const next = pts[(i + 1) % n];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      outer.push([pts[i][0] - ty * r, pts[i][1] + tx * r]);
      inner.push([pts[i][0] + ty * r, pts[i][1] - tx * r]);
    }
    return { polys: [outer, inner.reverse()] };
  }
  const left = [];
  const right = [];
  for (let i = 0; i < n; i += 1) {
    const prev = pts[i - 1] || pts[i];
    const next = pts[i + 1] || pts[i];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    left.push([pts[i][0] - ty * r, pts[i][1] + tx * r]);
    right.push([pts[i][0] + ty * r, pts[i][1] - tx * r]);
  }
  const cap = (c, a0) => {
    const out = [];
    for (let k = 0; k <= 10; k += 1) {
      const a = a0 + (Math.PI * k) / 10;
      out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
    }
    return out;
  };
  const aStart = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
  const aEnd = Math.atan2(pts[n - 1][1] - pts[n - 2][1], pts[n - 1][0] - pts[n - 2][0]);
  const poly = [];
  cap(pts[n - 1], aEnd - Math.PI / 2).forEach((p) => poly.push(p));
  right.reverse().forEach((p) => poly.push(p));
  cap(pts[0], aStart + Math.PI / 2).forEach((p) => poly.push(p));
  left.forEach((p) => poly.push(p));
  return { polys: [poly] };
}

/** 把 SVG 片段转换为“填充区域列表”（坐标 24 网格） */
function shapesOf(fragments) {
  const shapes = [];
  fragments.forEach((frag) => {
    const parsed = parseSVG([frag]);
    parsed.polys.forEach((p) => {
      shapes.push({ polys: [p], filled: true });
    });
    parsed.strokes.forEach((line) => {
      const isCircle = frag.startsWith('<circle');
      const isRoundRect = frag.startsWith('<rect') && /rx="[1-9]/.test(frag);
      if (isCircle || isRoundRect) shapes.push(strokeToPolygon(line, STROKE, true));
      else if (line.length >= 2) shapes.push(strokeToPolygon(line, STROKE, false));
    });
  });
  return shapes;
}

`;
s=s.slice(0,a)+fn+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js', s);
console.log('ok');
