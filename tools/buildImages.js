/**
 * 千寻旅记 · 自绘 SVG 插画生成（攻略封面 12 张、分类插画、原型稿）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：插画全部由程序绘制的矢量图形，不含任何文字截图；页面文字一律由 HTML 与 CSS 实现。
 *
 */
﻿/**
 * 千寻旅记 · 自绘 SVG 封面生成器
 * 姓名：林润臣  学号：24001010712  时间：2026-12-01
 *
 * 生成：攻略封面 travel-1..12.svg、分类插画 cat-*.svg、位置标记、原型信息架构图。
 * 说明：所有插画均为程序绘制的矢量图形，不含任何文字截图，页面中的文字全部由 HTML/CSS 实现。
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.resolve(__dirname, '..', 'public', 'images');
fs.mkdirSync(OUT, { recursive: true });

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrap(w, h, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
}

/** 通用：天空渐变 + 太阳/月亮 + 远山 + 前景 */
function scene(seed, palette, opts = {}) {
  const rand = rng(seed);
  const W = 800;
  const H = 520;
  const id = 'g' + seed;
  const layers = [];
  // 天空
  layers.push(`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${palette.sky[0]}"/><stop offset="1" stop-color="${palette.sky[1]}"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${palette.water[0]}"/><stop offset="1" stop-color="${palette.water[1]}"/></linearGradient></defs>`);
  layers.push(`<rect width="${W}" height="${H}" fill="url(#${id})"/>`);
  // 太阳
  const sx = W * (0.25 + rand() * 0.5);
  const sy = H * (0.18 + rand() * 0.16);
  layers.push(`<circle cx="${sx}" cy="${sy}" r="86" fill="${palette.sun}" opacity="0.18"/><circle cx="${sx}" cy="${sy}" r="46" fill="${palette.sun}" opacity="0.85"/>`);
  // 云
  for (let i = 0; i < 4; i += 1) {
    const cx = rand() * W;
    const cy = 40 + rand() * 140;
    const k = 0.6 + rand() * 0.9;
    layers.push(`<g opacity="${0.28 + rand() * 0.25}" fill="${palette.cloud}" transform="translate(${cx} ${cy}) scale(${k})">
      <ellipse rx="70" ry="18"/><ellipse cx="46" cy="-10" rx="48" ry="18"/><ellipse cx="-44" cy="-4" rx="38" ry="14"/></g>`);
  }
  // 水面
  if (opts.water) {
    const wy = H * (opts.waterY || 0.66);
    layers.push(`<rect y="${wy}" width="${W}" height="${H - wy}" fill="url(#${id}b)"/>`);
    for (let i = 0; i < 16; i += 1) {
      const y = wy + 8 + i * ((H - wy) / 16);
      const w = 40 + rand() * 180;
      const x = rand() * (W - w);
      layers.push(`<rect x="${x}" y="${y}" width="${w}" height="${2 + rand() * 3}" rx="2" fill="${palette.highlight}" opacity="${0.25 + rand() * 0.4}"/>`);
    }
    layers.push(`<ellipse cx="${sx}" cy="${wy + 40}" rx="60" ry="6" fill="${palette.sun}" opacity="0.5"/>`);
  }
  // 远山
  const ridges = opts.ridges || 2;
  for (let r = 0; r < ridges; r += 1) {
    const base = H * (0.5 + r * 0.07);
    const amp = 90 - r * 22;
    let d = `M0 ${H} L0 ${base}`;
    const steps = 8;
    for (let i = 1; i <= steps; i += 1) {
      const x = (W / steps) * i;
      const y = base - Math.abs(Math.sin(rand() * 4 + i)) * amp - rand() * 20;
      d += ` L${x.toFixed(0)} ${y.toFixed(0)}`;
    }
    d += ` L${W} ${H} Z`;
    layers.push(`<path d="${d}" fill="${palette.mountain[r % palette.mountain.length]}" opacity="${0.95 - r * 0.12}"/>`);
  }
  // 前景建筑/树木
  if (opts.foreground === 'city') {
    let x = 0;
    while (x < W) {
      const bw = 40 + rand() * 70;
      const bh = 60 + rand() * 150;
      layers.push(`<rect x="${x.toFixed(0)}" y="${(H * 0.78 - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${(bh + 100).toFixed(0)}" fill="${palette.fore}" opacity="0.92"/>`);
      for (let wy = 0; wy < bh * 0.7; wy += 18) {
        for (let wx = 8; wx < bw - 10; wx += 16) {
          if (rand() > 0.45) layers.push(`<rect x="${(x + wx).toFixed(0)}" y="${(H * 0.78 - bh + 14 + wy).toFixed(0)}" width="7" height="7" fill="${palette.window}" opacity="${0.5 + rand() * 0.5}"/>`);
        }
      }
      x += bw + 6;
    }
  } else if (opts.foreground === 'trees') {
    for (let i = 0; i < 9; i += 1) {
      const cx = rand() * W;
      const cy = H * 0.8 + rand() * 40;
      const s = 0.45 + rand() * 0.4;
      layers.push(`<g transform="translate(${cx.toFixed(0)} ${cy.toFixed(0)}) scale(${s.toFixed(2)})" fill="${palette.fore}">
        <rect x="-6" y="0" width="12" height="60"/><polygon points="0,-110 46,0 -46,0"/><polygon points="0,-150 36,-40 -36,-40"/></g>`);
    }
  } else if (opts.foreground === 'boat') {
    const bx = W * 0.62;
    const by = H * 0.78;
    layers.push(`<g fill="${palette.fore}"><path d="M${bx - 70} ${by} L${bx + 70} ${by} L${bx + 46} ${by + 34} L${bx - 46} ${by + 34} Z"/>
      <rect x="${bx - 2}" y="${by - 90}" width="4" height="90"/><polygon points="${bx},${by - 140} ${bx + 54},${by - 70} ${bx},${by - 70}"/></g>`);
    layers.push(`<ellipse cx="${bx}" cy="${by + 48}" rx="80" ry="8" fill="${palette.highlight}" opacity="0.4"/>`);
  } else if (opts.foreground === 'pagoda') {
    const px = W * 0.3;
    const py = H * 0.86;
    layers.push(`<g fill="${palette.fore}">`);
    for (let i = 0; i < 6; i += 1) {
      const w = 130 - i * 18;
      const y = py - i * 44;
      layers.push(`<rect x="${px - w / 2}" y="${y - 26}" width="${w}" height="26"/><polygon points="${px - w / 2 - 14},${y - 26} ${px + w / 2 + 14},${y - 26} ${px + w / 2 - 10},${y - 40} ${px - w / 2 + 10},${y - 40}"/>`);
    }
    layers.push(`<rect x="${px - 2}" y="${py - 300}" width="4" height="40"/></g>`);
    layers.push(`<g fill="${palette.fore}" opacity="0.85">`);
    for (let i = 0; i < 5; i += 1) {
      const tx = W * 0.62 + i * 34;
      layers.push(`<rect x="${tx}" y="${H * 0.7}" width="6" height="${H * 0.3}"/><circle cx="${tx + 3}" cy="${H * 0.68}" r="20"/>`);
    }
    layers.push('</g>');
  } else if (opts.foreground === 'waves') {
    for (let i = 0; i < 5; i += 1) {
      const y = H * 0.85 + i * 12;
      let d = `M0 ${y}`;
      for (let x = 0; x <= W; x += 40) d += ` Q${x + 20} ${y - 16} ${x + 40} ${y}`;
      d += ` L${W} ${H} L0 ${H} Z`;
      layers.push(`<path d="${d}" fill="${palette.water[1]}" opacity="${0.9 - i * 0.15}"/>`);
    }
  }
  // 飞鸟
  for (let i = 0; i < 3; i += 1) {
    const bx = 120 + rand() * 560;
    const by = 60 + rand() * 120;
    layers.push(`<path d="M${bx} ${by} q10 -10 20 0 q10 -10 20 0" stroke="${palette.fore}" stroke-width="3" fill="none" opacity="0.55"/>`);
  }
  // 底部渐隐（柔和的光晕，避免画面过暗）
  layers.push(`<rect y="${H - 120}" width="${W}" height="120" fill="${palette.fore}" opacity="0.10"/>`);
  return wrap(W, H, layers.join(''));
}

