/*!
 * 千寻旅记 · 攻略列表页脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-03
 * 核心：URL 参数（categoryId / kw / sort / page）与筛选状态双向同步，刷新页面保持筛选条件
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const state = {
    categoryId: Number(qxUtil.query('categoryId') || 0),
    kw: qxUtil.query('kw') || '',
    sort: qxUtil.query('sort') || 'recent',
    page: Number(qxUtil.query('page') || 1),
    size: 9
  };
  const catsHost = document.getElementById('qx-filter-cats');
  const kwInput = document.getElementById('qx-filter-kw');
  const sortSelect = document.getElementById('qx-filter-sort');
  const listHost = document.getElementById('qx-list');
  const pagerHost = document.getElementById('qx-pager');
  const resultText = document.getElementById('qx-result-text');
  kwInput.value = state.kw;
  sortSelect.value = state.sort;

  let categories = [];

  /** 把当前筛选状态写回地址栏，便于分享与回退 */
  const syncUrl = () => {
    const params = new URLSearchParams();
    if (state.categoryId) params.set('categoryId', state.categoryId);
    if (state.kw) params.set('kw', state.kw);
    if (state.sort !== 'recent') params.set('sort', state.sort);
    if (state.page > 1) params.set('page', state.page);
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params.toString() : ''));
  };

  const renderPager = (total) => {
    const pages = Math.max(1, Math.ceil(total / state.size));
    const items = [];
    items.push(`<button data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>上一页</button>`);
    for (let i = 1; i <= pages; i += 1) {
      if (pages > 7 && Math.abs(i - state.page) > 2 && i !== 1 && i !== pages) {
        if (i === 2 || i === pages - 1) items.push('<button disabled>…</button>');
        continue;
      }
      items.push(`<button data-page="${i}" class="${i === state.page ? 'is-active' : ''}">${i}</button>`);
    }
    items.push(`<button data-page="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''}>下一页</button>`);
    pagerHost.innerHTML = items.join('');
  };

  const load = async () => {
    syncUrl();
    listHost.innerHTML = Array.from({ length: 3 }, () => '<div class="qx-skeleton" style="height:320px"></div>').join('');
    try {
      const data = await qxApi.get('/api/travels', {
        categoryId: state.categoryId || undefined,
        kw: state.kw || undefined,
        sort: state.sort,
        page: state.page,
        size: state.size
      });
      const cat = categories.find((c) => c.id === state.categoryId);
      document.getElementById('qx-page-title').textContent = cat ? cat.name + '攻略' : state.kw ? `“${state.kw}” 的搜索结果` : '全部旅行攻略';
      document.getElementById('qx-page-sub').textContent = cat ? cat.description : '从城市漫步到海岛度假，找到适合你的下一段旅程';
      resultText.textContent = `共找到 ${data.total} 篇攻略，第 ${data.page} / ${Math.max(1, Math.ceil(data.total / state.size))} 页`;
      listHost.innerHTML = data.list.length
        ? data.list.map((t) => qxFx.travelCard(t)).join('')
        : '<div class="qx-empty" style="grid-column:1/-1">没有找到匹配的攻略，试试更换分类或关键词</div>';
      renderPager(data.total);
      qxFx.reveal();
    } catch (err) {
      listHost.innerHTML = `<div class="qx-empty" style="grid-column:1/-1">${qxUtil.esc(err.message)}</div>`;
    }
  };

  pagerHost.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-page]');
    if (!btn || btn.disabled) return;
    state.page = Number(btn.dataset.page);
    load();
    window.scrollTo({ top: 280, behavior: 'smooth' });
  });

  // 关键词过滤：input 事件防抖后请求接口（JS 效果 4：搜索过滤）
  kwInput.addEventListener(
    'input',
    qxUtil.debounce(() => {
      state.kw = kwInput.value.trim();
      state.page = 1;
      load();
    }, 350)
  );
  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    state.page = 1;
    load();
  });

  try {
    categories = await qxApi.get('/api/categories');
  } catch (e) {
    categories = [];
  }
  const chips = [{ id: 0, name: '全部' }].concat(categories.map((c) => ({ id: c.id, name: c.name })));
  catsHost.innerHTML = chips
    .map((c) => `<button class="qx-chip ${c.id === state.categoryId ? 'is-active' : ''}" data-id="${c.id}">${qxUtil.esc(c.name)}</button>`)
    .join('');
  catsHost.addEventListener('click', (e) => {
    const chip = e.target.closest('.qx-chip');
    if (!chip) return;
    qxUtil.$$('.qx-chip', catsHost).forEach((c) => c.classList.toggle('is-active', c === chip));
    state.categoryId = Number(chip.dataset.id);
    state.page = 1;
    load();
  });
  load();
});
