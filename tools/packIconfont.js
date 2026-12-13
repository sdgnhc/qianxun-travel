/**
 * 千寻旅记 · iconfont 字体打包（早期实验版本，已由 build_iconfont.py 取代）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：保留开发过程记录，运行版字体以 build_iconfont.py 的产物为准。
 *
 */
﻿/**
 * 千寻旅记 · iconfont 字体打包器
 * 姓名：林润臣  学号：24001010712  时间：2026-12-01
 *
 * 读取 tools/buildIconfont.js 生成的图标轮廓，写出 TrueType 字体（public/fonts/qianxun-iconfont.ttf）
 * 与对应的 CSS 类（public/css/qianxun-iconfont.css）。整个流程离线完成，不依赖任何第三方字体或 CDN。
 *
 * 运行：node tools/packIconfont.js
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ICONS, CODES, rasterize } = require('./buildIconfont.js');

const OUT_FONT = path.resolve(__dirname, '..', 'public', 'fonts');
const OUT_CSS = path.resolve(__dirname, '..', 'public', 'css');
fs.mkdirSync(OUT_FONT, { recursive: true });
fs.mkdirSync(OUT_CSS, { recursive: true });

/* ------------------------------ 字符串 / 校验和工具 ------------------------------ */
function pad4(buf) {
  const rem = buf.length % 4;
  return rem ? Buffer.concat([buf, Buffer.alloc(4 - rem)]) : buf;
}

function tableChecksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i += 4) sum = (sum + buf.readUInt32BE(i)) >>> 0;
  return sum;
}

/** 把 javascript 字符串转为 UTF-16BE */
function utf16be(str) {
  const b = Buffer.from(str, 'utf16le');
  for (let i = 0; i < b.length; i += 2) {
    const t = b[i];
    b[i] = b[i + 1];
    b[i + 1] = t;
  }
  return b;
}

/* ------------------------------ 各种字体表 ------------------------------ */
function makeCmap(codes) {
  const numCodes = codes.length;
  const segCount = numCodes + 1;
  const sc2 = segCount * 2;
  /* 两个编码记录（platform 0 / platform 3）指向同一个 format 4 子表，兼容不同解析器 */
  const hdr = 20;
  const subLen = 14 + sc2 * 4 + 2;
  const cmap = Buffer.alloc(hdr + subLen);
  const ends = new Array(segCount);
  const starts = new Array(segCount);
  const deltas = new Array(segCount);
  const ranges = new Array(segCount);
  for (let i = 0; i < numCodes; i += 1) {
    ends[i] = codes[i];
    starts[i] = codes[i];
    deltas[i] = (i + 1 - codes[i]) & 0xffff;
    ranges[i] = 0;
  }
  ends[numCodes] = 0xffff;
  starts[numCodes] = 0xffff;
  deltas[numCodes] = 1;
  ranges[numCodes] = 0;
  cmap.writeUInt16BE(0, 0);
  cmap.writeUInt16BE(2, 2);
  cmap.writeUInt16BE(0, 4);
  cmap.writeUInt16BE(3, 6);
  cmap.writeUInt32BE(hdr, 8);
  cmap.writeUInt16BE(3, 12);
  cmap.writeUInt16BE(1, 14);
  cmap.writeUInt32BE(hdr, 16);
  const p = hdr;
  cmap.writeUInt16BE(4, p);
  cmap.writeUInt16BE(subLen, p + 2);
  cmap.writeUInt16BE(0, p + 4);
  cmap.writeUInt16BE(sc2, p + 6);
  cmap.writeUInt16BE(2 * 2, p + 8);
  cmap.writeUInt16BE(2, p + 10);
  cmap.writeUInt16BE(sc2 - 4, p + 12);
  const endBase = p + 14;
  const startBase = endBase + sc2 + 2;
  const deltaBase = startBase + sc2;
  const rangeBase = deltaBase + sc2;
  ends.forEach((v, i) => cmap.writeUInt16BE(v, endBase + i * 2));
  starts.forEach((v, i) => cmap.writeUInt16BE(v, startBase + i * 2));
  deltas.forEach((v, i) => cmap.writeUInt16BE(v, deltaBase + i * 2));
  ranges.forEach((v, i) => cmap.writeUInt16BE(v, rangeBase + i * 2));
  return cmap;
}

