/**
 * 千寻旅记 · 模拟后端服务（路径 C：本地 JSON 数据 + 模拟真实接口）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 设计目标：
 * 1. 前端通过 fetch 调用 /api/* 接口，与真实后端完全一致（返回真实的 HTTP 401 状态码）；
 * 2. 数据持久化在 data/*.json，增删改会写回文件，重启后数据仍在（等同“数据库”）；
 * 3. 所有响应统一为 { code, message, data }，code 与 HTTP 状态码保持一致。
 * 启动：node server/pxServer.js（默认端口 8080，可用 PORT 环境变量修改）
 *
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const qianxunLlm = require('./qianxun_llm.js');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const PORT = Number(process.env.PORT || 8080);
/** 密码加盐，保证数据库里不出现明文密码 */
const PASSWORD_SALT = 'qianxun2026';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.md': 'text/markdown; charset=utf-8'
};

/* ------------------------------------------------------------------ */
/* 数据读写：每次请求都从磁盘读取，修改后原子写回                       */
/* ------------------------------------------------------------------ */
function qianxunRead(name) {
  const file = path.join(DATA_DIR, name + '.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function qianxunWrite(name, rows) {
  const file = path.join(DATA_DIR, name + '.json');
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

function qianxunNextId(rows) {
  return rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
}

function qianxunNow() {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

function qianxunHash(password) {
  return crypto.createHash('sha256').update(password + PASSWORD_SALT).digest('hex');
}

/* ------------------------------------------------------------------ */
/* token：服务端保存 token -> 用户 id 的映射；重启后失效（前端会自动跳登录） */
/* ------------------------------------------------------------------ */
const qianxunTokens = new Map();
const TOKEN_TTL = 2 * 3600 * 1000;

function qianxunIssueToken(userId) {
  const token = 'qx_' + crypto.randomBytes(18).toString('hex');
  qianxunTokens.set(token, { userId, expireAt: Date.now() + TOKEN_TTL });
  return token;
}

function qianxunCurrentUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const session = qianxunTokens.get(token);
  if (!session) return null;
  if (session.expireAt < Date.now()) {
    qianxunTokens.delete(token);
    return null;
  }
  const users = qianxunRead('users');
  return users.find((u) => u.id === session.userId) || null;
}

function qianxunPublicUser(user) {
  const { password, salt, ...safe } = user;
  return safe;
}

/* ------------------------------------------------------------------ */
/* 统一响应                                                             */
/* ------------------------------------------------------------------ */
function qianxunReply(res, status, code, message, data) {
  const body = JSON.stringify({ code, message, data });
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function qianxunOk(res, data) {
  qianxunReply(res, 200, 0, 'ok', data);
}

function qianxunFail(res, status, message) {
  qianxunReply(res, status, status, message, null);
}

async function qianxunReadBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------------ */
/* 业务辅助                                                             */
/* ------------------------------------------------------------------ */
function qianxunCategoryMap() {
  const cats = qianxunRead('categories');
  return new Map(cats.map((c) => [c.id, c]));
}

/** 列表项只返回摘要字段，详情接口才返回完整正文，体现“列表与详情数据分离” */
function qianxunCard(travel, catMap) {
  const cat = catMap.get(travel.categoryId);
  return {
    id: travel.id,
    title: travel.title,
    categoryId: travel.categoryId,
    categoryName: cat ? cat.name : '未分类',
    city: travel.city,
    province: travel.province,
    author: travel.author,
    cover: travel.cover,
    days: travel.days,
    cost: travel.cost,
    tags: travel.tags,
    summary: travel.summary,
    views: travel.views,
    likes: travel.likes,
    recommend: travel.recommend,
    createdAt: travel.createdAt
  };
}

function qianxunMatch(travel, kw) {
  const text = [travel.title, travel.city, travel.province, travel.author, travel.summary, ...(travel.tags || [])].join(' ');
  return text.toLowerCase().includes(kw.toLowerCase());
}

function qianxunPaginate(rows, page, size) {
  page = Math.max(1, Number(page) || 1);
  size = Math.min(50, Math.max(1, Number(size) || 10));
  return {
    total: rows.length,
    page,
    size,
    list: rows.slice((page - 1) * size, page * size)
  };
}

function qianxunTravelWithExtra(travel, catMap) {
  const comments = qianxunRead('comments').filter((c) => c.travelId === travel.id && c.status === 1);
  const cat = catMap.get(travel.categoryId);
  const related = qianxunRead('travels')
    .filter((t) => t.id !== travel.id && t.categoryId === travel.categoryId)
    .sort((a, b) => b.views - a.views)
    .slice(0, 3)
    .map((t) => qianxunCard(t, catMap));
  return {
    ...travel,
    categoryName: cat ? cat.name : '未分类',
    commentCount: comments.length,
    comments: comments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    related
  };
}

/* ------------------------------------------------------------------ */
/* 路由表                                                               */
/* ------------------------------------------------------------------ */
const routes = [];
function route(method, pattern, handler, options = {}) {
  const keys = [];
  const regex = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => {
    keys.push(k);
    return '([^/]+)';
  }) + '$');
  routes.push({ method, regex, keys, handler, auth: options.auth });
}

/** 前台：旅行攻略列表 */
route('GET', '/api/travels', ({ query }) => {
  const catMap = qianxunCategoryMap();
  const keyword = (query.kw || '').trim();
  const keywordField = query.field || 'all';
  let rows = qianxunRead('travels').slice();
  if (query.categoryId && query.categoryId !== '0') {
    rows = rows.filter((t) => t.categoryId === Number(query.categoryId));
  }
  if (keyword) {
    rows = rows.filter((t) => {
      if (keywordField === 'title') return t.title.toLowerCase().includes(keyword.toLowerCase());
      if (keywordField === 'city') return t.city.toLowerCase().includes(keyword.toLowerCase());
      return qianxunMatch(t, keyword);
    });
  }
  const sort = query.sort || 'recent';
  if (sort === 'hot') rows.sort((a, b) => b.views - a.views);
  else if (sort === 'cost') rows.sort((a, b) => a.cost - b.cost);
  else rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const page = qianxunPaginate(rows, query.page, query.size);
  page.list = page.list.map((t) => qianxunCard(t, catMap));
  return page;
});

/** 前台：搜索（独立接口，返回关键词命中数与建议词） */
route('GET', '/api/travels/search', ({ query }) => {
  const kw = (query.kw || '').trim();
  const catMap = qianxunCategoryMap();
  const travels = qianxunRead('travels');
  if (!kw) return { total: 0, suggestions: [], list: [] };
  const hit = travels.filter((t) => qianxunMatch(t, kw));
  const suggestions = Array.from(new Set(hit.flatMap((t) => [t.city, ...(t.tags || [])])))
    .filter((s) => s !== kw)
    .slice(0, 6);
  const page = qianxunPaginate(hit, query.page, query.size || 9);
  page.list = page.list.map((t) => qianxunCard(t, catMap));
  page.suggestions = suggestions;
  return page;
});

/** 前台：榜单（浏览量 -> 热度榜，收藏量 -> 收藏榜） */
route('GET', '/api/travels/rank', ({ query }) => {
  const catMap = qianxunCategoryMap();
  const favorites = qianxunRead('favorites');
  const travels = qianxunRead('travels');
  const hot = travels.slice().sort((a, b) => b.views - a.views).slice(0, 5).map((t) => qianxunCard(t, catMap));
  const favCount = new Map();
  favorites.forEach((f) => favCount.set(f.travelId, (favCount.get(f.travelId) || 0) + 1));
  const fav = travels.slice().sort((a, b) => (favCount.get(b.id) || 0) - (favCount.get(a.id) || 0)).slice(0, 5)
    .map((t) => ({ ...qianxunCard(t, catMap), favCount: favCount.get(t.id) || 0 }));
  return { hot, fav };
});

/** 前台：首页轮播 Banner（推荐 + 最新） */
route('GET', '/api/travels/banners', () => {
  const catMap = qianxunCategoryMap();
  return qianxunRead('travels')
    .filter((t) => t.recommend === 1)
    .sort((a, b) => b.views - a.views)
    .slice(0, 4)
    .map((t) => qianxunCard(t, catMap));
});


/** 前台：攻略详情（按 id）—— 注意：必须注册在所有 /api/travels/xxx 固定路径之后 */
route('GET', '/api/travels/:id', ({ params }) => {
  const travels = qianxunRead('travels');
  const travel = travels.find((t) => t.id === Number(params.id));
  if (!travel) {
    const err = new Error('攻略不存在');
    err.status = 404;
    throw err;
  }
  travel.views += 1;
  qianxunWrite('travels', travels);
  return qianxunTravelWithExtra(travel, qianxunCategoryMap());
});

/** 分类 */
route('GET', '/api/categories', () => {
  const travels = qianxunRead('travels');
  return qianxunRead('categories')
    .filter((c) => c.status === 1)
    .sort((a, b) => a.sort - b.sort)
    .map((c) => ({ ...c, travelCount: travels.filter((t) => t.categoryId === c.id).length }));
});

/** 评论 */
route('GET', '/api/comments', ({ query }) => {
  const rows = qianxunRead('comments').filter((c) => c.status === 1 && String(c.travelId) === String(query.travelId));
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
});

route('POST', '/api/comments', ({ body, user }) => {
  if (!body.travelId || !String(body.content || '').trim()) {
    const err = new Error('内容不能为空');
    err.status = 400;
    throw err;
  }
  const rows = qianxunRead('comments');
  const row = {
    id: qianxunNextId(rows),
    travelId: Number(body.travelId),
    userId: user.id,
    nickname: user.nickname,
    avatar: user.avatar,
    content: String(body.content).slice(0, 200),
    rating: Number(body.rating) || 5,
    status: 1,
    createdAt: qianxunNow()
  };
  rows.push(row);
  qianxunWrite('comments', rows);
  return row;
}, { auth: true });

/** 用户 */
route('POST', '/api/user/login', ({ body }) => {
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const captchaInput = String(body.captcha || '').toUpperCase();
  const captchaAnswer = String(body.captchaAnswer || '').toUpperCase();
  if (!captchaInput || captchaInput !== captchaAnswer) {
    const err = new Error('图形验证码错误');
    err.status = 400;
    throw err;
  }
  const user = qianxunRead('users').find((u) => u.username === username);
  if (!user || user.password !== qianxunHash(password)) {
    const err = new Error('用户名或密码错误');
    err.status = 400;
    throw err;
  }
  if (user.status !== 1) {
    const err = new Error('账号已被禁用');
    err.status = 403;
    throw err;
  }
  return { token: qianxunIssueToken(user.id), user: qianxunPublicUser(user) };
});

route('POST', '/api/user/register', ({ body }) => {
  const users = qianxunRead('users');
  const username = String(body.username || '').trim();
  if (users.some((u) => u.username === username)) {
    const err = new Error('用户名已存在');
    err.status = 400;
    throw err;
  }
  const user = {
    id: qianxunNextId(users),
    username,
    nickname: String(body.nickname || username).slice(0, 20),
    email: String(body.email || ''),
    phone: String(body.phone || ''),
    password: qianxunHash(String(body.password || '')),
    salt: PASSWORD_SALT,
    avatar: 'images/avatar-' + (3 + (users.length % 4)) + '.svg',
    bio: '新加入的旅行者',
    role: 'user',
    status: 1,
    createdAt: qianxunNow()
  };
  users.push(user);
  qianxunWrite('users', users);
  return { token: qianxunIssueToken(user.id), user: qianxunPublicUser(user) };
});

route('GET', '/api/user/info', ({ user }) => qianxunPublicUser(user), { auth: true });

route('PUT', '/api/user/profile', ({ body, user }) => {
  const users = qianxunRead('users');
  const target = users.find((u) => u.id === user.id);
  ['nickname', 'email', 'phone', 'bio'].forEach((k) => {
    if (body[k] !== undefined) target[k] = String(body[k]).slice(0, 60);
  });
  qianxunWrite('users', users);
  return qianxunPublicUser(target);
}, { auth: true });

route('POST', '/api/user/logout', ({ req }) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) qianxunTokens.delete(header.slice(7));
  return null;
}, { auth: true });

