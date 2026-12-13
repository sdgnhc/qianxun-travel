/*!
 * 千寻旅记 · 行程规划页脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-05
 * 接口：POST /api/planner；结果同时写入 localStorage，刷新后可恢复上一次规划
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('qx-planner-form');
  const out = document.getElementById('qx-planner-out');
  // 从攻略详情页跳转过来时带参数（?city=&days=），自动预填
  const city = qxUtil.query('city');
  const days = qxUtil.query('days');
  if (city) document.getElementById('qx-p-city').value = city;
  if (days) document.getElementById('qx-p-days').value = Math.min(10, Math.max(1, Number(days)));
  const budget = qxUtil.query('budget');
  if (budget) document.getElementById('qx-p-budget').value = budget;

  const render = (data) => {
    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:18px">
        <div>
          <h2 style="font-size:22px">${qxUtil.esc(data.city)} · ${data.days} 天行程</h2>
          <p class="qx-text-muted" style="font-size:13px;margin-top:4px">风格：${({ citywalk: '城市漫步', nature: '自然风光', island: '海岛度假', culture: '人文古迹', food: '美食探店' })[data.style] || data.style}</p>
        </div>
        <button class="qx-btn qx-btn--ghost qx-btn--sm" id="qx-copy-plan">复制行程</button>
      </div>
      ${data.plan
        .map(
          (d) => `<div class="qx-day qx-reveal">
            <div class="qx-day__title">${qxUtil.esc(d.title)}</div>
            <ul class="qx-day__tips">${d.tips.map((t) => `<li>${qxUtil.esc(t)}</li>`).join('')}</ul>
          </div>`
        )
        .join('')}
      <div class="qx-tips-box">
        <h4>提示与建议</h4>
        <ul>${data.tips.map((t) => `<li>${qxUtil.esc(t)}</li>`).join('')}</ul>
      </div>
      <div style="margin-top:20px">
        <a class="qx-btn qx-btn--accent" href="assistant.html">让 AI 助手细化这份行程</a>
        <a class="qx-btn qx-btn--ghost" href="travel-list.html?kw=${encodeURIComponent(data.city)}">看看${qxUtil.esc(data.city)}的真实攻略</a>
      </div>`;
    qxFx.reveal();
    document.getElementById('qx-copy-plan').addEventListener('click', async () => {
      const text = `${data.city} ${data.days} 天行程\n` + data.plan.map((d) => `${d.title}\n${d.tips.join('\n')}`).join('\n\n');
      try {
        await navigator.clipboard.writeText(text);
        qxUtil.toast('行程已复制');
      } catch (e) {
        qxUtil.toast('复制失败，请手动选择文本');
      }
    });
  };

  const last = localStorage.getItem('qx_last_plan');
  if (last) {
    try {
      render(JSON.parse(last));
    } catch (e) {
      localStorage.removeItem('qx_last_plan');
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      city: document.getElementById('qx-p-city').value.trim() || '任意城市',
      days: Number(document.getElementById('qx-p-days').value),
      budget: Number(document.getElementById('qx-p-budget').value),
      style: document.getElementById('qx-p-style').value
    };
    const btn = document.getElementById('qx-p-submit');
    btn.disabled = true;
    btn.textContent = '生成中…';
    try {
      const data = await qxApi.post('/api/planner', payload);
      localStorage.setItem('qx_last_plan', JSON.stringify(data));
      render(data);
      qxUtil.toast('行程已生成');
    } catch (err) {
      qxUtil.toast(err.message, true);
    } finally {
      btn.disabled = false;
      btn.textContent = '生成行程';
    }
  });
});
