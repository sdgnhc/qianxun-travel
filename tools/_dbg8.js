/**
 * 千寻旅记 · iconfont 图标字体生成器（全程离线，不引入任何 CDN 资源）
 * 姓名：______  学号：______  时间：2026-12-01
 *
 * 原理：
 * 1. 每个图标由若干多边形描述（640×640 设计栅格，y 轴向下）；
 * 2. 用“扫描线 + 非零环绕规则”光栅化为 1920×1920 二值栅格（每设计像素 3×3 采样，抗锯齿更好）；
 * 3. 按行扫描得到填充段的左右边界点，再把相邻行的边界点连成轮廓（外轮廓顺时针、孔洞逆时针），
 *    这样自相交多边形（例如星形）也能正确拆成多个孔洞；
 * 4. 轮廓映射到 600 em 的字体内，写出 TrueType（cmap / glyf / loca / head / hhea / hmtx / maxp / name / post）。
 *
 * 运行：node tools/buildIconfont.js → 输出 public/fonts/qianxun-iconfont.ttf 与 public/css/qianxun-iconfont.css
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const OUT_FONT = path.resolve(__dirname, '..', 'public', 'fonts');
const OUT_CSS = path.resolve(__dirname, '..', 'public', 'css');
fs.mkdirSync(OUT_FONT, { recursive: true });
fs.mkdirSync(OUT_CSS, { recursive: true });

/* ------------------------------ 几何工具 ------------------------------ */
const PI = Math.PI;
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function roundRect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  const pts = [];
  const arc = (cx, cy, a0) => {
    for (let i = 0; i <= 6; i += 1) {
      const a = a0 + (PI / 2) * (i / 6);
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  arc(x + w - r, y + r, -PI / 2);
  arc(x + w - r, y + h - r, 0);
  arc(x + r, y + h - r, PI / 2);
  arc(x + r, y + r, PI);
  return pts;
}
function circle(cx, cy, r, n = 32) {
  const pts = [];
  for (let i = 0; i < n; i += 1) pts.push([cx + r * Math.cos((2 * PI * i) / n), cy + r * Math.sin((2 * PI * i) / n)]);
  return pts;
}
const poly = (s) => s.trim().split(/\s+/).map((p) => p.split(',').map(Number));
function star(cx, cy, R, r, n = 4) {
  const pts = [];
  for (let i = 0; i < n * 2; i += 1) {
    const a = -PI / 2 + (PI * i) / n;
    const rr = i % 2 === 0 ? R : r;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return pts;
}
/** 把折线加宽成带状多边形（描边效果），两端加圆形端点保证圆角 */
function band(pts, w) {
  const left = [];
  const right = [];
  const nrm = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const l = Math.hypot(dx, dy) || 1;
    nrm.push([-dy / l, dx / l]);
  }
  const caps = [];
  for (let i = 0; i < pts.length; i += 1) {
    const n1 = nrm[i - 1] || nrm[i];
    const n2 = nrm[i] || nrm[i - 1];
    let nx = n1[0] + n2[0];
    let ny = n1[1] + n2[1];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const k = w / 2 / Math.max(0.4, nx * n1[0] + ny * n1[1]);
    left.push([pts[i][0] + nx * k, pts[i][1] + ny * k]);
    right.push([pts[i][0] - nx * k, pts[i][1] - ny * k]);
    caps.push(circle(pts[i][0], pts[i][1], w / 2, 14));
  }
  const out = [];
  for (let i = 0; i < pts.length; i += 1) caps[i].forEach((q) => out.push(q));
  left.forEach((q) => out.push(q));
  right.slice().reverse().forEach((q) => out.push(q));
  return out;
}

/* ------------------------------ 图标定义（640×640） ------------------------------ */
const ICONS = {
  home: { fill: [poly('320,60 600,300 520,300 520,560 380,560 380,400 260,400 260,560 120,560 120,300 40,300')] },
  search: { fill: [band(circle(270, 270, 172, 56).concat([[270, 98]]), 52), band([[400, 400], [548, 548]], 60)] },
  map: { fill: [poly('60,160 220,100 420,170 580,110 580,500 420,560 220,490 60,550'), band([[220, 100], [228, 492]], 18), band([[420, 170], [428, 562]], 18)] },
  calendar: { fill: [poly('60,120 580,120 580,580 60,580'), band([[60, 200], [580, 200]], 24), box(60, 50, 90, 110), box(270, 50, 90, 110), box(470, 50, 90, 110), box(110, 260, 100, 74), box(270, 260, 100, 74), box(430, 260, 100, 74), box(110, 390, 100, 74), box(270, 390, 100, 74), box(430, 390, 100, 74)] },
  ai: { fill: [star(300, 340, 270, 105, 4), star(548, 96, 84, 32, 4)] },
  user: { fill: [circle(320, 195, 128, 40), poly('70,600 130,420 510,420 570,600')] },
  like: { fill: [poly('90,290 250,290 360,170 360,290 600,290 530,600 150,600 130,420')] },
  eye: { fill: [circle(320, 300, 80, 32), poly('20,300 170,150 470,150 620,300'), poly('20,300 170,450 470,450 620,300')] },
  comment: { fill: [roundRect(60, 100, 520, 350, 60), poly('140,400 140,600 310,440')] },
  heart: { fill: [poly('320,585 50,340 50,210 125,115 240,95 320,185 400,95 515,115 590,210 590,340')] },
  clock: { fill: [band(circle(320, 320, 250, 64).concat([[320, 70]]), 48), band([[312, 175], [312, 330], [450, 380]], 46)] },
  pin: { fill: [band(circle(320, 215, 168, 56).concat([[320, 590]]), 70)] },
  wallet: { fill: [roundRect(40, 150, 560, 400, 60), box(420, 285, 180, 130)] },
  trail: { fill: [box(150, 90, 60, 270), box(430, 90, 60, 270), box(150, 330, 340, 60), box(150, 490, 340, 60), box(60, 600, 140, 36), box(440, 600, 140, 36)] },
  mountain: { fill: [poly('20,580 240,210 360,390 450,260 620,580')] },
  sun: { fill: [circle(320, 245, 150, 44), box(20, 460, 600, 64), box(110, 570, 420, 46)] },
  landmark: { fill: [poly('320,20 600,180 40,180'), box(80, 215, 84, 310), box(218, 215, 84, 310), box(356, 215, 84, 310), box(494, 215, 84, 310), box(30, 545, 580, 78)] },
  food: { fill: [poly('50,300 590,300 525,600 115,600'), band([[250, 50], [250, 270]], 36), band([[362, 30], [362, 270]], 36)] },
  play: { fill: [poly('150,50 570,320 150,590')] },
  logout: { fill: [poly('320,40 560,165 560,475 320,600 80,475 80,165'), band([[200, 300], [445, 300]], 64)] },
  edit: { fill: [poly('100,555 145,375 415,105 535,225 265,495'), box(60, 570, 300, 50)] },
  trash: { fill: [poly('140,160 500,160 470,595 170,595'), box(60, 85, 520, 70), box(235, 25, 170, 62)] },
  plus: { fill: [box(270, 90, 100, 460), box(90, 270, 460, 100)] },
  dashboard: { fill: [box(70, 70, 210, 210), box(360, 70, 210, 210), box(70, 360, 210, 210), box(360, 360, 210, 210)] },
  arrow: { fill: [band([[70, 320], [540, 320]], 60), band([[300, 90], [540, 320], [300, 550]], 60)] },
  send: { fill: [poly('40,90 620,320 40,550 165,320')] },
  refresh: { fill: [band(circle(320, 320, 205, 48).concat([[320, 115]]), 60)] },
  setting: { fill: [band(circle(320, 320, 140, 48).concat([[320, 180]]), 74)] }
};

const CODES = {};
Object.keys(ICONS).forEach((k, i) => { CODES[k] = 0xE001 + i; });

/* ------------------------------ 光栅化 ------------------------------ */
const N = 640;
const C = 3; // 每个设计像素 3×3 采样
const S = N * C;

function raster(icon) {
  const grid = new Uint8Array(S * S);
  for (const shape of [...icon.fill, ...(icon.hole || [])]) {
    let minY = Infinity;
    let maxY = -Infinity;
    shape.forEach((p) => { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    const r0 = Math.max(0, Math.floor(minY * C));
    const r1 = Math.min(S, Math.ceil(maxY * C));
    const xs = [];
    for (let r = r0; r < r1; r += 1) {
      const Y = (r + 0.5) / C;
      xs.length = 0;
      for (let i = 0; i < shape.length; i += 1) {
        const a = shape[i];
        const b = shape[(i + 1) % shape.length];
        if ((a[1] <= Y && b[1] > Y) || (b[1] <= Y && a[1] > Y)) {
          xs.push(a[0] + ((Y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = Math.max(0, Math.ceil(xs[k] * C - 0.5));
        const c1 = Math.min(S - 1, Math.floor(xs[k + 1] * C - 0.5));
        if (c1 >= c0) grid.fill(1, r * S + c0, r * S + c1 + 1);
      }
    }
  }
  return grid;
}

/**
 * 左右边界追踪（配对法）：
 * 1. 自顶向下逐行扫描填充段，左边界与已有轮廓的同一行直接相连，否则新开轮廓；
 * 2. 自底向上逐行扫描，右边界与已有轮廓相连，否则沿最右下行边界把该轮廓闭合；
 * 3. 未能闭合的右边界（每个封闭区域的最后一段）与尚未闭合的左边界配对，组成新轮廓。
 */
/**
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
/** 去除共线点，减小字形体积 */
function simplify(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i += 1) {
    const a = out[out.length - 1];
    const b = pts[i];
    const c = pts[(i + 1) % pts.length];
    if (a && b[0] === a[0] && b[1] === a[1]) continue;
    if (a && ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) === 0) continue;
    out.push(b);
  }
  return out;
}

/* ------------------------------ 字体二进制 ------------------------------ */
function pad4(buf) {
  const rem = buf.length % 4;
  return rem ? Buffer.concat([buf, Buffer.alloc(4 - rem)]) : buf;
}
function tableChecksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i += 4) sum = (sum + buf.readUInt32BE(i)) >>> 0;
  return sum;
}

function glyphFromPolygons(polys) {
  const pts = polys.flat();
  if (!pts.length) return Buffer.alloc(0);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const head = Buffer.alloc(10);
  head.writeInt16BE(polys.length, 0);
  head.writeInt16BE(Math.min(...xs), 2); head.writeInt16BE(Math.min(...ys), 4);
  head.writeInt16BE(Math.max(...xs), 6); head.writeInt16BE(Math.max(...ys), 8);
  const ends = Buffer.alloc(polys.length * 2);
  let k = -1;
  polys.forEach((c, i) => { k += c.length; ends.writeUInt16BE(k, i * 2); });
  const flags = Buffer.alloc(pts.length, 0x01);
  const xb = Buffer.alloc(pts.length * 2);
  const yb = Buffer.alloc(pts.length * 2);
  pts.forEach(([x, y], i) => { xb.writeUInt16BE(x, i * 2); yb.writeUInt16BE(y, i * 2); });
  return Buffer.concat([head, ends, Buffer.alloc(2), flags, xb, yb]);
}

function buildTTF(glyphs) {
  const tables = {};
  const n = glyphs.length + 1;
  const sorted = glyphs.slice().sort((a, b) => a.code - b.code);
  const segCount = sorted.length + 1;
  const cmap = Buffer.alloc(34 + 4 + 8 * segCount);
  cmap.writeUInt16BE(0, 0); cmap.writeUInt16BE(2, 2); cmap.writeUInt16BE(0, 4); cmap.writeUInt16BE(3, 6); cmap.writeUInt32BE(12, 8);
  cmap.writeUInt16BE(3, 12); cmap.writeUInt16BE(1, 14); cmap.writeUInt32BE(28, 16);
  const p = 20;
  const sc2 = segCount * 2;
  cmap.writeUInt16BE(4, p); cmap.writeUInt16BE(16 + 8 * segCount, p + 2); cmap.writeUInt16BE(0, p + 4);
  cmap.writeUInt16BE(sc2, p + 6); cmap.writeUInt16BE(sc2 * 2, p + 8); cmap.writeUInt16BE(sc2 * 3, p + 10); cmap.writeUInt16BE(sc2 * 3, p + 12);
  const gid = new Map(sorted.map((g, i) => [g.code, i + 1]));
  const ends = sorted.map((g) => g.code).concat([0xFFFF]);
  const starts = ends.slice();
  const base = p + 14;
  ends.forEach((v, i) => cmap.writeUInt16BE(v, base + i * 2));
  cmap.writeUInt16BE(0, base + sc2);
  starts.forEach((s, i) => {
    cmap.writeUInt16BE(s, base + sc2 + 2 + i * 2);
    const delta = s === 0xFFFF ? 1 : (gid.get(s) - s + 0x10000) & 0xFFFF;
    cmap.writeUInt16BE(delta, base + sc2 * 2 + 2 + i * 2);
    cmap.writeUInt16BE(0, base + sc2 * 3 + 2 + i * 2);
  });
  tables.cmap = cmap;

  const parts = [Buffer.alloc(0)];
  sorted.forEach((g) => parts.push(g.data));
  const loca = Buffer.alloc((parts.length + 1) * 4);
  let off = 0;
  parts.forEach((b, i) => { loca.writeUInt32BE(off, i * 4); off += b.length; });
  loca.writeUInt32BE(off, parts.length * 4);
  tables.glyf = Buffer.concat(parts);
  tables.loca = loca;

  const maxp = Buffer.alloc(32);
  maxp.writeUInt32BE(0x00010000, 0); maxp.writeUInt16BE(n, 4);
  [0x30, 4, 4, 4, 4, 0, 0, 0, 0, 0, 0].forEach((v, i) => maxp.writeUInt16BE(v, 6 + i * 2));
  tables.maxp = maxp;

  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0); head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0x5F0F3CF5, 12); head.writeUInt16BE(0x000B, 16); head.writeUInt16BE(1000, 18);
  head.writeUInt16BE(0, 44); head.writeUInt16BE(8, 46); head.writeInt16BE(2, 48); head.writeInt16BE(1, 50);
  tables.head = head;

  const hhea = Buffer.alloc(36);
  hhea.writeUInt32BE(0x00010000, 0); hhea.writeInt16BE(680, 4); hhea.writeInt16BE(-100, 6);
  hhea.writeUInt16BE(680, 10); hhea.writeInt16BE(140, 12); hhea.writeInt16BE(200, 18);
  hhea.writeInt16BE(1, 20); hhea.writeUInt16BE(n, 34);
  tables.hhea = hhea;

  const hmtx = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i += 1) hmtx.writeUInt16BE(680, i * 4);
  tables.hmtx = hmtx;

  const names = [[1, 'QianxunTravel'], [2, 'Regular'], [3, '1.0'], [4, 'QianxunTravel Regular'], [5, 'Version 1.0'], [6, 'QianxunTravel-Regular'], [0, 'Copyright 2026 Qianxun Travel Project. Self-made icon glyphs.']];
  const strBufs = names.map(([, s]) => {
    const b = Buffer.from(s, 'utf16le');
    for (let i = 0; i < b.length; i += 2) { const t = b[i]; b[i] = b[i + 1]; b[i + 1] = t; }
    return b;
  });
  let strOff = 0;
  const recs = names.map(([id], i) => { const r = { id, len: strBufs[i].length, off: strOff }; strOff += r.len; return r; });
  const nameHead = Buffer.alloc(6 + recs.length * 12);
  nameHead.writeUInt16BE(0, 0); nameHead.writeUInt16BE(recs.length, 2); nameHead.writeUInt16BE(6 + recs.length * 12, 4);
  recs.forEach((r, i) => {
    nameHead.writeUInt16BE(3, 6 + i * 12); nameHead.writeUInt16BE(1, 8 + i * 12); nameHead.writeUInt16BE(0x409, 10 + i * 12);
    nameHead.writeUInt16BE(r.id, 12 + i * 12); nameHead.writeUInt16BE(r.len, 14 + i * 12); nameHead.writeUInt16BE(r.off, 16 + i * 12);
  });
  tables.name = Buffer.concat([nameHead, ...strBufs]);

  const post = Buffer.alloc(32);
  post.writeUInt32BE(0x00030000, 0);
  tables.post = post;

  const tags = Object.keys(tables).sort();
  const numTables = tags.length;
  const header = Buffer.alloc(12);
  header.writeUInt32BE(0x00010000, 0); header.writeUInt16BE(numTables, 4);
  const pow = 2 ** Math.floor(Math.log2(numTables));
  header.writeUInt16BE(pow * 16, 6); header.writeUInt16BE(Math.log2(pow), 8); header.writeUInt16BE(numTables * 16 - pow * 16, 10);
  const padded = tags.map((t) => pad4(tables[t]));
  let cursor = 12 + numTables * 16;
  const dirs = tags.map((t, i) => {
    const d = Buffer.alloc(16);
    d.write(t, 0, 'latin1');
    d.writeUInt32BE(tableChecksum(padded[i]), 4);
    d.writeUInt32BE(cursor, 8);
    d.writeUInt32BE(tables[t].length, 12);
    cursor += padded[i].length;
    return d;
  });
  const font = Buffer.concat([header, ...dirs, ...padded]);
  const headIndex = tags.indexOf('head');
  const headPos = 12 + numTables * 16 + padded.slice(0, headIndex).reduce((s, b) => s + b.length, 0);
  font.writeUInt32BE(0, headPos + 8);
  font.writeUInt32BE((0xB1B0AFBA - tableChecksum(font)) >>> 0, headPos + 8);
  return font;
}

