/*!
 * 千寻旅记 · 后台仪表盘脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 接口：GET /api/admin/stat/overview（需登录）
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await qxAdmin.guard())) return;
  qxAdmin.initNav('index');
  try {
    const st = await qxApi.get('/api/admin/stat/overview');
    const cards = [
      ['攻略总数', st.cards.travels, ''],
      ['总阅读量', st.cards.views, ''],
      ['注册用户', st.cards.users, ''],
      ['评论总数', st.cards.comments, 'is-accent']
    ];
    document.getElementById('qx-kpis').innerHTML = cards
      .map(([label, value, cls]) => `<div class="qx-kpi ${cls}"><span>${label}</span><b>${qxUtil.formatNum(value)}</b></div>`)
      .join('');
    const draw = () => {
      qxCharts.week(document.getElementById('qx-chart-week'), st.week);
      qxCharts.bars(document.getElementById('qx-chart-cat'), st.categoryCount);
      qxCharts.bars(document.getElementById('qx-chart-city'), st.cityTop);
    };
    requestAnimationFrame(draw);
    window.addEventListener('resize', qxUtil.debounce(draw, 200));
  } catch (err) {
    qxUtil.toast(err.message, true);
  }
});