const PALETTES = {
  lake: { sky: ['#f7d9b0', '#f2a97e'], water: ['#8fb8c9', '#4f7f96'], sun: '#fff2cc', cloud: '#fff6ea', mountain: ['#6d8ea3', '#4e7089'], fore: '#2c4251', window: '#ffd98a', highlight: '#e9f3f7' },
  desert: { sky: ['#ffe0b2', '#f08c4a'], water: ['#d8a45c', '#b07a3a'], sun: '#fff4d1', cloud: '#ffe9cf', mountain: ['#c98a4b', '#a4652f'], fore: '#5a3417', window: '#ffe0a3', highlight: '#f7d9a6' },
  sea: { sky: ['#bfe9f7', '#7fc9e8'], water: ['#5bc2d6', '#2b8fae'], sun: '#fffbe3', cloud: '#ffffff', mountain: ['#9fd8d0', '#6fb3b7'], fore: '#1d5b6e', window: '#ffe1a0', highlight: '#ffffff' },
  food: { sky: ['#ffd9a0', '#ffb26b'], water: ['#e8c07a', '#c08c45'], sun: '#fff6d9', cloud: '#fff1dc', mountain: ['#d79a5a', '#b2743a'], fore: '#6b3a1e', window: '#ffe6a6', highlight: '#fbe3bb' },
  green: { sky: ['#d9f1e3', '#9fd6c4'], water: ['#7fc4bd', '#3f8f8a'], sun: '#fefbe0', cloud: '#ffffff', mountain: ['#7fb58f', '#4f8a6a'], fore: '#28473a', window: '#ffe3a0', highlight: '#eefaf4' },
  oldtown: { sky: ['#f3e3d0', '#d9b79c'], water: ['#a9c3c7', '#7a9aa3'], sun: '#fff3d6', cloud: '#fff7ec', mountain: ['#b99d86', '#937a64'], fore: '#4a3a30', window: '#ffd98a', highlight: '#f6ecdf' },
  grass: { sky: ['#cfe9ff', '#9fd0f5'], water: ['#a8d0e0', '#6fa7bd'], sun: '#fff9dd', cloud: '#ffffff', mountain: ['#9dc39a', '#6f9f73'], fore: '#2f5a3a', window: '#ffe08a', highlight: '#eaf6ff' },
  autumn: { sky: ['#ffe9c7', '#f6c17a'], water: ['#c9b89a', '#94806a'], sun: '#fff6d8', cloud: '#fff8ec', mountain: ['#c99d6b', '#a07a4d'], fore: '#4b3a27', window: '#ffd88a', highlight: '#fbeedd' },
  island2: { sky: ['#ffe7c2', '#ffc98a'], water: ['#63c6cf', '#2c8ea6'], sun: '#fffbe6', cloud: '#ffffff', mountain: ['#8fd3c6', '#5aa9a6'], fore: '#1e5466', window: '#ffe1a0', highlight: '#ffffff' },
  xi: { sky: ['#d6e7f5', '#9dbdd9'], water: ['#c2b49a', '#8e826c'], sun: '#fff3d1', cloud: '#ffffff', mountain: ['#8fa7bd', '#6a829b'], fore: '#3a3430', window: '#ffd98a', highlight: '#e7eef6' },
  village: { sky: ['#f8eddb', '#e7cda7'], water: ['#b9c9b3', '#8aa088'], sun: '#fff7df', cloud: '#fffdf6', mountain: ['#b7a98a', '#8d7f63'], fore: '#4f4334', window: '#ffd98a', highlight: '#f6f1e4' },
  xm: { sky: ['#ffe1cf', '#ffb3a0'], water: ['#6ec1d8', '#2f86a8'], sun: '#fff7e3', cloud: '#ffffff', mountain: ['#e2a98f', '#c07f6a'], fore: '#26414f', window: '#ffe2a3', highlight: '#ffffff' }
};

