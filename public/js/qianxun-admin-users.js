/*!
 * 千寻旅记 · 后台用户管理
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 接口：GET/POST /api/admin/users、PUT/DELETE /api/admin/users/:id
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await qxAdmin.guard())) return;
  qxAdmin.initNav('users');

  const state = { kw: '', page: 1, size: 8 };
  const rowsHost = document.getElementById('qx-rows');
  const pagerHost = document.getElementById('qx-page');
  const searchInput = document.getElementById('qx-search');
  const fields = (editing) => [
    { key: 'username', label: '用户名' },
    { key: 'nickname', label: '昵称' },
    { key: 'email', label: '邮箱' },
    { key: 'phone', label: '手机号' },
    { key: 'role', label: '角色', type: 'select', options: [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }] },
    { key: 'status', label: '状态', type: 'select', options: [{ value: 1, label: '正常' }, { value: 0, label: '禁用' }] },
    { key: 'password', label: editing ? '重置密码（留空则不修改）' : '初始密码', type: 'password' }
  ];

  const render = (data) => {
    rowsHost.innerHTML = data.list.length
      ? data.list
          .map(
            (u) => `<tr>
              <td>${u.id}</td>
              <td><div style="display:flex;align-items:center;gap:8px"><img class="qx-avatar" style="width:30px;height:30px" src="../${qxUtil.esc(u.avatar)}" alt=""> ${qxUtil.esc(u.nickname)}<small style="color:#94a3b8">@${qxUtil.esc(u.username)}</small></div></td>
              <td>${qxUtil.esc(u.email || '')}</td>
              <td>${qxUtil.esc(u.phone || '')}</td>
              <td><span class="qx-badge ${u.role === 'admin' ? 'qx-badge--admin' : 'qx-badge--user'}">${u.role === 'admin' ? '管理员' : '普通用户'}</span></td>
              <td>${u.status ? '<span class="qx-badge qx-badge--on">正常</span>' : '<span class="qx-badge qx-badge--off">禁用</span>'}</td>
              <td>${qxUtil.formatDate(u.createdAt, true)}</td>
              <td><div class="qx-row-actions"><button data-edit="${u.id}">编辑</button><button class="is-danger" data-del="${u.id}">删除</button></div></td>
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
      render(await qxApi.get('/api/admin/users', { kw: state.kw, page: state.page, size: state.size }));
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  };

  const openEdit = (row) =>
    qxAdmin.openModal({
      title: row ? `编辑用户 #${row.id}` : '新增用户',
      fields: fields(!!row),
      values: row || { role: 'user', status: 1 },
      onSubmit: async (body) => {
        if (!/^[A-Za-z0-9_]{3,16}$/.test(body.username || '')) throw new Error('用户名需为 3-16 位字母、数字或下划线');
        if (!row && String(body.password || '').length < 6) throw new Error('初始密码至少 6 位');
        if (row) await qxApi.put('/api/admin/users/' + row.id, body);
        else await qxApi.post('/api/admin/users', body);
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
    if (editBtn) openEdit((rowsHost._data || []).find((u) => u.id === Number(editBtn.dataset.edit)));
    if (delBtn) {
      const row = (rowsHost._data || []).find((u) => u.id === Number(delBtn.dataset.del));
      const me = qxAuth.getUser();
      if (row && me && row.username === me.username) {
        qxUtil.toast('不能删除当前登录的账号', true);
        return;
      }
      if (!window.confirm(`确定删除用户 ${row ? row.username : ''}？`)) return;
      qxApi
        .del('/api/admin/users/' + delBtn.dataset.del)
        .then(() => {
          qxUtil.toast('删除成功');
          load();
        })
        .catch((err) => qxUtil.toast(err.message, true));
    }
  });
  load();
});