/** 收藏 */
route('GET', '/api/favorites', ({ user }) => {
  const catMap = qianxunCategoryMap();
  const travelMap = new Map(qianxunRead('travels').map((t) => [t.id, t]));
  return qianxunRead('favorites')
    .filter((f) => f.userId === user.id)
    .map((f) => ({ ...f, travel: travelMap.get(f.travelId) ? qianxunCard(travelMap.get(f.travelId), catMap) : null }))
    .filter((f) => f.travel);
}, { auth: true });

route('POST', '/api/favorites', ({ body, user }) => {
  const rows = qianxunRead('favorites');
  const exists = rows.find((f) => f.userId === user.id && f.travelId === Number(body.travelId));
  if (exists) return { favorited: true };
  rows.push({ id: qianxunNextId(rows), userId: user.id, travelId: Number(body.travelId), createdAt: qianxunNow() });
  qianxunWrite('favorites', rows);
  return { favorited: true };
}, { auth: true });

route('DELETE', '/api/favorites/:travelId', ({ params, user }) => {
  const rows = qianxunRead('favorites').filter((f) => !(f.userId === user.id && f.travelId === Number(params.travelId)));
  qianxunWrite('favorites', rows);
  return { favorited: false };
}, { auth: true });

/** 行程规划：根据天数、城市、预算生成日程（服务端按规则计算，前端再渲染） */
route('POST', '/api/planner', ({ body }) => {
  const days = Math.min(10, Math.max(1, Number(body.days) || 3));
  const city = String(body.city || '任意城市');
  const style = String(body.style || 'citywalk');
  const budget = Number(body.budget) || 3000;
  const pools = {
    citywalk: ['老城街巷早餐 → 博物馆 / 美术馆', '骑行城市绿道 → 街角咖啡馆 → 复古市集', '本地人常去的小馆子 → 屋顶看落日', '沿着河 / 海散步 → 夜间文创街区'],
    nature: ['早起进山 → 观景台看云海', '徒步林间步道 → 溪边野餐', '骑行湖岸线 → 露营营地', '日出观景点 → 温泉小镇过夜'],
    island: ['浮潜 + 海钓 → 海边日落餐', '环岛骑行 → 灯塔打卡', '出海半日 → 沙滩发呆', '渔村市场买海鲜 → 民宿加工'],
    culture: ['古城墙与老城门 → 当地小吃', '寺庙 / 石窟 → 手作体验', '非遗工坊 → 传统戏台', '历史街区夜景 → 夜市收尾'],
    food: ['早餐铺子巡礼 → 菜市场', '地方菜正餐 → 老字号甜品', '苍蝇馆子 → 夜宵烧烤', '茶室与手冲咖啡馆 → 深夜面馆']
  };
  const pool = pools[style] || pools.citywalk;
  const perDay = Math.round(budget / days);
  const plan = [];
  for (let d = 1; d <= days; d += 1) {
    const main = pool[(d - 1) % pool.length];
    const tips = [
      `上午：${main.split('→')[0].trim()}`,
      `下午：${(main.split('→')[1] || '自由漫步').trim()}`,
      `预算参考：约 ${perDay} 元（含住宿、餐饮、交通）`
    ];
    plan.push({ day: d, city, title: `Day ${d} · ${main}`, tips });
  }
  const tips = [
    `去${city}之前建议先查一下节日、展会人流，避开高峰更舒服。`,
    `总预算 ${budget} 元 / ${days} 天，平均每天 ${perDay} 元，住宿建议占 40% 左右。`,
    '把每天的主要点位控制在 3 个以内，留出散步和临时调整的时间。'
  ];
  return { days, city, style, plan, tips };
});