const LIST = [
  { file: 'travel-1.svg', seed: 11, palette: 'lake', opts: { water: true, waterY: 0.62, ridges: 3, foreground: 'boat' } },
  { file: 'travel-2.svg', seed: 22, palette: 'desert', opts: { water: false, ridges: 3, foreground: 'pagoda' } },
  { file: 'travel-3.svg', seed: 33, palette: 'sea', opts: { water: true, waterY: 0.6, ridges: 2, foreground: 'waves' } },
  { file: 'travel-4.svg', seed: 44, palette: 'food', opts: { water: false, ridges: 2, foreground: 'city' } },
  { file: 'travel-5.svg', seed: 55, palette: 'green', opts: { water: true, waterY: 0.63, ridges: 3, foreground: 'boat' } },
  { file: 'travel-6.svg', seed: 66, palette: 'oldtown', opts: { water: false, ridges: 2, foreground: 'pagoda' } },
  { file: 'travel-7.svg', seed: 77, palette: 'grass', opts: { water: false, ridges: 3, foreground: 'trees' } },
  { file: 'travel-8.svg', seed: 88, palette: 'autumn', opts: { water: false, ridges: 2, foreground: 'trees' } },
  { file: 'travel-9.svg', seed: 99, palette: 'island2', opts: { water: true, waterY: 0.58, ridges: 2, foreground: 'waves' } },
  { file: 'travel-10.svg', seed: 110, palette: 'xi', opts: { water: false, ridges: 2, foreground: 'city' } },
  { file: 'travel-11.svg', seed: 121, palette: 'village', opts: { water: false, ridges: 3, foreground: 'trees' } },
  { file: 'travel-12.svg', seed: 132, palette: 'xm', opts: { water: true, waterY: 0.64, ridges: 2, foreground: 'boat' } }
];

