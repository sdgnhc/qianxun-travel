/*!
 * 千寻旅记 · 个人中心脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-04
 * 接口：/api/user/info、/api/user/profile、/api/favorites、/api/comments
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!qxAuth.requireLogin()) return;

  const user = qxAuth.getUser() || {};
  const paintUser = (u) => {
    document.getElementById('qx-me-avatar').src = u.avatar || 'images/avatar-1.svg';
    document.getElementById('qx-me-name').textContent = u.nickname || u.username;
    document.getElementById('qx-me-bio').textContent = u.bio || '还没有填写简介';
    const role = document.getElementById('qx-me-role');
    role.textContent = u.role === 'admin' ? '管理员' : '普通用户';
    role.classList.toggle('qx-tag--accent', u.role === 'admin');
    const days = u.createdAt ? Math.max(1, Math.floor((new Date('2026-12-10T00:00:00+08:00') - new Date(u.createdAt.replace(' ', 'T') + '+08:00')) / 86400000)) : 1;
    document.getElementById('qx-me-day').textContent = String(days);
    document.getElementById('qx-s-nickname').value = u.nickname || '';
    document.getElementById('qx-s-email').value = u.email || '';
    document.getElementById('qx-s-phone').value = u.phone || '';
    document.getElementById('qx-s-bio').value = u.bio || '';
  };
  paintUser(user);

  // 1. 从接口获取最新用户信息（登录态校验：token 失效会被 401 拦截）
  let me = user;
  try {
    me = await qxApi.get('/api/user/info');
    qxAuth.save(qxAuth.getToken(), me);
    paintUser(me);
  } catch (e) {
    return;
  }

  // 2. 收藏列表
  const favHost = document.getElementById('qx-fav-list');
  const loadFavs = async () => {
    try {
      const rows = await qxApi.get('/api/favorites');
      document.getElementById('qx-me-fav').textContent = String(rows.length);
      favHost.innerHTML = rows.length
        ? rows
            .map(
              (f) => `<div class="qx-mini-card">
                <img src="${qxUtil.esc(f.travel.cover)}" alt="">
                <div style="flex:1;min-width:0">
                  <a class="qx-mini-card__title" href="travel-detail.html?id=${f.travel.id}">${qxUtil.esc(f.travel.title)}</a>
                  <div class="qx-mini-card__meta">${qxUtil.esc(f.travel.city)} · ${f.travel.days} 天
                    <button class="qx-link-danger" data-remove="${f.travelId}" style="margin-left:auto">取消收藏</button></div>
                </div></div>`
            )
            .join('')
        : '<div class="qx-empty" style="grid-column:1/-1">还没有收藏，<a href="travel-list.html" style="color:var(--qx-primary)">去逛逛攻略</a></div>';
    } catch (e) {
      favHost.innerHTML = '<div class="qx-empty">收藏加载失败</div>';
    }
  };
  favHost.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    try {
      await qxApi.del('/api/favorites/' + btn.dataset.remove);
      qxUtil.toast('已取消收藏');
      loadFavs();
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  });
  loadFavs();

  // 3. 我的点评：接口按攻略查询再汇总（前端过滤自己的评论）
  const commentHost = document.getElementById('qx-my-comments');
  try {
    const travels = await qxApi.get('/api/travels', { size: 50 });
    const lists = await Promise.all(travels.list.map((t) => qxApi.get('/api/comments', { travelId: t.id }).catch(() => [])));
    const mine = [];
    lists.forEach((rows, i) => rows.forEach((c) => { if (c.userId === me.id) mine.push({ ...c, travel: travels.list[i] }); }));
    mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    document.getElementById('qx-me-comment').textContent = String(mine.length);
    commentHost.innerHTML = mine.length
      ? mine
          .map(
            (c) => `<div class="qx-comment"><div>
              <div class="qx-comment__head"><span class="qx-rating">${'★'.repeat(c.rating)}</span>
                <a href="travel-detail.html?id=${c.travel.id}" style="color:var(--qx-primary);font-size:13px">${qxUtil.esc(c.travel.title)}</a>
                <span class="qx-comment__time">${qxUtil.timeAgo(c.createdAt)}</span></div>
              <div class="qx-comment__body">${qxUtil.esc(c.content)}</div></div></div>`
          )
          .join('')
      : '<div class="qx-empty">还没有发表过点评</div>';
  } catch (e) {
    commentHost.innerHTML = '<div class="qx-empty">点评加载失败</div>';
  }

  // 4. 菜单切换
  document.querySelectorAll('.qx-menu__item[data-tab]').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.qx-menu__item').forEach((x) => x.classList.toggle('is-active', x === item));
      document.querySelectorAll('[data-view]').forEach((v) => v.classList.toggle('qx-hidden', v.dataset.view !== item.dataset.tab));
    });
  });

  // 5. 修改资料
  document.getElementById('qx-profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      nickname: document.getElementById('qx-s-nickname').value.trim(),
      email: document.getElementById('qx-s-email').value.trim(),
      phone: document.getElementById('qx-s-phone').value.trim(),
      bio: document.getElementById('qx-s-bio').value.trim()
    };
    if (!/^[\u4e00-\u9fa5A-Za-z0-9_]{2,12}$/.test(body.nickname)) {
      qxUtil.toast('昵称格式不正确', true);
      return;
    }
    try {
      const updated = await qxApi.put('/api/user/profile', body);
      qxAuth.save(qxAuth.getToken(), updated);
      paintUser(updated);
      qxUtil.toast('资料已更新');
    } catch (err) {
      qxUtil.toast(err.message, true);
    }
  });

  // 6. 退出登录
  document.getElementById('qx-do-logout').addEventListener('click', () => qxAuth.logout());
});
