/*!
 * 千寻旅记 · 后台分类管理
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 接口：GET/POST /api/admin/categories、PUT/DELETE /api/admin/categories/:id
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await qxAdmin.guard())) return;
  qxAdmin.initNav('categories');

  const state = { kw: '', page: 1, size: 8 };
  const rowsHost = document.getElementById('qx-rows');
  const pagerHost = document.getElementById('qx-page');
  const searchInput = document.getElementById('qx-search');
  const ICON_OPTIONS = ['trail', 'mountain', 'sun', 'landmark', 'food', 'map', 'pin'];
  const fields = () => [
    { key: 'name', label: '分类名称' },
    { key: 'slug', label: '标识（英文小写）' },
    { key: 'icon', label: '图标', type: 'select', options: ICON_OPTIONS.map((i) => ({ value: i, label: i })) },
    { key: 'sort', label: '排序（越小越靠前）', type: 'number', default: 99 },
    { key: 'status', label: '状态', type: 'select', options: [{ value: 1, label: '启用' }, { value: 0, label: '停用' }] },
    { key: 'description', label: '分类说明', type: 'textarea' }
  ];

  const render = (data) => {
    rowsHost.innerHTML = data.list.length
      ? data.list
          .map(
            (c) => `<tr>
              <td>${c.id}</td>
              <td><img src="../images/icon-${qxUtil.esc(c.icon)}.svg" alt="" style="width:26px;height:26px"></td>
              <td><b>${qxUtil.esc(c.name)}</b></td>
              <td><code>${qxUtil.esc(c.slug)}</code></td>
              <td>${c.sort}</td>
              <td>${c.status ? '<span class="qx-badge qx-badge--on">启用</span>' : '<span class="qx-badge qx-badge--off">停用</span>'}</td>
              <td style="max-width:320px;color:#475569">${qxUtil.esc(c.description || '')}</td>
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
      render(await qxApi.get('/api/admin/categories', { kw: state.kw, page: state.page, size: state.size }));
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  };

  const openEdit = (row) =>
    qxAdmin.openModal({
      title: row ? `编辑分类 #${row.id}` : '新增分类',
      fields: fields(),
      values: row || {},
      onSubmit: async (body) => {
        if (!/^[a-z][a-z0-9-]{1,19}$/.test(body.slug)) throw new Error('标识需为 2-20 位小写字母、数字或连字符');
        if (row) await qxApi.put('/api/admin/categories/' + row.id, body);
        else await qxApi.post('/api/admin/categories', body);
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
    if (delBtn && window.confirm('确定删除该分类？其下攻略将显示为未分类。')) {
      qxApi
        .del('/api/admin/categories/' + delBtn.dataset.del)
        .then(() => {
          qxUtil.toast('删除成功');
          load();
        })
        .catch((err) => qxUtil.toast(err.message, true));
    }
  });
  load();
});