for (const item of LIST) {
  fs.writeFileSync(path.join(OUT, item.file), scene(item.seed, PALETTES[item.palette], item.opts));
}

/* 分类插画（方形，带圆形底） */
const CAT = [
  ['cat-citywalk.svg', '#0f766e', '#d7f5ef'],
  ['cat-nature.svg', '#166534', '#dcfce7'],
  ['cat-island.svg', '#0369a1', '#e0f2fe'],
  ['cat-culture.svg', '#9a3412', '#ffedd5'],
  ['cat-food.svg', '#b45309', '#fef3c7']
];
CAT.forEach(([file, c1, c2], i) => {
  const W = 420;
  const inner = `<rect width="${W}" height="${W}" fill="${c2}"/>
  <circle cx="${W / 2}" cy="${W / 2}" r="150" fill="${c1}" opacity="0.12"/>
  <path d="M40 330 Q110 250 200 312 T380 300 L380 420 L40 420 Z" fill="${c1}" opacity="0.22"/>
  <path d="M40 370 Q130 300 220 360 T380 350 L380 420 L40 420 Z" fill="${c1}" opacity="0.35"/>
  <circle cx="${300 - i * 20}" cy="110" r="38" fill="${c1}" opacity="0.5"/>`;
  fs.writeFileSync(path.join(OUT, file), wrap(W, W, inner));
});

