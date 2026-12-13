/*!
 * 千寻旅记 · 公共脚本（ES6+，原生 JavaScript，无任何第三方库）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-02
 * 提供：qxApi 接口封装（自动携带 token、401 拦截）、登录态管理、页头/页脚渲染、提示条、搜索结果联想、
 *       轮播图、tab 选项卡、滚动监听、回到顶部、Canvas 粒子背景、滚动渐入动画等公共效果。
 */
'use strict';

/* eslint-disable no-undef */
const qxStorage = {
  TOKEN: 'qx_token',
  USER: 'qx_user',
  HISTORY: 'qx_history',
  FAV_CACHE: 'qx_fav_cache',
  CART_GUIDE: 'qx_guide_dismissed'
};

/* ============================== 1. 接口封装 ============================== */
const qxApi = {
  /**
   * 统一请求方法：
   * - 自动携带 token（Authorization: Bearer xxx）
   * - 401 统一拦截，清除登录态并跳转登录页（login.html?redirect=当前页）
   * - 返回统一结构 { code, message, data } 中的 data
   */
  async request(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = localStorage.getItem(qxStorage.TOKEN);
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(url, { ...options, headers });
    let body = null;
    try {
      body = await res.json();
    } catch (e) {
      body = { code: res.status, message: '响应解析失败', data: null };
    }
    if (res.status === 401) {
      localStorage.removeItem(qxStorage.TOKEN);
      localStorage.removeItem(qxStorage.USER);
      if (!location.pathname.endsWith('/login.html')) {
        const redirect = encodeURIComponent(location.pathname + location.search);
        location.href = qxBase('login.html') + '?redirect=' + redirect;
      }
      throw new Error('未登录');
    }
    if (body.code !== 0) throw new Error(body.message || '请求失败');
    return body.data;
  },
  get(url, params) {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString() : '';
    return this.request(url + qs);
  },
  post(url, data) {
    return this.request(url, { method: 'POST', body: JSON.stringify(data || {}) });
  },
  put(url, data) {
    return this.request(url, { method: 'PUT', body: JSON.stringify(data || {}) });
  },
  del(url) {
    return this.request(url, { method: 'DELETE' });
  }
};

/* 根据当前页面是否位于 admin 子目录，计算相对根路径 */
function qxBase(path) {
  const inAdmin = /\/admin\//.test(location.pathname);
  return (inAdmin ? '../' : '') + path;
}

/* ============================== 2. 登录态 ============================== */
const qxAuth = {
  getToken() {
    return localStorage.getItem(qxStorage.TOKEN) || '';
  },
  getUser() {
    try {
      return JSON.parse(localStorage.getItem(qxStorage.USER) || 'null');
    } catch (e) {
      return null;
    }
  },
  save(token, user) {
    localStorage.setItem(qxStorage.TOKEN, token);
    localStorage.setItem(qxStorage.USER, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(qxStorage.TOKEN);
    localStorage.removeItem(qxStorage.USER);
  },
  async logout() {
    try {
      await qxApi.post('/api/user/logout');
    } catch (e) {
      /* 忽略网络错误，本地清除即可 */
    }
    this.clear();
    location.href = qxBase('index.html');
  },
  /** 页面级守卫：未登录跳转登录页并带上回跳地址 */
  requireLogin() {
    if (!this.getToken()) {
      const redirect = encodeURIComponent(location.pathname.split('/').slice(-2).join('/') + location.search);
      location.href = qxBase('login.html') + '?redirect=' + redirect;
      return false;
    }
    return true;
  }
};

/* ============================== 3. 工具函数 ============================== */
const qxUtil = {
  $(sel, root = document) {
    return root.querySelector(sel);
  },
  $$(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  },
  /** 防抖：搜索联想等高频事件 */
  debounce(fn, wait = 300) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  },
  /** HTML 转义，避免接口数据注入脚本 */
  esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },
  formatNum(n) {
    const num = Number(n) || 0;
    if (num >= 10000) return (num / 10000).toFixed(1) + '万';
    return String(num);
  },
  formatDate(str, withTime = false) {
    if (!str) return '';
    const [d, t] = String(str).split(' ');
    return withTime ? d + ' ' + (t || '').slice(0, 5) : d;
  },
  /** 相对时间：今天/昨天/3 天前 */
  timeAgo(str) {
    if (!str) return '';
    const t = new Date(str.replace(' ', 'T') + '+08:00').getTime();
    const diff = Math.max(0, Date.now() - t);
    const day = 86400000;
    if (diff < 3600000) return Math.max(1, Math.floor(diff / 60000)) + ' 分钟前';
    if (diff < day) return Math.floor(diff / 3600000) + ' 小时前';
    if (diff < 7 * day) return Math.floor(diff / day) + ' 天前';
    return this.formatDate(str);
  },
  query(name) {
    return new URLSearchParams(location.search).get(name);
  },
  /** 自定义图标：iconfont 字体（.qx-icon-<name> 类对应 E001 起的私有区码位） */
  icon(name) {
    return `<i class="qx-icon qx-icon-${name}" aria-hidden="true"></i>`;
  },
  toast(message, isError = false) {
    let el = document.querySelector('.qx-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'qx-toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.toggle('is-error', isError);
    el.classList.add('is-show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-show'), 2200);
  }
};

