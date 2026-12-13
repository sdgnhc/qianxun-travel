/*!
 * 千寻旅记 · 高级搜索页脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-03
 * 接口：GET /api/travels/search?kw=&page=&size=
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('qx-search-form');
  const kwInput = document.getElementById('qx-search-kw');
  const listHost = document.getElementById('qx-search-list');
  const pagerHost = document.getElementById('qx-search-pager');
  const meta = document.getElementById('qx-search-meta');
  const historyHost = document.getElementById('qx-search-history');
  const sugHost = document.getElementById('qx-search-sug');
  const PAGE_SIZE = 9;
  let kw = qxUtil.query('kw') || '';
  let page = Number(qxUtil.query('page') || 1);

  const paintHistory = () => {
    const list = JSON.parse(localStorage.getItem(qxStorage.HISTORY) || '[]');
    historyHost.innerHTML = list.length
      ? list.map((h) => `<button class="qx-chip" data-h="${qxUtil.esc(h)}">${qxUtil.icon('clock')} ${qxUtil.esc(h)}</button>`).join('') +
        '<button class="qx-chip" id="qx-clear-h">清空历史</button>'
      : '<span class="qx-text-muted" style="font-size:13px">暂无搜索历史，收藏一个关键词试试</span>';
  };

  const search = async () => {
    const params = new URLSearchParams();
    if (kw) params.set('kw', kw);
    if (page > 1) params.set('page', page);
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params.toString() : ''));
    kwInput.value = kw;
    listHost.innerHTML = '<div class="qx-skeleton" style="height:320px"></div><div class="qx-skeleton" style="height:320px"></div><div class="qx-skeleton" style="height:320px"></div>';
    try {
      const data = await qxApi.get('/api/travels/search', { kw, page, size: PAGE_SIZE });
      meta.textContent = kw ? `“${kw}” 共找到 ${data.total} 篇攻略` : '请输入关键词开始搜索';
      sugHost.innerHTML = (data.suggestions || []).map((s) => `<button class="qx-chip" data-sug="${qxUtil.esc(s)}">${qxUtil.icon('search')} ${qxUtil.esc(s)}</button>`).join('');
      listHost.innerHTML = data.list.length
        ? data.list.map((t) => qxFx.travelCard(t)).join('')
        : '<div class="qx-empty" style="grid-column:1/-1">没有找到相关攻略，换个关键词试试</div>';
      const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
      pagerHost.innerHTML =
        pages > 1
          ? Array.from({ length: pages }, (_, i) => `<button data-page="${i + 1}" class="${i + 1 === page ? 'is-active' : ''}">${i + 1}</button>`).join('')
          : '';
      qxFx.reveal();
    } catch (err) {
      listHost.innerHTML = `<div class="qx-empty" style="grid-column:1/-1">${qxUtil.esc(err.message)}</div>`;
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    kw = kwInput.value.trim();
    page = 1;
    if (kw) {
      const list = JSON.parse(localStorage.getItem(qxStorage.HISTORY) || '[]').filter((x) => x !== kw);
      list.unshift(kw);
      localStorage.setItem(qxStorage.HISTORY, JSON.stringify(list.slice(0, 8)));
      paintHistory();
    }
    search();
  });
  historyHost.addEventListener('click', (e) => {
    if (e.target.closest('#qx-clear-h')) {
      localStorage.removeItem(qxStorage.HISTORY);
      paintHistory();
      return;
    }
    const chip = e.target.closest('[data-h]');
    if (chip) {
      kw = chip.dataset.h;
      page = 1;
      search();
    }
  });
  sugHost.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-sug]');
    if (!chip) return;
    kw = chip.dataset.sug;
    page = 1;
    search();
  });
  pagerHost.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-page]');
    if (!btn) return;
    page = Number(btn.dataset.page);
    search();
    window.scrollTo({ top: 300, behavior: 'smooth' });
  });

  paintHistory();
  if (kw) search();
});
