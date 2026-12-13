/*!
 * 千寻旅记 · 后台评论管理
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 接口：GET/POST /api/admin/comments、PUT/DELETE /api/admin/comments/:id
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await qxAdmin.guard())) return;
  qxAdmin.initNav('comments');

  const state = { kw: '', page: 1, size: 8 };
  const rowsHost = document.getElementById('qx-rows');
  const pagerHost = document.getElementById('qx-page');
  const searchInput = document.getElementById('qx-search');
  let travels = [];
  try {
    travels = (await qxApi.get('/api/travels', { size: 50 })).list;
  } catch (e) {
    travels = [];
  }
  const travelTitle = (id) => (travels.find((t) => t.id === id) || {}).title || '攻略 #' + id;
  const fields = () => [
    { key: 'travelId', label: '所属攻略', type: 'select', options: travels.map((t) => ({ value: t.id, label: t.title.slice(0, 22) })) },
    { key: 'nickname', label: '评论人昵称' },
    { key: 'rating', label: '评分（1-5）', type: 'number', default: 5 },
    { key: 'status', label: '状态', type: 'select', options: [{ value: 1, label: '显示' }, { value: 0, label: '隐藏' }] },
    { key: 'content', label: '评论内容', type: 'textarea' }
  ];

  const render = (data) => {
    rowsHost.innerHTML = data.list.length
      ? data.list
          .map(
            (c) => `<tr>
              <td>${c.id}</td>
              <td style="max-width:220px">${qxUtil.esc(travelTitle(c.travelId))}</td>
              <td>${qxUtil.esc(c.nickname)}</td>
              <td><span class="qx-rating">${'★'.repeat(c.rating)}</span></td>
              <td style="max-width:320px">${qxUtil.esc(c.content)}</td>
              <td>${c.status ? '<span class="qx-badge qx-badge--on">显示</span>' : '<span class="qx-badge qx-badge--off">隐藏</span>'}</td>
              <td>${qxUtil.formatDate(c.createdAt, true)}</td>
              <td><div class="qx-row-actions"><button data-edit="${c.id}">编辑</button><button class="is-danger" data-del="${c.id}">删除</button></div></td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="8" style="text-align:center;color:#94a3b8;padding:36px">暂无数据</td></tr>';
    qxAdmin.pager(pagerHost, data, (p) => {
      state.page = p;
      load();
    });
    rowsHost._data = data.list;
  };

  const load = async () => {
    try {
      render(await qxApi.get('/api/admin/comments', { kw: state.kw, page: state.page, size: state.size }));
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  };

  const openEdit = (row) =>
    qxAdmin.openModal({
      title: row ? `编辑评论 #${row.id}` : '新增评论',
      fields: fields(),
      values: row || { rating: 5, status: 1 },
      onSubmit: async (body) => {
        if (!String(body.content || '').trim()) throw new Error('评论内容不能为空');
        if (row) await qxApi.put('/api/admin/comments/' + row.id, body);
        else await qxApi.post('/api/admin/comments', body);
        qxUtil.toast(row ? '已保存' : '新增成功');
        load();
      }
    });

  searchInput.addEventListener(
    'input',
    qxUtil.debounce(() => {
      state.kw = searchInput.value.trim();
      state.page = 1;
      load();
    }, 300)
  );
  document.getElementById('qx-add').addEventListener('click', () => openEdit(null));
  rowsHost.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit]');
    const delBtn = e.target.closest('[data-del]');
    if (editBtn) openEdit((rowsHost._data || []).find((c) => c.id === Number(editBtn.dataset.edit)));
    if (delBtn && window.confirm('确定删除这条评论？')) {
      qxApi
        .del('/api/admin/comments/' + delBtn.dataset.del)
        .then(() => {
          qxUtil.toast('删除成功');
          load();
        })
        .catch((err) => qxUtil.toast(err.message, true));
    }
  });
  load();
});
