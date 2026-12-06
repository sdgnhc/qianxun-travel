const fs=require('fs');
let s=fs.readFileSync('tools/buildIconfont.js','utf8');
const a=s.indexOf('function buildPolygons');
const b=s.indexOf('/** 去除共线点');
const repl=`/**
 * 由栅格轮廓得到多边形（左右边界配对法）：
 * 1. 自上而下扫描填充段，左边界与已有轮廓的同一行直接相连，否则新开左轮廓（记录每段属于哪个轮廓）；
 * 2. 自下而上扫描右边界，右边界与已有轮廓相连，否则沿该段再向上找最右侧边界闭合；
 * 3. 记录每段（行, 起始 x）与左右轮廓的对应关系，闭合时把右边界点逆序追加到左轮廓上。
 */
function buildPolygons(grid, em = 600, pad = 40) {
  const mapPt = (x, y) => [
    Math.round((x / S) * em + pad),
    Math.round(em + pad - (y / S) * em)
  ];
  const rows = [];
  for (let y = 0; y < S; y += 1) {
    const segs = [];
    let x = 0;
    while (x < S) {
      while (x < S && !grid[y * S + x]) x += 1;
      if (x >= S) break;
      const s = x;
      while (x < S && grid[y * S + x]) x += 1;
      segs.push([s, x - 1]);
    }
    rows.push(segs);
  }
  const contours = [];
  const segL = new Map();
  const segR = new Map();
  const k = (y, x) => y * S + x;
  const nearest = (list, x, tol) => {
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].closed) continue;
      const d = Math.abs(list[i].lastX - x);
      if (d <= tol && d < bd) { bd = d; best = i; }
    }
    return best;
  };
  for (let y = 0; y < S; y += 1) {
    for (const [s] of rows[y]) {
      const i = nearest(contours, s, 240);
      if (i >= 0) {
        const c = contours[i];
        c.pts.push([s, y]);
        c.lastX = s;
        c.lastY = y;
        segL.set(k(y, s), i);
      } else {
        contours.push({ side: 'L', pts: [[s, y]], lastX: s, lastY: y, closed: false });
        segL.set(k(y, s), contours.length - 1);
      }
    }
  }
  for (let y = S - 1; y >= 0; y -= 1) {
    for (let j = rows[y].length - 1; j >= 0; j -= 1) {
      const [s, e] = rows[y][j];
      const i = nearest(contours, e + 1, 240);
      if (i >= 0) {
        const c = contours[i];
        c.pts.push([e + 1, y]);
        c.lastX = e + 1;
        c.lastY = y;
        segR.set(k(y, s), i);
      } else {
        contours.push({ side: 'R', pts: [[e + 1, y]], lastX: e + 1, lastY: y, closed: false });
        segR.set(k(y, s), contours.length - 1);
      }
    }
  }
  const cands = contours
    .map((c, i) => ({ c, i }))
    .filter((o) => o.c.side === 'L' && !o.c.closed)
    .sort((a, b) => b.c.pts.length - a.c.pts.length);
  for (const { c: L } of cands) {
    if (L.closed) continue;
    let found = null;
    for (let y = L.lastY; y >= 0 && !found; y -= 1) {
      for (const [s] of rows[y]) {
        if (s > L.lastX) { found = segR.get(k(y, s)); break; }
      }
    }
    if (found === undefined) continue;
    const R = contours[found];
    if (!R || R.closed) continue;
    L.pts = L.pts.concat(R.pts.slice().reverse());
    L.closed = true;
    R.closed = true;
    R.merged = true;
  }
  return contours
    .filter((c) => c.closed && c.side === 'L' && c.pts.length >= 4)
    .map((c) => simplify(c.pts.map(([x, y]) => mapPt(x, y))))
    .filter((p) => p.length >= 3);
}
`;
s=s.slice(0,a)+repl+s.slice(b);
fs.writeFileSync('tools/buildIconfont.js',s);
