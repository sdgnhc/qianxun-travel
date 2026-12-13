/*!
 * 千寻旅记 · 后台攻略管理
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 接口：GET/POST /api/admin/travels、PUT/DELETE /api/admin/travels/:id（均需登录）
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await qxAdmin.guard())) return;
  qxAdmin.initNav('travels');

  const state = { kw: '', categoryId: 0, page: 1, size: 8 };
  const rowsHost = document.getElementById('qx-rows');
  const pagerHost = document.getElementById('qx-page');
  const searchInput = document.getElementById('qx-search');
  const catSelect = document.getElementById('qx-category');
  let categories = [];

  try {
    categories = await qxApi.get('/api/categories');
    catSelect.innerHTML = '<option value="0">全部分类</option>' + categories.map((c) => `<option value="${c.id}">${qxUtil.esc(c.name)}</option>`).join('');
  } catch (e) {
    categories = [];
  }

  const fields = () => [
    { key: 'title', label: '标题', default: '' },
    { key: 'categoryId', label: '分类', type: 'select', options: categories.map((c) => ({ value: c.id, label: c.name })) },
    { key: 'city', label: '城市' },
    { key: 'province', label: '省份' },
    { key: 'author', label: '作者' },
    { key: 'days', label: '天数', type: 'number', default: 2 },
    { key: 'cost', label: '人均预算', type: 'number', default: 1000 },
    { key: 'bestSeason', label: '最佳季节' },
    { key: 'cover', label: '封面', type: 'select', options: Array.from({ length: 12 }, (_, i) => ({ value: `images/travel-${i + 1}.svg`, label: `封面 ${i + 1}` })) },
    { key: 'tags', label: '标签（逗号分隔）', type: 'tags' },
    { key: 'recommend', label: '编辑推荐', type: 'select', options: [{ value: 0, label: '否' }, { value: 1, label: '是' }] },
    { key: 'summary', label: '摘要', type: 'textarea' },
    { key: 'content', label: '正文（每个自然段一行）', type: 'textarea', split: true }
  ];

  const render = (data) => {
    const catName = (id) => (categories.find((c) => c.id === id) || {}).name || '未分类';
    rowsHost.innerHTML = data.list.length
      ? data.list
          .map(
            (t) => `<tr>
              <td>${t.id}</td>
              <td><img class="qx-thumb" src="../${qxUtil.esc(t.cover)}" alt=""></td>
              <td style="max-width:280px">${qxUtil.esc(t.title)}</td>
              <td>${qxUtil.esc(catName(t.categoryId))}</td>
              <td>${qxUtil.esc(t.city)}</td>
              <td>${t.days}</td>
              <td>¥${t.cost}</td>
              <td>${qxUtil.formatNum(t.views)}</td>
              <td>${qxUtil.esc(t.author)}</td>
              <td>${t.recommend ? '<span class="qx-badge qx-badge--on">推荐</span>' : '—'}</td>
              <td>${qxUtil.formatDate(t.createdAt, true)}</td>
              <td><div class="qx-row-actions">
                <button data-edit="${t.id}">编辑</button>
                <button class="is-danger" data-del="${t.id}">删除</button>
              </div></td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="12" style="text-align:center;color:#94a3b8;padding:36px">没有符合条件的数据</td></tr>';
    qxAdmin.pager(pagerHost, data, (p) => {
      state.page = p;
      load();
    });
    rowsHost._data = data.list;
  };

  const load = async () => {
    try {
      const data = await qxApi.get('/api/admin/travels', { kw: state.kw, categoryId: state.categoryId, page: state.page, size: state.size });
      render(data);
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  };

  const openEdit = async (row) => {
    const data = row || {};
    const values = { ...data, tags: (data.tags || []).join('，'), content: (data.content || []).join('\n\n') };
    const title = row ? `编辑攻略 #${row.id}` : '新增攻略';
    await qxAdmin.openModal({
      title,
      fields: fields(),
      values,
      onSubmit: async (body) => {
        if (!body.title.trim()) throw new Error('标题不能为空');
        if (row) await qxApi.put('/api/admin/travels/' + row.id, body);
        else await qxApi.post('/api/admin/travels', body);
        qxUtil.toast(row ? '已保存修改' : '新增成功');
        load();
      }
    });
  };

  searchInput.addEventListener(
    'input',
    qxUtil.debounce(() => {
      state.kw = searchInput.value.trim();
      state.page = 1;
      load();
    }, 300)
  );
  catSelect.addEventListener('change', () => {
    state.categoryId = Number(catSelect.value);
    state.page = 1;
    load();
  });
  document.getElementById('qx-add').addEventListener('click', () => openEdit(null));
  rowsHost.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit]');
    const delBtn = e.target.closest('[data-del]');
    if (editBtn) {
      const row = (rowsHost._data || []).find((t) => t.id === Number(editBtn.dataset.edit));
      openEdit(row);
    }
    if (delBtn) {
      const id = Number(delBtn.dataset.del);
      if (!window.confirm(`确定删除攻略 #${id} 吗？删除后不可恢复。`)) return;
      qxApi
        .del('/api/admin/travels/' + id)
        .then(() => {
          qxUtil.toast('删除成功');
          load();
        })
        .catch((err) => qxUtil.toast(err.message, true));
    }
  });
  load();
});