/** LLM 行程助手：真实调用大模型（OpenAI 兼容接口）；未配置密钥时返回规则版离线回复 */
route('POST', '/api/llm/chat', async ({ body }) => qianxunLlm.chat(String(body.question || '').slice(0, 2000)), { auth: true });

/** 调试：回显请求方法与请求头（用于检查统一响应格式与鉴权头传递） */
route('GET', '/api/debug/echo', ({ req, query }) => ({
  method: req.method,
  url: req.url,
  headers: {
    host: req.headers.host,
    authorization: (req.headers.authorization || '无').slice(0, 24) + '…',
    'content-type': req.headers['content-type'] || '无'
  },
  query,
  responseShape: { code: 0, message: 'ok', data: '(本字段)' }
}));

/** ---------- 后台管理（全部需要登录，且管理员才能写） ---------- */
function qianxunRequireAdmin(user) {
  if (user.role !== 'admin') {
    const err = new Error('无权限，仅管理员可操作');
    err.status = 403;
    throw err;
  }
}

route('GET', '/api/admin/stat/overview', () => {
  const travels = qianxunRead('travels');
  const cats = qianxunRead('categories');
  const users = qianxunRead('users');
  const comments = qianxunRead('comments');
  const favs = qianxunRead('favorites');
  const catCount = cats.map((c) => ({ name: c.name, value: travels.filter((t) => t.categoryId === c.id).length }));
  const week = [];
  const nowCst = new Date(Date.now() + 8 * 3600 * 1000);
  const today0 = Date.UTC(nowCst.getUTCFullYear(), nowCst.getUTCMonth(), nowCst.getUTCDate());
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today0 - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = key.slice(5);
    week.push({
      date: key,
      label,
      travels: travels.filter((t) => (t.createdAt || '').startsWith(key)).length,
      comments: comments.filter((c) => (c.createdAt || '').startsWith(key)).length,
      users: users.filter((u) => (u.createdAt || '').startsWith(key)).length
    });
  }
  const cities = {};
  travels.forEach((t) => { cities[t.city] = (cities[t.city] || 0) + 1; });
  return {
    cards: {
      travels: travels.length,
      categories: cats.length,
      users: users.length,
      comments: comments.length,
      favorites: favs.length,
      views: travels.reduce((s, t) => s + t.views, 0)
    },
    categoryCount: catCount,
    week,
    cityTop: Object.entries(cities).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }))
  };
}, { auth: true });

