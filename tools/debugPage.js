/**
 * 千寻旅记 · 图标轮廓预览（开发期辅助，输出 docs/icon-preview.svg）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ICONS, CODES, rasterize } = require('./buildIconfont.js');

const items = rasterize(Object.entries(ICONS).map(([name, icon]) => ({ name, icon, code: CODES[name] })));
const cell = 80;
const cols = 7;
const svg = [];
svg.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell + 20}" height="${Math.ceil(items.length / cols) * cell + 20}" viewBox="0 0 ${cols * cell + 20} ${Math.ceil(items.length / cols) * cell + 20}">`);
svg.push('<rect width="100%" height="100%" fill="#ffffff"/>');
items.forEach((it, i) => {
  const ox = 10 + (i % cols) * cell;
  const oy = 10 + Math.floor(i / cols) * cell;
  svg.push(`<g transform="translate(${ox} ${oy}) scale(0.105)" fill="#0f766e">`);
  it.polys.forEach((poly) => {
    svg.push(`<path d="M${poly.map(([x, y]) => `${x} ${y}`).join('L')}Z" fill-rule="nonzero"/>`);
  });
  svg.push('</g>');
});
svg.push('</svg>');
const target = path.resolve(__dirname, '..', 'docs', 'icon-preview.svg');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, svg.join('\n'));
console.log('written', target, 'icons:', items.length);