/** 生成一个简单字形（全部为线上点，直线轮廓） */
function makeGlyph(contours) {
  const polys = contours.map((c) => c.map(([x, y]) => [Math.round(x), Math.round(y)])).filter((c) => c.length >= 3);
  const pts = polys.flat();
  if (!pts.length) return Buffer.alloc(0);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const head = Buffer.alloc(10);
  head.writeInt16BE(polys.length, 0);
  head.writeInt16BE(Math.min(...xs), 2);
  head.writeInt16BE(Math.min(...ys), 4);
  head.writeInt16BE(Math.max(...xs), 6);
  head.writeInt16BE(Math.max(...ys), 8);
  const ends = Buffer.alloc(polys.length * 2);
  let k = -1;
  polys.forEach((c, i) => {
    k += c.length;
    ends.writeUInt16BE(k, i * 2);
  });
  const flags = Buffer.alloc(pts.length, 0x01);
  const xb = Buffer.alloc(pts.length * 2);
  const yb = Buffer.alloc(pts.length * 2);
  pts.forEach(([x, y], i) => {
    xb.writeInt16BE(x, i * 2);
    yb.writeInt16BE(y, i * 2);
  });
  return Buffer.concat([head, ends, Buffer.alloc(2), flags, xb, yb]);
}

function makeName(family) {
  const names = [
    [0, 'Copyright 2026 Qianxun Travel Project. Icon glyphs are self-made.'],
    [1, family],
    [2, 'Regular'],
    [3, `${family}-Regular`],
    [4, `${family} Regular`],
    [5, 'Version 1.0'],
    [6, `${family}-Regular`]
  ];
  const bufs = names.map(([, s]) => utf16be(s));
  let off = 0;
  const recs = names.map(([id], i) => {
    const r = { id, len: bufs[i].length, off };
    off += r.len;
    return r;
  });
  const head = Buffer.alloc(6 + recs.length * 12);
  head.writeUInt16BE(0, 0);
  head.writeUInt16BE(recs.length, 2);
  head.writeUInt16BE(6 + recs.length * 12, 4);
  recs.forEach((r, i) => {
    head.writeUInt16BE(3, 6 + i * 12);
    head.writeUInt16BE(1, 8 + i * 12);
    head.writeUInt16BE(0x409, 10 + i * 12);
    head.writeUInt16BE(r.id, 12 + i * 12);
    head.writeUInt16BE(r.len, 14 + i * 12);
    head.writeUInt16BE(r.off, 16 + i * 12);
  });
  return Buffer.concat([head, ...bufs]);
}

function makeMaxp(numGlyphs) {
  const maxp = Buffer.alloc(32);
  maxp.writeUInt32BE(0x00010000, 0);
  maxp.writeUInt16BE(numGlyphs, 4);
  maxp.writeUInt16BE(0x0030, 6);
  maxp.writeUInt16BE(4, 8);
  maxp.writeUInt16BE(4, 10);
  maxp.writeUInt16BE(4, 12);
  maxp.writeUInt16BE(4, 14);
  return maxp;
}

function makeHead() {
  const head = Buffer.alloc(54);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt32BE(0x00010000, 4);
  head.writeUInt32BE(0, 8);
  head.writeUInt32BE(0x5f0f3cf5, 12);
  head.writeUInt16BE(0x000b, 16);
  head.writeUInt16BE(1000, 18);
  head.writeUInt16BE(0, 44);
  head.writeUInt16BE(8, 46);
  head.writeInt16BE(2, 48);
  head.writeInt16BE(1, 50);
  head.writeInt16BE(0, 52);
  return head;
}

