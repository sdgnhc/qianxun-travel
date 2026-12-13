/*!
 * 千寻旅记 · 后台公共脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 功能：后台登录守卫（admin 角色）、导航高亮、通用分页与弹窗表单、增删改查请求封装
 */
'use strict';

const qxAdmin = {
  /** 后台守卫：无 token 或非 admin 角色，跳转后台登录页 */
  async guard() {
    if (!qxAuth.getToken()) {
      location.href = 'login.html';
      return null;
    }
    try {
      const me = await qxApi.get('/api/user/info');
      if (me.role !== 'admin') {
        qxAuth.clear();
        location.href = 'login.html';
        return null;
      }
      qxAuth.save(qxAuth.getToken(), me);
      const nameEl = document.getElementById('qx-admin-name');
      if (nameEl) nameEl.textContent = me.nickname + '（' + me.username + '）';
      return me;
    } catch (e) {
      location.href = 'login.html';
      return null;
    }
  },

  initNav(active) {
    document.querySelectorAll('#qx-admin-nav a[data-nav]').forEach((a) => {
      a.classList.toggle('is-active', a.dataset.nav === active);
    });
    const logout = document.getElementById('qx-admin-logout');
    if (logout) logout.addEventListener('click', () => qxAuth.logout());
  },

  /** 通用分页渲染 */
  pager(host, data, onGo) {
    const pages = Math.max(1, Math.ceil(data.total / data.size));
    host.innerHTML = [
      `<span style="margin-right:12px;color:#64748b;font-size:13px">共 ${data.total} 条，第 ${data.page}/${pages} 页</span>`,
      `<button data-p="${data.page - 1}" ${data.page <= 1 ? 'disabled' : ''}>上一页</button>`,
      `<button data-p="${data.page + 1}" ${data.page >= pages ? 'disabled' : ''}>下一页</button>`
    ].join('');
    host.onclick = (e) => {
      const btn = e.target.closest('button[data-p]');
      if (btn && !btn.disabled) onGo(Number(btn.dataset.p));
    };
  },

  /** 打开弹窗表单；返回 null 表示取消 */
  openModal({ title, fields, values = {}, onSubmit }) {
    const modal = document.getElementById('qx-modal');
    modal.querySelector('h3').textContent = title;
    const form = modal.querySelector('form');
    form.innerHTML = fields
      .map((f) => {
        const val = values[f.key] != null ? values[f.key] : f.default != null ? f.default : '';
        if (f.type === 'textarea') {
          return `<div class="qx-field"><label>${f.label}</label><textarea name="${f.key}">${qxUtil.esc(Array.isArray(val) ? val.join('\n\n') : val)}</textarea></div>`;
        }
        if (f.type === 'select') {
          return `<div class="qx-field"><label>${f.label}</label><select class="qx-select" name="${f.key}" style="width:100%;height:42px">${f.options
            .map((o) => `<option value="${o.value}" ${String(o.value) === String(val) ? 'selected' : ''}>${qxUtil.esc(o.label)}</option>`)
            .join('')}</select></div>`;
        }
        return `<div class="qx-field"><label>${f.label}</label><input name="${f.key}" type="${f.type || 'text'}" value="${qxUtil.esc(Array.isArray(val) ? val.join('，') : val)}"></div>`;
      })
      .join('');
    modal.classList.add('is-open');
    return new Promise((resolve) => {
      const close = () => {
        modal.classList.remove('is-open');
        form.onsubmit = null;
        modal.querySelector('.qx-modal__cancel').onclick = null;
      };
      const saveBtn = modal.querySelector('.qx-modal__save');
      if (saveBtn) saveBtn.onclick = () => form.requestSubmit();
      modal.querySelector('.qx-modal__cancel').onclick = () => {
        close();
        resolve(null);
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        const data = {};
        fields.forEach((f) => {
          const el = form.elements[f.key];
          if (!el) return;
          let v = el.value;
          if (f.type === 'number') v = Number(v);
          if (f.type === 'textarea' && f.split) v = String(v).split(/\n+/).map((x) => x.trim()).filter(Boolean);
          if (f.type === 'tags' && typeof v === 'string') v = v.split(/[,，\s]+/).filter(Boolean);
          data[f.key] = v;
        });
        Promise.resolve(onSubmit(data))
          .then((okFlag) => {
            if (okFlag !== false) {
              close();
              resolve(data);
            }
          })
          .catch((err) => qxUtil.toast(err.message, true));
      };
    });
  },

  confirm(message) {
    return window.confirm(message);
  }
};