/* 原型稿：页面信息架构图（原创原型，报告中作为“原型稿”依据） */
const IA_DOCS = [
  ['index.html', '首页（一级）', 'Banner 轮播 / 分类入口 / 推荐攻略 / 榜单'],
  ['travel-list.html', '攻略列表（二级）', '分类筛选 / 关键词过滤 / 分页 / 排序'],
  ['travel-detail.html', '攻略详情（三级）', 'URL 传参 id / 正文 / 评论 / 收藏 / 相关推荐'],
  ['planner.html', '行程规划', '天数·城市·预算 → 生成日程'],
  ['assistant.html', 'AI 行程助手', '大模型问答 / 建议词'],
  ['login.html', '登录', '图形验证码 / token 存储'],
  ['register.html', '注册', '正则校验 / 密码加密'],
  ['my.html', '个人中心（我的）', '资料 / 收藏 / 我的评论'],
  ['about.html', '关于我们', '平台介绍 / 技术说明'],
  ['admin/index.html', '后台管理', '仪表盘 / 攻略·分类·用户·评论 CRUD']
];
let ia = '<rect width="1400" height="900" fill="#f4f7fb"/>';
ia += '<text x="60" y="70" font-family="Microsoft YaHei" font-size="34" font-weight="bold" fill="#0f172a">千寻旅记 · 网站信息架构（原创原型稿）</text>';
ia += '<text x="60" y="108" font-family="Microsoft YaHei" font-size="18" fill="#64748b">前台 9 页 + 后台管理 1 套；列表页与详情页通过 URL 传参（travel-detail.html?id=编号）联动</text>';
ia += '<rect x="40" y="140" width="1320" height="70" rx="14" fill="#0f766e"/>';
ia += '<text x="700" y="184" text-anchor="middle" font-family="Microsoft YaHei" font-size="24" fill="#ffffff">全局：页头（导航 + 搜索）· 主体 · 页脚</text>';
IA_DOCS.slice(0, 9).forEach(([file, name, desc], i) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const x = 60 + col * 430;
  const y = 250 + row * 200;
  ia += `<rect x="${x}" y="${y}" width="390" height="160" rx="14" fill="#ffffff" stroke="#cbd5e1"/>`;
  ia += `<rect x="${x}" y="${y}" width="390" height="46" rx="14" fill="#e6f4f1"/>`;
  ia += `<text x="${x + 18}" y="${y + 31}" font-family="Microsoft YaHei" font-size="20" font-weight="bold" fill="#0f766e">${name}</text>`;
  ia += `<text x="${x + 200}" y="${y + 31}" font-family="Consolas" font-size="14" fill="#64748b">${file}</text>`;
  ia += `<text x="${x + 18}" y="${y + 86}" font-family="Microsoft YaHei" font-size="16" fill="#334155">${desc.slice(0, 18)}</text>`;
  ia += `<text x="${x + 18}" y="${y + 118}" font-family="Microsoft YaHei" font-size="16" fill="#334155">${desc.slice(18)}</text>`;
  ia += `<path d="M${x + 195} ${y} L${x + 195} ${y - 20}" stroke="#94a3b8" stroke-width="2"/>`;
});
ia += '<text x="700" y="872" text-anchor="middle" font-family="Microsoft YaHei" font-size="16" fill="#64748b">后台管理（/admin/）：仪表盘 · 攻略 · 分类 · 用户 · 评论，全部接口需携带 token，未登录返回 401</text>';
fs.writeFileSync(path.join(OUT, 'prototype-ia.svg'), wrap(1400, 900, ia));

/* 原型稿：首页线框 */
let wf = '<rect width="1200" height="900" fill="#ffffff"/>';
const box = (x, y, w, h, label, fill = '#eef2f7') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#94a3b8"/><text x="${x + 12}" y="${y + 24}" font-family="Microsoft YaHei" font-size="16" fill="#475569">${label}</text>`;
wf += '<text x="30" y="40" font-family="Microsoft YaHei" font-size="24" font-weight="bold" fill="#0f172a">首页线框原型（首屏）</text>';
wf += box(30, 60, 1140, 64, '页头：Logo · 导航（首页/攻略/行程/AI助手/关于）· 搜索框 · 登录/头像', '#e2e8f0');
wf += box(30, 140, 1140, 280, '轮播 Banner（4 张推荐攻略，自动播放 + 指示点 + 左右箭头）', '#dbeafe');
wf += box(30, 436, 1140, 110, '分类入口（5 个分类卡片，Canvas 粒子背景 + 悬停上浮）', '#dcfce7');
wf += box(30, 562, 800, 300, '热门攻略瀑布流（Grid 三列卡片，接口 /api/travels 分页）', '#fef3c7');
wf += box(846, 562, 324, 140, '排行榜 Tab（热度榜 / 收藏榜）', '#fde2e4');
wf += box(846, 718, 324, 144, '行程规划入口（表单）', '#e9d5ff');
fs.writeFileSync(path.join(OUT, 'prototype-home-wireframe.svg'), wrap(1200, 900, wf));

/* 位置标记（地图感装饰） */
fs.writeFileSync(path.join(OUT, 'pin.svg'), wrap(64, 64, '<circle cx="32" cy="32" r="30" fill="#0f766e"/><circle cx="32" cy="28" r="10" fill="#fff"/><path d="M32 46 L22 32 L42 32 Z" fill="#fff"/>'));

console.log('images generated:', fs.readdirSync(OUT).length);