function makeHhea(numGlyphs) {
  const hhea = Buffer.alloc(36);
  hhea.writeUInt32BE(0x00010000, 0);
  hhea.writeInt16BE(640, 4);
  hhea.writeInt16BE(-100, 6);
  hhea.writeUInt16BE(640, 10);
  hhea.writeInt16BE(140, 12);
  hhea.writeInt16BE(200, 18);
  hhea.writeInt16BE(1, 20);
  hhea.writeUInt16BE(numGlyphs, 34);
  return hhea;
}

function makeHmtx(numGlyphs) {
  const hmtx = Buffer.alloc(numGlyphs * 4);
  for (let i = 0; i < numGlyphs; i += 1) hmtx.writeUInt16BE(640, i * 4);
  return hmtx;
}

function makePost() {
  const post = Buffer.alloc(32);
  post.writeUInt32BE(0x00030000, 0);
  return post;
}

function buildFont(items) {
  const tables = {};
  const sortedN = items.slice().sort((a, b) => a.code - b.code);
  const numGlyphs = sortedN.length + 1;
  tables.cmap = makeCmap(sortedN.map((g) => g.code));

  const glyphParts = [Buffer.alloc(0)];
  sortedN.forEach((g) => glyphParts.push(g.data));
  glyphParts.push(Buffer.alloc((4 - (Buffer.concat(glyphParts).length % 4)) % 4));
  const loca = Buffer.alloc((glyphParts.length + 1) * 4);
  let loc = 0;
  glyphParts.forEach((buf, i) => {
    loca.writeUInt32BE(loc, i * 4);
    loc += buf.length;
  });
  loca.writeUInt32BE(loc, glyphParts.length * 4);
  tables.glyf = Buffer.concat(glyphParts);
  tables.loca = loca;
  tables.maxp = makeMaxp(numGlyphs);
  tables.head = makeHead();
  tables.hhea = makeHhea(numGlyphs);
  tables.hmtx = makeHmtx(numGlyphs);
  tables.name = makeName('QianxunTravel');
  tables.post = makePost();

  const tags = Object.keys(tables).sort();
  const numTables = tags.length;
  const header = Buffer.alloc(12);
  header.writeUInt32BE(0x00010000, 0);
  header.writeUInt16BE(numTables, 4);
  const pow = 2 ** Math.floor(Math.log2(numTables));
  header.writeUInt16BE(pow * 16, 6);
  header.writeUInt16BE(Math.log2(pow), 8);
  header.writeUInt16BE(numTables * 16 - pow * 16, 10);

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
  const headPos = 12 + numTables * 16 + padded.slice(0, tags.indexOf('head')).reduce((s, b) => s + b.length, 0);
  const aligned = Buffer.concat([font, Buffer.alloc((4 - (font.length % 4)) % 4)]);
  font.writeUInt32BE((0xb1b0afba - tableChecksum(aligned)) >>> 0, headPos + 8);
  return font;
}

/* ------------------------------ 主流程 ------------------------------ */
const glyphs = rasterize(Object.entries(ICONS).map(([name, icon]) => ({ name, icon, code: CODES[name] })));
const items = glyphs.map((g) => ({ code: g.code, name: g.name, data: makeGlyph(g.polys), polys: g.polys.length }));
const font = buildFont(items);
fs.writeFileSync(path.join(OUT_FONT, 'qianxun-iconfont.ttf'), font);

const classes = items
  .slice()
  .sort((a, b) => a.code - b.code)
  .map((g) => `.qx-icon-${g.name}:before { content: "\\${g.code.toString(16)}"; }`)
  .join('\n');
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
    '.qx-icon, .qx-icon:before, [class*="qx-icon-"] { font-family: "qx-iconfont"; font-style: normal; font-weight: normal; -webkit-font-smoothing: antialiased; font-variant: normal; text-rendering: auto; }',
    '.qx-icon { display: inline-block; line-height: 1; }',
    classes,
    ''
  ].join('\n')
);

console.log('glyphs:', items.map((g) => `${g.name}(${g.polys})`).join(' '));
console.log('font bytes:', font.length);