function qianxunCrud(name, filterFn, sanitize, label) {
  route('GET', '/api/admin/' + name, ({ query }) => {
    const rows = qianxunRead(name).slice();
    const kw = (query.kw || '').trim().toLowerCase();
    const filtered = filterFn ? rows.filter((r) => filterFn(r, query, kw)) : rows;
    const page = qianxunPaginate(filtered, query.page, query.size || 8);
    return page;
  }, { auth: true });

  route('POST', '/api/admin/' + name, ({ body, user }) => {
    qianxunRequireAdmin(user);
    const rows = qianxunRead(name);
    const row = { id: qianxunNextId(rows), ...sanitize(body), createdAt: qianxunNow() };
    rows.push(row);
    qianxunWrite(name, rows);
    return row;
  }, { auth: true });

  route('PUT', '/api/admin/' + name + '/:id', ({ params, body, user }) => {
    qianxunRequireAdmin(user);
    const rows = qianxunRead(name);
    const idx = rows.findIndex((r) => r.id === Number(params.id));
    if (idx < 0) {
      const err = new Error(label + '不存在');
      err.status = 404;
      throw err;
    }
    rows[idx] = { ...rows[idx], ...sanitize(body), id: rows[idx].id, updatedAt: qianxunNow() };
    qianxunWrite(name, rows);
    return rows[idx];
  }, { auth: true });

  route('DELETE', '/api/admin/' + name + '/:id', ({ params, user }) => {
    qianxunRequireAdmin(user);
    const rows = qianxunRead(name);
    qianxunWrite(name, rows.filter((r) => r.id !== Number(params.id)));
    return null;
  }, { auth: true });
}

