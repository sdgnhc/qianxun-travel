/**
 * 千寻旅记 · 图标轮廓与字体实验脚本（保留开发过程记录，非构建必需）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：早期自写 TrueType 打包实验，最终字体由 tools/build_iconfont.py（fontTools）生成。
 *
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToPolylines, parseSVG } = require('./svgToPolys.js');

const ROOT = path.resolve(__dirname, '..');
const OUT_FONT = path.join(ROOT, 'public', 'fonts');
const OUT_CSS = path.join(ROOT, 'public', 'css');
fs.mkdirSync(OUT_FONT, { recursive: true });
fs.mkdirSync(OUT_CSS, { recursive: true });

/* 从 buildIcons.js 取到图标定义（24×24 网格的 SVG 片段） */
const src = fs.readFileSync(path.join(__dirname, 'buildIcons.js'), 'utf8');
const iconBlock = src.slice(src.indexOf('const ICONS = {'), src.indexOf('const svg = (inner'));
// eslint-disable-next-line no-new-func
const ICONS = new Function(`${iconBlock}; return ICONS;`)();

const STROKE = 1.9;      // 描边宽度（24 网格）
const GRID = 24;         // 设计网格
const SUP = 16;          // 每个网格单位的采样数
const S = GRID * SUP;    // 光栅尺寸
const EM = 600;          // 字体 em
const PAD = 36;

const CODES = {};
Object.keys(ICONS).forEach((k, i) => {
  CODES[k] = 0xe001 + i;
});

/* ------------------------------ 描边 → 填充形状 ------------------------------ */
function capsule(pts, w) {
  const r = w / 2;
  const left = [];
  const right = [];
  const caps = [];
  for (let i = 0; i < pts.length; i += 1) {
    const prev = pts[i - 1] || pts[i];
    const next = pts[i + 1] || pts[i];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    let tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const nx = -ty;
    const ny = tx;
    left.push([pts[i][0] + nx * r, pts[i][1] + ny * r]);
    right.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
    const cap = [];
    for (let k = 0; k <= 16; k += 1) {
      const a = (Math.PI * 2 * k) / 16;
      cap.push([pts[i][0] + r * Math.cos(a), pts[i][1] + r * Math.sin(a)]);
    }
    caps.push(cap);
  }
  const out = [];
  caps.forEach((c) => c.forEach((p) => out.push(p)));
  left.forEach((p) => out.push(p));
  right.reverse().forEach((p) => out.push(p));
  return out;
}

/** 把一条中心线折线加宽成带状多边形；closed=true 时首尾相连（用于圆、圆角矩形等闭合中心线） */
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