/* ============================== 4. 页头 / 页脚 ============================== */
const qxLayout = {
  /** 当前页面对应的导航高亮 */
  activeOf(name) {
    const file = location.pathname.split('/').pop() || 'index.html';
    if (name === 'list' && (file === 'travel-list.html' || file === 'search.html')) return true;
    if (name === 'detail' && file === 'travel-detail.html') return true;
    return file === name;
  },
  renderHeader(active = '') {
    const host = document.getElementById('qx-header');
    if (!host) return;
    const user = qxAuth.getUser();
    const navItems = [
      ['index.html', '首页', 'index'],
      ['travel-list.html', '旅行攻略', 'list'],
      ['planner.html', '行程规划', 'planner.html'],
      ['assistant.html', 'AI 行程助手', 'assistant.html'],
      ['about.html', '关于我们', 'about.html']
    ];
    const navHtml = navItems
      .map(([href, label, key]) => `<a class="qx-nav__link ${this.activeOf(key) ? 'is-active' : ''}" href="${qxBase(href)}">${label}</a>`)
      .join('');
    const userHtml = user
      ? `<a class="qx-user" href="${qxBase('my.html')}" title="个人中心">
           <img class="qx-avatar" src="${qxBase(user.avatar)}" alt="${qxUtil.esc(user.nickname)}">
           <span class="qx-user__name">${qxUtil.esc(user.nickname)}</span>
         </a>
         ${user.role === 'admin' ? `<a class="qx-btn qx-btn--ghost qx-btn--sm" href="${qxBase('admin/index.html')}">后台</a>` : ''}`
      : `<a class="qx-btn qx-btn--ghost qx-btn--sm" href="${qxBase('login.html')}">登录</a>
         <a class="qx-btn qx-btn--sm" href="${qxBase('register.html')}">注册</a>`;
    host.innerHTML = `
      <div class="qx-container qx-header__inner">
        <a class="qx-logo" href="${qxBase('index.html')}">
          <span class="qx-logo__mark">千</span>
          <span>千寻旅记<small>QIANXUN TRAVEL</small></span>
        </a>
        <nav class="qx-nav">${navHtml}</nav>
        <form class="qx-header__search" id="qx-header-search" role="search">
          ${qxUtil.icon('search')}
          <input type="search" name="kw" placeholder="搜索目的地、攻略或关键词" autocomplete="off">
          <button type="submit">搜索</button>
          <div class="qx-suggest qx-hidden" id="qx-suggest"></div>
        </form>
        <div class="qx-header__actions">${userHtml}</div>
      </div>`;
    this.bindSearch();
    // 滚动监听：页头阴影 + 返回顶部按钮显隐
    const header = host;
    const topBtn = document.getElementById('qx-backtop');
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      if (topBtn) topBtn.classList.toggle('is-show', window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  },
  renderFooter() {
    const host = document.getElementById('qx-footer');
    if (!host) return;
    host.innerHTML = `
      <div class="qx-container qx-footer__main">
        <div>
          <div class="qx-logo" style="color:#fff"><span class="qx-logo__mark">千</span><span>千寻旅记</span></div>
          <p class="qx-footer__slogan">由真实旅行者分享的目的地攻略平台，把每一次出发都变成一段可复习的记忆。</p>
        </div>
        <div>
          <h4>发现</h4>
          <ul>
            <li><a href="${qxBase('travel-list.html')}">全部攻略</a></li>
            <li><a href="${qxBase('travel-list.html?categoryId=1')}">城市漫步</a></li>
            <li><a href="${qxBase('travel-list.html?categoryId=2')}">自然风光</a></li>
            <li><a href="${qxBase('travel-list.html?categoryId=5')}">美食探店</a></li>
          </ul>
        </div>
        <div>
          <h4>工具</h4>
          <ul>
            <li><a href="${qxBase('planner.html')}">行程规划器</a></li>
            <li><a href="${qxBase('assistant.html')}">AI 行程助手</a></li>
            <li><a href="${qxBase('my.html')}">我的收藏</a></li>
          </ul>
        </div>
        <div>
          <h4>关于</h4>
          <ul>
            <li><a href="${qxBase('about.html')}">平台介绍</a></li>
            <li><a href="${qxBase('about.html#tech')}">技术架构</a></li>
            <li><a href="${qxBase('admin/index.html')}">管理后台</a></li>
          </ul>
        </div>
      </div>
      <div class="qx-container qx-footer__copy">
        <span>© 2026 千寻旅记 · 高级网页设计I 三级项目</span>
        <span>数据来源于本地 JSON 模拟接口，仅用于课程学习</span>
      </div>`;
  },
  /** 页头搜索：联想 + 回车跳转 + 搜索历史（localStorage） */
  bindSearch() {
    const form = document.getElementById('qx-header-search');
    const input = form.querySelector('input');
    const box = document.getElementById('qx-suggest');
    const history = JSON.parse(localStorage.getItem(qxStorage.HISTORY) || '[]');

    const go = (kw) => {
      const word = String(kw || '').trim();
      if (!word) return;
      const list = [word, ...history.filter((h) => h !== word)].slice(0, 8);
      localStorage.setItem(qxStorage.HISTORY, JSON.stringify(list));
      location.href = qxBase('travel-list.html') + '?kw=' + encodeURIComponent(word);
    };

    const showEmpty = () => {
      if (!history.length) {
        box.classList.add('qx-hidden');
        return;
      }
      box.innerHTML =
        `<div class="qx-suggest__item"><small>最近搜索</small><span class="qx-spacer" style="margin-left:auto"></span>
          <a href="javascript:;" id="qx-clear-history" style="color:#64748b;font-size:12px">清空</a></div>` +
        history.map((h) => `<div class="qx-suggest__item" data-kw="${qxUtil.esc(h)}">${qxUtil.icon('clock')} ${qxUtil.esc(h)}</div>`).join('');
      box.classList.remove('qx-hidden');
    };

    const render = qxUtil.debounce(async (kw) => {
      if (!kw) {
        showEmpty();
        return;
      }
      try {
        const data = await qxApi.get('/api/travels/search', { kw, size: 5 });
        const items = data.list.map(
          (t) => `<div class="qx-suggest__item" data-kw="${qxUtil.esc(t.title)}" data-id="${t.id}">
            ${qxUtil.icon('pin')} ${qxUtil.esc(t.title.slice(0, 18))}<small>${qxUtil.esc(t.city)} · ${t.days} 天</small></div>`
        );
        const sug = (data.suggestions || []).map((s) => `<div class="qx-suggest__item" data-kw="${qxUtil.esc(s)}">${qxUtil.icon('search')} ${qxUtil.esc(s)}</div>`);
        box.innerHTML = (items.length ? items.join('') : '<div class="qx-suggest__item"><small>没有匹配的攻略</small></div>') + sug.join('');
        box.classList.remove('qx-hidden');
      } catch (e) {
        box.classList.add('qx-hidden');
      }
    }, 250);

    input.addEventListener('focus', () => render(input.value.trim() || ''));
    input.addEventListener('input', () => render(input.value.trim()));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') box.classList.add('qx-hidden');
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      go(input.value);
    });
    box.addEventListener('click', (e) => {
      if (e.target.id === 'qx-clear-history') {
        localStorage.removeItem(qxStorage.HISTORY);
        history.length = 0;
        box.classList.add('qx-hidden');
        return;
      }
      const item = e.target.closest('.qx-suggest__item');
      if (!item) return;
      if (item.dataset.id) {
        location.href = qxBase('travel-detail.html') + '?id=' + item.dataset.id;
        return;
      }
      go(item.dataset.kw);
    });
    document.addEventListener('click', (e) => {
      if (!form.contains(e.target)) box.classList.add('qx-hidden');
    });
  },
  renderBackTop() {
    const btn = document.createElement('button');
    btn.className = 'qx-top';
    btn.id = 'qx-backtop';
    btn.setAttribute('aria-label', '回到顶部');
    btn.innerHTML = qxUtil.icon('arrow');
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);
  }
};