qianxunCrud('travels',
  (t, q, kw) => (!q.categoryId || q.categoryId === '0' || t.categoryId === Number(q.categoryId)) &&
    (!kw || [t.title, t.city, t.author].join(' ').toLowerCase().includes(kw)),
  (b) => ({
    title: String(b.title || '').slice(0, 80),
    categoryId: Number(b.categoryId) || 1,
    city: String(b.city || '').slice(0, 20),
    province: String(b.province || '').slice(0, 20),
    author: String(b.author || '').slice(0, 20),
    cover: b.cover || 'images/travel-1.svg',
    days: Math.max(1, Number(b.days) || 1),
    cost: Math.max(0, Number(b.cost) || 0),
    bestSeason: String(b.bestSeason || '').slice(0, 30),
    tags: Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(/[,，\s]+/).filter(Boolean),
    summary: String(b.summary || '').slice(0, 160),
    content: Array.isArray(b.content) ? b.content : [String(b.content || '')],
    recommend: Number(b.recommend) === 1 ? 1 : 0,
    views: Number(b.views) || 0,
    likes: Number(b.likes) || 0
  }), '攻略');

qianxunCrud('categories',
  (c, q, kw) => !kw || (c.name + c.slug).toLowerCase().includes(kw),
  (b) => ({
    name: String(b.name || '').slice(0, 20),
    slug: String(b.slug || '').slice(0, 20),
    icon: b.icon || 'trail',
    sort: Number(b.sort) || 99,
    status: Number(b.status) === 0 ? 0 : 1,
    description: String(b.description || '').slice(0, 80)
  }), '分类');