/* ------------------------------ 光栅化 + 轮廓提取 ------------------------------ */
function rowSpans(shapes) {
  const spans = Array.from({ length: S }, () => []);
  shapes.forEach((shape) => {
    let minY = Infinity;
    let maxY = -Infinity;
    shape.forEach((p) => {
      minY = Math.min(minY, p[1]);
      maxY = Math.max(maxY, p[1]);
    });
    const r0 = Math.max(0, Math.floor(minY * SUP));
    const r1 = Math.min(S - 1, Math.ceil(maxY * SUP));
    for (let r = r0; r <= r1; r += 1) {
      const Y = (r + 0.5) / SUP;
      const xs = [];
      for (let i = 0; i < shape.length; i += 1) {
        const a = shape[i];
        const b = shape[(i + 1) % shape.length];
        if ((a[1] <= Y && b[1] > Y) || (b[1] <= Y && a[1] > Y)) {
          xs.push(a[0] + ((Y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = xs[k];
        const c1 = xs[k + 1];
        if (c1 > c0) spans[r].push([c0, c1]);
      }
    }
  });
  // 合并重叠区间（多个形状叠加时保证每行是若干互不相交的区间）
  return spans.map((row) => {
    if (!row.length) return [];
    row.sort((a, b) => a[0] - b[0]);
    const merged = [row[0].slice()];
    for (let i = 1; i < row.length; i += 1) {
      const last = merged[merged.length - 1];
      if (row[i][0] <= last[1] + 1e-6) last[1] = Math.max(last[1], row[i][1]);
      else merged.push(row[i].slice());
    }
    return merged;
  });
}

/**
 * 轮廓提取（左右边界配对）：
 * 左边界自上而下串成外轮廓；右边界自下而上串成孔洞；
 * 二者在“同一行区间”处相遇，形成外轮廓 + 逆序孔洞的闭合多边形。
 */
function extractContours(spans) {
  const loops = [];
  const open = [];
  // 1. 左边界向下
  for (let y = 0; y < S; y += 1) {
    spans[y].forEach((seg) => {
      const x = seg[0];
      let best = -1;
      let bd = 24; // 容差：最多允许 1.5 个设计单位的跳变（斜线台阶）
      open.forEach((o, i) => {
        if (o.done) return;
        const d = Math.abs(o.lastX - x);
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) {
        open[best].pts.push([x, y]);
        open[best].lastX = x;
        open[best].lastY = y;
        open[best].rows.set(y, seg);
      } else {
        const o = { pts: [[x, y]], lastX: x, lastY: y, rows: new Map([[y, seg]]) };
        open.push(o);
      }
    });
  }
  // 2. 右边界向上
  const rights = [];
  for (let y = S - 1; y >= 0; y -= 1) {
    const row = spans[y];
    for (let i = row.length - 1; i >= 0; i -= 1) {
      const x = row[i][1];
      let best = -1;
      let bd = 24;
      rights.forEach((o, k) => {
        const d = Math.abs(o.lastX - x);
        if (d < bd) { bd = d; best = k; }
      });
      if (best >= 0) {
        rights[best].pts.push([x, y]);
        rights[best].lastX = x;
        rights[best].lastY = y;
      } else {
        rights.push({ pts: [[x, y]], lastX: x, lastY: y, closed: false });
      }
    }
  }
  // 3. 配对：右边界的最上行与左轮廓在该行的区间对应
  rights.forEach((r) => {
    const topY = r.pts[r.pts.length - 1][1];
    const topX = r.pts[r.pts.length - 1][0];
    const owner = open.find((o) => {
      const seg = o.rows.get(topY);
      return seg && Math.abs(seg[1] - topX) < 24;
    });
    if (!owner) return;
    owner.pts = owner.pts.concat(r.pts.slice().reverse());
    owner.done = true;
  });
  open.forEach((o) => {
    if (o.done && o.pts.length >= 4) loops.push(o.pts);
  });
  return loops;
}

/** 轮廓抽稀并映射到 em 坐标（y 轴向上） */
function toEm(loop) {
  const pts = [];
  loop.forEach(([x, y], i) => {
    if (i % 2 !== 0 && i !== loop.length - 1) return;
    const X = (x / S) * EM + PAD;
    const Y = EM + PAD - (y / S) * EM;
    const last = pts[pts.length - 1];
    if (last && Math.abs(last[0] - X) < 1.2 && Math.abs(last[1] - Y) < 1.2) return;
    pts.push([X, Y]);
  });
  const out = [];
  for (let i = 0; i < pts.length; i += 1) {
    const a = out[out.length - 1] || pts[pts.length - 1];
    const b = pts[i];
    const c = pts[(i + 1) % pts.length];
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(cross) < 1.5) continue;
    out.push(b);
  }
  return out.map(([x, y]) => [Math.round(x), Math.round(y)]);
}

/* ------------------------------ TrueType 写出 ------------------------------ */
const pad4 = (b) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b);
function checksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i += 4) sum = (sum + buf.readUInt32BE(i)) >>> 0;
  return sum;
}
function utf16be(str) {
  const b = Buffer.from(str, 'utf16le');
  for (let i = 0; i < b.length; i += 2) { const t = b[i]; b[i] = b[i + 1]; b[i + 1] = t; }
  return b;
}

function makeGlyph(polys) {
  const pts = polys.flat();
  if (!pts.length) return Buffer.alloc(0);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const head = Buffer.alloc(10);
  head.writeInt16BE(polys.length, 0);
  head.writeInt16BE(Math.min(...xs), 2);
  head.writeInt16BE(Math.min(...ys), 4);
  head.writeInt16BE(Math.max(...xs), 6);
  head.writeInt16BE(Math.max(...ys), 8);
  const ends = Buffer.alloc(polys.length * 2);
  let k = -1;
  polys.forEach((p, i) => { k += p.length; ends.writeUInt16BE(k, i * 2); });
  const flags = Buffer.alloc(pts.length, 0x01);
  const xb = Buffer.alloc(pts.length * 2);
  const yb = Buffer.alloc(pts.length * 2);
  pts.forEach(([x, y], i) => { xb.writeInt16BE(x, i * 2); yb.writeInt16BE(y, i * 2); });
  return Buffer.concat([head, ends, Buffer.alloc(2), flags, xb, yb]);
}

﻿function makeCmap(codes) {
  /* format 4：按码位升序排列，idDelta 为 0，idRangeOffset 指向字形号数组（与浏览器验证通过的写法一致） */
  const sorted = codes.slice().sort((a, b) => a - b);
  return buildFormat4(sorted);
}

function buildFormat4(codes) {
  const n = codes.length + 1;
  const sc2 = n * 2;
  const hdr = 20;
  const subLen = 14 + sc2 * 4 + 2;
  const cmap = Buffer.alloc(hdr + subLen);
  const ends = codes.concat([0xffff]);
  const starts = codes.concat([0xffff]);
  const deltas = codes.map(() => 0).concat([1]);
  const ranges = codes.map(() => 0).concat([0]);
  cmap.writeUInt16BE(0, 0);
  cmap.writeUInt16BE(2, 2);
  cmap.writeUInt16BE(0, 4);
  cmap.writeUInt16BE(3, 6);
  cmap.writeUInt32BE(hdr, 8);
  cmap.writeUInt16BE(3, 12);
  cmap.writeUInt16BE(1, 14);
  cmap.writeUInt32BE(hdr, 16);
  cmap.writeUInt16BE(4, hdr);
  cmap.writeUInt16BE(subLen, hdr + 2);
  cmap.writeUInt16BE(0, hdr + 4);
  cmap.writeUInt16BE(sc2, hdr + 6);
  cmap.writeUInt16BE(6, hdr + 8);
  cmap.writeUInt16BE(10, hdr + 10);
  cmap.writeUInt16BE(0, hdr + 12);
  const endBase = hdr + 14;
  const startBase = endBase + sc2 + 2;
  const deltaBase = startBase + sc2;
  const rangeBase = deltaBase + sc2;
  ends.forEach((v, i) => cmap.writeUInt16BE(v, endBase + i * 2));
  starts.forEach((v, i) => cmap.writeUInt16BE(v, startBase + i * 2));
  deltas.forEach((v, i) => cmap.writeUInt16BE(v, deltaBase + i * 2));
  ranges.forEach((v, i) => cmap.writeUInt16BE(v, rangeBase + i * 2));
  return cmap;
}

function makeName() {
  const names = [[0, 'Copyright 2026 Qianxun Travel Project. Hand-drawn icon glyphs.'], [1, 'QianxunTravel'], [2, 'Regular'], [3, 'QianxunTravel-Regular'], [4, 'QianxunTravel Regular'], [5, 'Version 1.0'], [6, 'QianxunTravel-Regular']];
  const bufs = names.map(([, t]) => utf16be(t));
  let off = 0;
  const recs = names.map(([id], i) => { const r = { id, len: bufs[i].length, off }; off += r.len; return r; });
  const head = Buffer.alloc(6 + recs.length * 12);
  head.writeUInt16BE(0, 0); head.writeUInt16BE(recs.length, 2); head.writeUInt16BE(6 + recs.length * 12, 4);
  recs.forEach((r, i) => {
    head.writeUInt16BE(3, 6 + i * 12); head.writeUInt16BE(1, 8 + i * 12); head.writeUInt16BE(0x409, 10 + i * 12);
    head.writeUInt16BE(r.id, 12 + i * 12); head.writeUInt16BE(r.len, 14 + i * 12); head.writeUInt16BE(r.off, 16 + i * 12);
  });
  return Buffer.concat([head, ...bufs]);
}

﻿function buildFont(entries) {
  const sorted = entries.slice().sort((a, b) => a.code - b.code);
  const numGlyphs = sorted.length + 1;
  const tables = {};
  tables.cmap = makeCmap(sorted.map((g) => g.code));
  const parts = [Buffer.alloc(0)];
  sorted.forEach((g) => parts.push(g.data));
  parts.push(Buffer.alloc((4 - (Buffer.concat(parts).length % 4)) % 4));
  const loca = Buffer.alloc((parts.length + 1) * 4);
  let loc = 0;
  parts.forEach((p, i) => {
    loca.writeUInt32BE(loc, i * 4);
    loc += p.length;
  });
  loca.writeUInt32BE(loc, parts.length * 4);
  tables.glyf = Buffer.concat(parts);
  tables.loca = loca;

  const maxp = Buffer.alloc(32);
  maxp.writeUInt32BE(0x00010000, 0);
  maxp.writeUInt16BE(numGlyphs, 4);
  maxp.writeUInt16BE(0x0030, 6);
  maxp.writeUInt16BE(4, 8);
  maxp.writeUInt16BE(4, 10);
  maxp.writeUInt16BE(4, 12);
  maxp.writeUInt16BE(4, 14);
  tables.maxp = maxp;

  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0x5f0f3cf5, 12);
  head.writeUInt16BE(0x000b, 16);
  head.writeUInt16BE(1000, 18);
  head.writeUInt16BE(8, 46);
  head.writeInt16BE(2, 48);
  head.writeInt16BE(1, 50);
  tables.head = head;

  const hhea = Buffer.alloc(36);
  hhea.writeUInt32BE(0x00010000, 0);
  hhea.writeInt16BE(640, 4);
  hhea.writeInt16BE(-100, 6);
  hhea.writeUInt16BE(640, 10);
  hhea.writeInt16BE(140, 12);
  hhea.writeInt16BE(200, 18);
  hhea.writeInt16BE(1, 20);
  hhea.writeUInt16BE(numGlyphs, 34);
  tables.hhea = hhea;

  const hmtx = Buffer.alloc(numGlyphs * 4);
  for (let i = 0; i < numGlyphs; i += 1) hmtx.writeUInt16BE(640, i * 4);
  tables.hmtx = hmtx;
  tables.name = makeName();
  const post = Buffer.alloc(32);
  post.writeUInt32BE(0x00030000, 0);
  tables.post = post;

  const order = ['cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'post'];
  const numTables = order.length;
  const header = Buffer.alloc(12);
  header.writeUInt32BE(0x00010000, 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(128, 6);
  header.writeUInt16BE(3, 8);
  header.writeUInt16BE(16, 10);
  let cursor = 12 + numTables * 16;
  const dirs = [];
  const data = [];
  for (const tag of order) {
    const body = pad4(tables[tag]);
    const d = Buffer.alloc(16);
    d.write(tag, 0, 'latin1');
    d.writeUInt32BE(checksum(body), 4);
    d.writeUInt32BE(cursor, 8);
    d.writeUInt32BE(tables[tag].length, 12);
    dirs.push(d);
    data.push(body);
    cursor += body.length;
  }
  const font = Buffer.concat([header, ...dirs, ...data]);
  const headPos = 12 + numTables * 16 + pad4(tables.cmap).length + pad4(tables.glyf).length;
  const aligned = Buffer.concat([font, Buffer.alloc((4 - (font.length % 4)) % 4)]);
  font.writeUInt32BE((0xb1b0afba - checksum(aligned)) >>> 0, headPos + 8);
  return font;
}

/* ------------------------------ 主流程 ------------------------------ */
if (require.main === module) {
  const entries = Object.entries(ICONS).map(([name, frags]) => {
    const shapes = shapesOf(frags);
    const polys = simplifyAll(shapes);
    return { name, code: CODES[name], polys, data: makeGlyph(polys) };
  });
  const font = buildFont(entries);
  fs.writeFileSync(path.join(OUT_FONT, 'qianxun-iconfont.ttf'), font);
  const classes = entries.slice().sort((a, b) => a.code - b.code)
    .map((g) => `.qx-icon-${g.name}:before { content: "\\${g.code.toString(16)}"; }`).join('\n');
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
    ].join('\n')
  );
  console.log(entries.map((e) => `${e.name}(${e.polys.length})`).join(' '));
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

module.exports = { ICONS, CODES, shapesOf, rowSpans, extractContours, buildFont, toEm, makeGlyph, S, EM, PAD };
