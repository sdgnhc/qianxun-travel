/*!
 * 千寻旅记 · 攻略详情页脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-03
 * 接口：/api/travels/:id（详情）、/api/comments（列表 / 发表）、/api/favorites（收藏）
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  qxLayout.renderBackTop();
  const id = Number(qxUtil.query('id') || 0);
  const article = document.getElementById('qx-article');
  if (!id) {
    article.innerHTML = '<div class="qx-empty">缺少攻略编号（URL 应形如 travel-detail.html?id=1）<br><a class="qx-btn" style="margin-top:16px" href="travel-list.html">去列表页看看</a></div>';
    return;
  }

  let travel = null;
  try {
    travel = await qxApi.get('/api/travels/' + id);
  } catch (err) {
    article.innerHTML = `<div class="qx-empty">${qxUtil.esc(err.message)}<br><a class="qx-btn" style="margin-top:16px" href="travel-list.html">返回列表</a></div>`;
    return;
  }

  document.title = travel.title + ' · 千寻旅记';
  document.getElementById('qx-crumb-list').textContent = travel.categoryName;
  document.getElementById('qx-crumb-list').href = 'travel-list.html?categoryId=' + travel.categoryId;
  document.getElementById('qx-crumb-current').textContent = travel.city;

  // 1. 正文渲染（详情内容比列表更完整：正文分段、预算、最佳季节、作者等）
  article.innerHTML = `
    <h1 class="qx-article__title">${qxUtil.esc(travel.title)}</h1>
    <div class="qx-article__meta">
      <span><img class="qx-avatar" style="display:inline-block;width:28px;height:28px;vertical-align:middle" src="images/avatar-2.svg" alt=""> ${qxUtil.esc(travel.author)}</span>
      <span>发布于 ${qxUtil.formatDate(travel.createdAt)}</span>
      <span>${qxUtil.icon('eye')} ${qxUtil.formatNum(travel.views)} 次阅读</span>
      <span>${qxUtil.icon('comment')} <span id="qx-c-head">${travel.commentCount}</span> 条点评</span>
    </div>
    <div class="qx-article__tags">${travel.tags.map((t) => `<span class="qx-tag">${qxUtil.esc(t)}</span>`).join('')}
      <span class="qx-tag qx-tag--accent">${qxUtil.esc(travel.categoryName)}</span></div>
    <img class="qx-article__cover" src="${qxUtil.esc(travel.cover)}" alt="${qxUtil.esc(travel.title)}">
    <div class="qx-article__content">
      <p style="font-size:17px;color:#0f172a;font-weight:600;text-indent:0;background:#f0fdfa;padding:14px 18px;border-radius:12px;border-left:4px solid #0f766e">${qxUtil.esc(travel.summary)}</p>
      ${travel.content.map((p, i) => `<h3>第 ${i + 1} 部分</h3><p>${qxUtil.esc(p)}</p>`).join('')}
    </div>
    <div class="qx-article__actions">
      <button class="qx-btn qx-fav" id="qx-fav-btn">${qxUtil.icon('heart')} <span>收藏攻略</span></button>
      <button class="qx-btn qx-btn--ghost" id="qx-like-btn">${qxUtil.icon('like')} 有用 ${travel.likes}</button>
      <button class="qx-btn qx-btn--ghost" id="qx-share-btn">复制链接</button>
      <a class="qx-btn qx-btn--accent" style="margin-left:auto" href="planner.html?city=${encodeURIComponent(travel.city)}&days=${travel.days}">按这篇攻略排行程</a>
    </div>`;

  // 2. 侧栏：速览 + 相关推荐
  document.getElementById('qx-facts').innerHTML = `
    <div class="qx-fact"><dt>目的地</dt><dd>${qxUtil.esc(travel.province)} · ${qxUtil.esc(travel.city)}</dd></div>
    <div class="qx-fact"><dt>建议天数</dt><dd>${travel.days} 天</dd></div>
    <div class="qx-fact"><dt>人均预算</dt><dd>¥ ${travel.cost}</dd></div>
    <div class="qx-fact"><dt>最佳季节</dt><dd>${qxUtil.esc(travel.bestSeason)}</dd></div>
    <div class="qx-fact"><dt>作者</dt><dd>${qxUtil.esc(travel.author)}</dd></div>
    <div class="qx-fact"><dt>更新时间</dt><dd>${qxUtil.formatDate(travel.updatedAt || travel.createdAt)}</dd></div>`;
  document.getElementById('qx-related').innerHTML = travel.related
    .map(
      (t) => `<li data-id="${t.id}"><img src="${qxUtil.esc(t.cover)}" alt=""><div>
        <div class="qx-related__title">${qxUtil.esc(t.title)}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px">${qxUtil.esc(t.city)} · ${t.days} 天 · ¥${t.cost}</div></div></li>`
    )
    .join('');
  document.getElementById('qx-related').addEventListener('click', (e) => {
    const li = e.target.closest('li[data-id]');
    if (li) location.href = 'travel-detail.html?id=' + li.dataset.id;
  });

  // 3. 收藏：先读本地缓存展示状态，再与接口同步（JS 效果 5：本地存储）
  const favBtn = document.getElementById('qx-fav-btn');
  const favKey = 'qx_fav_' + travel.id;
  const paintFav = (on) => {
    favBtn.classList.toggle('is-active', on);
    favBtn.querySelector('span').textContent = on ? '已收藏' : '收藏攻略';
  };
  paintFav(localStorage.getItem(favKey) === '1');
  favBtn.addEventListener('click', async () => {
    if (!qxAuth.getToken()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('travel-detail.html?id=' + travel.id);
      return;
    }
    const next = localStorage.getItem(favKey) !== '1';
    try {
      if (next) {
        await qxApi.post('/api/favorites', { travelId: travel.id });
      } else {
        await qxApi.del('/api/favorites/' + travel.id);
      }
      localStorage.setItem(favKey, next ? '1' : '0');
      paintFav(next);
      qxUtil.toast(next ? '已加入收藏，可在个人中心查看' : '已取消收藏');
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  });
  if (qxAuth.getToken()) {
    try {
      const favs = await qxApi.get('/api/favorites');
      paintFav(favs.some((f) => f.travelId === travel.id));
    } catch (e) {
      /* 未登录或网络异常时保持本地状态 */
    }
  }

  // 4. 点赞（本地存储记录，防止重复点击）
  const likeBtn = document.getElementById('qx-like-btn');
  let liked = localStorage.getItem('qx_liked_' + travel.id) === '1';
  let likes = travel.likes;
  const label = () => {
    likeBtn.innerHTML = `${qxUtil.icon('like')} 有用 ${likes}`;
    likeBtn.classList.toggle('is-active', liked);
    likeBtn.style.background = liked ? 'var(--qx-primary-light)' : '';
  };
  label();
  likeBtn.addEventListener('click', () => {
    const on = localStorage.getItem('qx_liked_' + travel.id) !== '1';
    if (on) likes += 1;
    else likes -= 1;
    localStorage.setItem('qx_liked_' + travel.id, on ? '1' : '0');
    liked = on;
    label();
    qxUtil.toast(on ? '感谢你的支持' : '已取消');
  });

  // 5. 分享：复制当前链接
  document.getElementById('qx-share-btn').addEventListener('click', async () => {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      qxUtil.toast('链接已复制到剪贴板');
    } catch (e) {
      qxUtil.toast(url);
    }
  });

  // 6. 评论：接口加载 + 表单提交（表单校验：非空、长度）
  const countEl = document.getElementById('qx-comment-count');
  const listEl = document.getElementById('qx-comment-list');
  const renderComments = (rows) => {
    countEl.textContent = `（${rows.length} 条）`;
    document.getElementById('qx-c-head').textContent = rows.length;
    listEl.innerHTML = rows.length
      ? rows
          .map(
            (c) => `<div class="qx-comment">
              <img class="qx-avatar" src="${qxUtil.esc(c.avatar)}" alt="">
              <div>
                <div class="qx-comment__head"><span class="qx-comment__name">${qxUtil.esc(c.nickname)}</span>
                  <span class="qx-rating">${'★'.repeat(c.rating)}${'☆'.repeat(5 - c.rating)}</span>
                  <span class="qx-comment__time">${qxUtil.timeAgo(c.createdAt)}</span></div>
                <div class="qx-comment__body">${qxUtil.esc(c.content)}</div>
              </div></div>`
          )
          .join('')
      : '<div class="qx-empty">还没有点评，来做第一个分享的人吧</div>';
  };
  const loadComments = async () => {
    try {
      renderComments(await qxApi.get('/api/comments', { travelId: travel.id }));
    } catch (e) {
      listEl.innerHTML = '<div class="qx-empty">评论加载失败</div>';
    }
  };
  const input = document.getElementById('qx-comment-input');
  const tip = document.getElementById('qx-comment-tip');
  input.addEventListener('input', () => {
    tip.textContent = `${input.value.length}/200`;
  });
  document.getElementById('qx-comment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = input.value.trim();
    if (!content) {
      qxUtil.toast('评论内容不能为空', true);
      return;
    }
    if (!qxAuth.getToken()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('travel-detail.html?id=' + travel.id);
      return;
    }
    try {
      await qxApi.post('/api/comments', { travelId: travel.id, content, rating: Number(document.getElementById('qx-comment-rating').value) });
      input.value = '';
      tip.textContent = '0/200';
      qxUtil.toast('评论发表成功');
      loadComments();
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  });
  loadComments();

  // 7. 阅读进度条（滚动监听）
  const bar = document.getElementById('qx-progress');
  window.addEventListener(
    'scroll',
    () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
    },
    { passive: true }
  );
});