qianxunCrud('users',
  (u, q, kw) => !kw || (u.username + u.nickname + (u.email || '')).toLowerCase().includes(kw),
  (b) => {
    const patch = {
      username: String(b.username || '').slice(0, 20),
      nickname: String(b.nickname || '').slice(0, 20),
      email: String(b.email || '').slice(0, 60),
      phone: String(b.phone || '').slice(0, 20),
      role: b.role === 'admin' ? 'admin' : 'user',
      status: Number(b.status) === 0 ? 0 : 1
    };
    if (b.password) {
      patch.password = qianxunHash(String(b.password));
      patch.salt = PASSWORD_SALT;
    }
    return patch;
  }, '用户');

qianxunCrud('comments',
  (c, q, kw) => (!q.travelId || q.travelId === '0' || c.travelId === Number(q.travelId)) &&
    (!kw || (c.content + c.nickname).toLowerCase().includes(kw)),
  (b) => ({
    travelId: Number(b.travelId) || 1,
    userId: Number(b.userId) || 0,
    nickname: String(b.nickname || '').slice(0, 20),
    avatar: b.avatar || 'images/avatar-2.svg',
    content: String(b.content || '').slice(0, 200),
    rating: Math.min(5, Math.max(1, Number(b.rating) || 5)),
    status: Number(b.status) === 0 ? 0 : 1
  }), '评论');

/* ------------------------------------------------------------------ */
/* 静态文件 + 请求分发                                                  */
/* ------------------------------------------------------------------ */
function qianxunServeStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  // 后台入口：/admin 访问管理首页
  if (urlPath === '/admin' || urlPath === '/admin/') urlPath = '/admin/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (!file.startsWith(PUBLIC_DIR)) {
    qianxunReply(res, 403, 403, '禁止访问', null);
    return;
  }
  fs.readFile(file, (err, buf) => {
    if (err) {
      const notFound = path.join(PUBLIC_DIR, '404.html');
      fs.readFile(notFound, (e2, html) => {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(e2 ? '404 Not Found' : html);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    qianxunServeStatic(req, res);
    return;
  }
  const method = req.method.toUpperCase();
  for (const r of routes) {
    if (r.method !== method) continue;
    const m = url.pathname.match(r.regex);
    if (!m) continue;
    const params = {};
    r.keys.forEach((k, i) => { params[k] = m[i + 1]; });
    try {
      let user = null;
      if (r.auth) {
        user = qianxunCurrentUser(req);
        if (!user) {
          qianxunFail(res, 401, '未登录或登录已过期');
          return;
        }
      }
      const body = method === 'GET' ? {} : await qianxunReadBody(req);
      const data = await r.handler({ req, params, query: Object.fromEntries(url.searchParams), body, user });
      qianxunOk(res, data === undefined ? null : data);
    } catch (e) {
      const status = e.status || 500;
      qianxunFail(res, status, e.message || '服务器错误');
    }
    return;
  }
  qianxunFail(res, 404, '接口不存在');
});

server.listen(PORT, () => {
  console.log('[千寻旅记] 服务已启动: http://localhost:' + PORT);
  console.log('[千寻旅记] 后台入口: http://localhost:' + PORT + '/admin/index.html');
});