/* ============================== 5. 公共动效 ============================== */
const qxFx = {
  /** 轮播图：自动播放、左右箭头、指示点、鼠标悬停暂停（JS 效果 1） */
  carousel(root, slides, onActive) {
    const track = root.querySelector('.qx-carousel__track');
    const dots = root.querySelector('.qx-carousel__dots');
    track.innerHTML = slides
      .map(
        (s, i) => `<a class="qx-slide ${i === 0 ? 'is-active' : ''}" data-id="${s.id}" href="${qxBase('travel-detail.html')}?id=${s.id}">
          <img src="${qxBase(s.cover)}" alt="${qxUtil.esc(s.title)}">
          <span class="qx-slide__mask"></span>
          <div class="qx-slide__captions">
            <span class="qx-slide__tag">${qxUtil.esc(s.categoryName)} · ${qxUtil.esc(s.city)}</span>
            <h2 class="qx-slide__title">${qxUtil.esc(s.title)}</h2>
            <p class="qx-slide__meta">${s.days} 天行程 · 人均 ¥${s.cost} · 浏览 ${qxUtil.formatNum(s.views)}</p>
          </div>
        </a>`
      )
      .join('');
    dots.innerHTML = slides.map((_, i) => `<button data-i="${i}" class="${i === 0 ? 'is-active' : ''}" aria-label="第 ${i + 1} 张"></button>`).join('');
    const items = qxUtil.$$('.qx-slide', track);
    const dotEls = qxUtil.$$('button', dots);
    let index = 0;
    let timer = null;
    const show = (i) => {
      index = (i + items.length) % items.length;
      items.forEach((el, k) => el.classList.toggle('is-active', k === index));
      dotEls.forEach((el, k) => el.classList.toggle('is-active', k === index));
      if (onActive) onActive(index);
    };
    const play = () => {
      stop();
      timer = setInterval(() => show(index + 1), 5000);
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    root.querySelector('.qx-carousel__arrow--prev').addEventListener('click', () => {
      show(index - 1);
      play();
    });
    root.querySelector('.qx-carousel__arrow--next').addEventListener('click', () => {
      show(index + 1);
      play();
    });
    dots.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      show(Number(b.dataset.i));
      play();
    });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    play();
    return { show };
  },

  /** tab 选项卡：按按钮顺序切换面板（JS 效果 2） */
  tabs(root) {
    const btns = qxUtil.$$('.qx-tabs__btn', root);
    const panels = qxUtil.$$('[data-panel]', root);
    btns.forEach((btn) =>
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        panels.forEach((p) => p.classList.toggle('qx-hidden', p.dataset.panel !== btn.dataset.tab));
      })
    );
  },

  /** 数字滚动计数（配合 scroll 监听，元素进入视口后触发） */
  countUp(el, target) {
    const start = performance.now();
    const from = 0;
    const dur = 1200;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  /** 滚动进入视口的淡入动画 + 数字计数 */
  reveal() {
    const els = qxUtil.$$('.qx-reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          qxUtil.$$('[data-count]', en.target).forEach((n) => qxFx.countUp(n, Number(n.dataset.count)));
          io.unobserve(en.target);
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
  },

  /** Canvas 粒子背景：首页首屏（动画 1，requestAnimationFrame） */
  particles(canvas) {
    const ctx = canvas.getContext('2d');
    let w = canvas.clientWidth;
    let h = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const count = Math.min(60, Math.floor(w / 24));
    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.4 + 1,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35
    }));
    let running = true;
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      dots.forEach((d, i) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 118, 110, 0.28)';
        ctx.fill();
        for (let j = i + 1; j < dots.length; j += 1) {
          const o = dots[j];
          const dist = Math.hypot(d.x - o.x, d.y - o.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(o.x, o.y);
            ctx.strokeStyle = 'rgba(15, 118, 110, ' + (0.14 * (1 - dist / 120)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(draw);
    });
  },

  /** 卡片结构复用 */
  travelCard(t) {
    return `<a class="qx-card qx-reveal" href="${qxBase('travel-detail.html')}?id=${t.id}">
      <div class="qx-card__cover">
        <img src="${qxBase(t.cover)}" alt="${qxUtil.esc(t.title)}" loading="lazy">
        <span class="qx-card__badge">${qxUtil.esc(t.categoryName)}</span>
        ${t.recommend ? '<span class="qx-card__hot">编辑推荐</span>' : ''}
      </div>
      <div class="qx-card__body">
        <h3 class="qx-card__title">${qxUtil.esc(t.title)}</h3>
        <p class="qx-card__summary">${qxUtil.esc(t.summary)}</p>
        <div class="qx-card__meta">
          <span>${qxUtil.icon('pin')}${qxUtil.esc(t.city)}</span>
          <span>${qxUtil.icon('clock')}${t.days} 天</span>
          <span>${qxUtil.icon('eye')}${qxUtil.formatNum(t.views)}</span>
        </div>
      </div>
    </a>`;
  }
};

/* 页面初始化：渲染公共布局 */
document.addEventListener('DOMContentLoaded', () => {
  const active = document.body.dataset.nav || '';
  qxLayout.renderHeader(active);
  qxLayout.renderFooter();
  qxFx.reveal();
});
