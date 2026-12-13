/**
 * 千寻旅记 · 本地图标生成（读取 tools/icons.js，输出 public/images/icon-*.svg）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：项目中不使用任何 CDN 资源，图标全部为本地文件；图标字体由 tools/build_iconfont.py 生成。
 *
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { QX_ICON_PATHS } = require('./icons.js');
const { parseSVG } = require('./svgToPolys.js');

const ROOT = path.resolve(__dirname, '..');
const OUT_IMG = path.join(ROOT, 'public', 'images');
const OUT_FONT = path.join(ROOT, 'public', 'fonts');
fs.mkdirSync(OUT_IMG, { recursive: true });
fs.mkdirSync(OUT_FONT, { recursive: true });

/* 路径使用 0~24 坐标系；描边统一用 2 单位宽度 */
const S = 'stroke-linecap="round" stroke-linejoin="round"';
const ICONS = QX_ICON_PATHS;
const ICONS_UNUSED = {
  home: ['<path d="M3 10.6 12 3.4l9 7.2"/>', '<path d="M5.4 9.2V20.2h13.2V9.2"/>', '<path d="M10.1 20.2v-5.6h3.8v5.6"/>'],
  search: ['<circle cx="10.6" cy="10.6" r="6.4"/>', '<path d="M15.4 15.4 20.6 20.6"/>'],
  map: ['<path d="M9 4.2 3.4 6.6v13.2l5.6-2.4 6 2.4 5.6-2.4V4.2l-5.6 2.4z"/>', '<path d="M9 4.2v13.2"/>', '<path d="M15 6.6v13.2"/>'],
  calendar: ['<rect x="3.4" y="5" width="17.2" height="15.6" rx="2.2"/>', '<path d="M3.4 9.8h17.2"/>', '<path d="M8 3v3.6M16 3v3.6"/>', '<path d="M7.6 13.4h2.2M11.6 13.4h2.2M15.6 13.4h.8M7.6 17h2.2M11.6 17h2.2"/>'],
  ai: ['<path d="M12 3.2l2.1 5.2 5.2 2.1-5.2 2.1L12 17.8l-2.1-5.2-5.2-2.1 5.2-2.1z"/>', '<path d="M18.6 16.4l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z"/>'],
  user: ['<circle cx="12" cy="8" r="4"/>', '<path d="M4.6 20.4c.7-3.8 3.7-6 7.4-6s6.7 2.2 7.4 6"/>'],
  like: ['<path d="M7 10.6h3.1L12 4.6l1.9 6h7.6l-4.6 3.6 1.7 6.2L12 17l-6.6 3.4 1.7-6.2z"/>'],
  eye: ['<path d="M1.8 12S5.6 5.4 12 5.4 22.2 12 22.2 12 18.4 18.6 12 18.6 1.8 12 1.8 12z"/>', '<circle cx="12" cy="12" r="3"/>'],
  comment: ['<path d="M4 5.6h16v11.2H12.6L8.4 20v-3.2H4z"/>'],
  heart: ['<path d="M12 20.2c-1-.7-8.6-5.8-8.6-11A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.6 2.6c0 5.2-7.6 10.3-8.6 11z"/>'],
  clock: ['<circle cx="12" cy="12" r="8.8"/>', '<path d="M12 6.8V12l3.8 2.4"/>'],
  pin: ['<path d="M12 21.4c4-4.6 6.6-7.6 6.6-11a6.6 6.6 0 0 0-13.2 0c0 3.4 2.6 6.4 6.6 11z"/>', '<circle cx="12" cy="10.4" r="2.6"/>'],
  wallet: ['<rect x="2.8" y="6" width="18.4" height="13" rx="2.6"/>', '<path d="M2.8 10h18.4"/>', '<path d="M16.6 13.8h2.2"/>'],
  trail: ['<path d="M5 20.4 7.6 7.6h1.8L12 20.4z"/>', '<path d="M12 20.4l2.6-12.8h1.8l2.6 12.8"/>', '<path d="M6.6 7.6V3.6M15.4 7.6V3.6"/>'],
  mountain: ['<path d="M2.4 19.6 9 8.4l4.2 7 3-5 5.4 9.2z"/>', '<circle cx="16.8" cy="5.6" r="2.2"/>'],
  sun: ['<circle cx="12" cy="9.4" r="3.6"/>', '<path d="M2.8 16.4h18.4"/>', '<path d="M5.4 20.2h13.2"/>'],
  landmark: ['<path d="M3.4 9.6 12 4.6l8.6 5z"/>', '<path d="M5.6 11.2v6.6M10 11.2v6.6M14 11.2v6.6M18.4 11.2v6.6"/>', '<path d="M3.4 20.2h17.2"/>'],
  food: ['<path d="M4 12.4h16l-1.8 5.2H5.8z"/>', '<path d="M9.6 12.4V7.2M12.4 12.4V7.2M15.2 12.4V7.2"/>'],
  play: ['<path d="M7.6 5.2 19 12 7.6 18.8z"/>'],
  logout: ['<path d="M14.6 4.2H6.2v15.6h8.4"/>', '<path d="M12.6 12h8.2M17.4 8.6 20.8 12l-3.4 3.4"/>'],
  edit: ['<path d="M4.4 19.6l1-3.8L15.4 5.8l2.8 2.8L8.2 18.6z"/>', '<path d="M4 21h16"/>'],
  trash: ['<path d="M4.6 7h14.8"/>', '<path d="M9 7V4.6h6V7"/>', '<path d="M6.4 7l.8 13h9.6l.8-13"/>', '<path d="M10.2 10.6v6M13.8 10.6v6"/>'],
  plus: ['<path d="M12 4.6v14.8M4.6 12h14.8"/>'],
  dashboard: ['<rect x="3.4" y="3.4" width="7.4" height="7.4" rx="1.4"/>', '<rect x="13.2" y="3.4" width="7.4" height="7.4" rx="1.4"/>', '<rect x="3.4" y="13.2" width="7.4" height="7.4" rx="1.4"/>', '<rect x="13.2" y="13.2" width="7.4" height="7.4" rx="1.4"/>'],
  arrow: ['<path d="M4.4 12h15.2"/>', '<path d="M13.4 5.8 19.6 12l-6.2 6.2"/>'],
  send: ['<path d="M2.8 3.6 21.2 12 2.8 20.4l3.6-8.4z"/>', '<path d="M6.4 12H21.2"/>'],
  refresh: ['<path d="M19.6 12a7.6 7.6 0 1 1-2.2-5.4"/>', '<path d="M19.8 4.2v4.6h-4.6"/>'],
  setting: ['<circle cx="12" cy="12" r="7.4"/>', '<circle cx="12" cy="12" r="2.6"/>']
};

const svg = (inner, stroke) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${stroke ? 'none' : 'currentColor'}"` +
  (stroke ? ` stroke="currentColor" stroke-width="${stroke}"` : '') +
  ` ${S.replace(/"/g, '"')}>${inner}</svg>`;

const glyphs = {};
const names = Object.keys(ICONS);
names.forEach((name) => {
  const body = ICONS[name].join('');
  // 主图标：描边风格 1.9；用 fill:none 与 stroke:currentColor，方便 CSS 着色
  fs.writeFileSync(path.join(OUT_IMG, `icon-${name}.svg`), svg(body, 1.9).replace(' currentColor', ' #0f766e').replace(/stroke="currentColor"/g, 'stroke="#0f766e"').replace(/fill="#0f766e"/g, 'fill="#0f766e"'));
  glyphs[name] = parseSVG(ICONS[name]);
});
fs.writeFileSync(path.join(OUT_FONT, 'icon-glyphs.json'), JSON.stringify(glyphs));
console.log('icons written:', names.length);