/* ------------------------------ 主流程 ------------------------------ */
if (require.main === module) {
  const glyphs = [];
  Object.entries(ICONS).forEach(([name, icon]) => {
    const grid = raster(icon);
    const polys = buildPolygons(grid);
    glyphs.push({ name, code: CODES[name], polygons: polys, data: glyphFromPolygons(polys) });
    process.stdout.write(name + '(' + polys.length + ' polys) ');
  });
  const font = buildTTF(glyphs);
  fs.writeFileSync(path.join(OUT_FONT, 'qianxun-iconfont.ttf'), font);
  const classes = glyphs.map((g) => `.qx-icon-${g.name}:before { content: "\\${g.code.toString(16)}"; }`).join('\n');
  fs.writeFileSync(path.join(OUT_CSS, 'qianxun-iconfont.css'),
    '@font-face {\n  font-family: "qx-iconfont";\n  src: url("../fonts/qianxun-iconfont.ttf") format("truetype");\n  font-weight: normal;\n  font-style: normal;\n  font-display: block;\n}\n' +
    '.qx-icon, .qx-icon:before, [class*="qx-icon-"] { font-family: "qx-iconfont"; font-style: normal; font-weight: normal; -webkit-font-smoothing: antialiased; font-variant: normal; }\n' +
    '.qx-icon { display: inline-block; line-height: 1; }\n' +
    classes + '\n');
  console.log('\nfont bytes:', font.length, ' glyphs:', glyphs.length);
}

module.exports = { ICONS, CODES, raster, buildPolygons, buildTTF, glyphFromPolygons };
