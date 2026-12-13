/*!
 * 千寻旅记 · 首页脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-02
 * 接口：/api/travels/banners、/api/categories、/api/travels/rank、/api/travels
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  qxLayout.renderBackTop();
  qxFx.particles(document.getElementById('qx-hero-canvas'));
  qxFx.tabs(document.getElementById('qx-rank'));

  try {
    // 1. 轮播 + 榜单 + 分类 + 列表 并行请求，缩短首屏时间
    const [banners, cats, rank, recommend, latest] = await Promise.all([
      qxApi.get('/api/travels/banners'),
      qxApi.get('/api/categories'),
      qxApi.get('/api/travels/rank'),
      qxApi.get('/api/travels', { size: 6, sort: 'hot' }),
      qxApi.get('/api/travels', { size: 6, sort: 'recent' })
    ]);

    // 2. 轮播图（JS 效果 1）
    qxFx.carousel(document.getElementById('qx-carousel'), banners);

    // 3. 分类入口
    document.getElementById('qx-cats').innerHTML = cats
      .map(
        (c) => `<a class="qx-cat qx-reveal" href="travel-list.html?categoryId=${c.id}">
          <span class="qx-cat__icon">${qxUtil.icon(c.icon)}</span>
          <span>
            <span class="qx-cat__name">${qxUtil.esc(c.name)}</span>
            <span class="qx-cat__count">${c.travelCount} 篇攻略</span>
          </span>
        </a>`
      )
      .join('');

    // 4. 榜单（tab 切换为 JS 效果 2）
    const row = (t, i, extra) => `<li data-id="${t.id}">
        <span class="qx-rank__no">${i + 1}</span>
        <span class="qx-rank__title" title="${qxUtil.esc(t.title)}">${qxUtil.esc(t.title)}</span>
        <span class="qx-rank__num">${extra}</span></li>`;
    document.getElementById('qx-rank-hot').innerHTML = rank.hot.map((t, i) => row(t, i, qxUtil.formatNum(t.views) + ' 阅读')).join('');
    document.getElementById('qx-rank-fav').innerHTML = rank.fav.map((t, i) => row(t, i, t.favCount + ' 收藏')).join('');
    document.getElementById('qx-rank').addEventListener('click', (e) => {
      const li = e.target.closest('li[data-id]');
      if (li) location.href = 'travel-detail.html?id=' + li.dataset.id;
    });

    // 5. 推荐与最新攻略
    document.getElementById('qx-recommend').innerHTML = recommend.list.map((t) => qxFx.travelCard(t)).join('');
    document.getElementById('qx-latest').innerHTML = latest.list.map((t) => qxFx.travelCard(t)).join('');

    // 6. 统计数字：滚动进入视口后从 0 计数（JS 效果 3）
    document.getElementById('qx-stat-travels').dataset.count = String(recommend.total);
    document.getElementById('qx-stat-views').dataset.count = String(rank.hot.reduce((s, t) => s + t.views, 0) * 3);
    qxFx.reveal();
  } catch (err) {
    qxUtil.toast(err.message || '数据加载失败', true);
  }
});
