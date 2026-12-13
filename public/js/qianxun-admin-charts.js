/*!
 * 千寻旅记 · 后台图表绘制（纯 Canvas 实现，无第三方图表库）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-06
 * 说明：组合柱状图/折线图与横向条形图，数据由统计接口返回后传入，不在前端写死。
 */
'use strict';

const qxCharts = {
  dpr(canvas, w, h) {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return ctx;
  },
  /** 折线图 + 柱状图组合（近 7 天新增） */
  week(canvas, rows) {
    const w = Math.max(200, canvas.parentElement.clientWidth - 4);
    const h = Math.max(120, canvas.parentElement.clientHeight - 8);
    const ctx = this.dpr(canvas, w, h);
    const pad = { l: 34, r: 16, t: 20, b: 38 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const max = Math.max(2, ...rows.map((r) => r.travels + r.users));
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#e2e8f0';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px "Microsoft YaHei"';
    for (let i = 0; i <= 4; i += 1) {
      const y = pad.t + (innerH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillText(String(Math.round(max - (max / 4) * i)), 6, y + 4);
    }
    const step = innerW / rows.length;
    // 柱：每日新增攻略
    rows.forEach((r, i) => {
      const bh = (r.travels / max) * innerH;
      const x = pad.l + step * i + step * 0.28;
      const bw = step * 0.44;
      const grad = ctx.createLinearGradient(0, pad.t + innerH - bh, 0, pad.t + innerH);
      grad.addColorStop(0, '#14b8a6');
      grad.addColorStop(1, '#0f766e');
      ctx.fillStyle = grad;
      ctx.fillRect(x, pad.t + innerH - bh, bw, bh);
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText(r.label, pad.l + step * i + step / 2, h - 14);
      ctx.fillStyle = '#0f766e';
      ctx.fillText(String(r.travels), pad.l + step * i + step / 2, pad.t + innerH - bh - 6);
    });
    ctx.textAlign = 'left';
    // 折线：每日新增用户
    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = pad.l + step * i + step / 2;
      const y = pad.t + innerH - (r.users / max) * innerH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#e8590c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    rows.forEach((r, i) => {
      const x = pad.l + step * i + step / 2;
      const y = pad.t + innerH - (r.users / max) * innerH;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = '#e8590c';
      ctx.stroke();
    });
    // 图例
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(w - 190, 8, 12, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillText('新增攻略', w - 172, 16);
    ctx.fillStyle = '#e8590c';
    ctx.fillRect(w - 96, 8, 12, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillText('新增用户', w - 78, 16);
  },
  /** 横向条形图（分类数量） */
  bars(canvas, rows) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ctx = this.dpr(canvas, w, h);
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(1, ...rows.map((r) => r.value));
    const rowH = (h - 10) / rows.length;
    ctx.font = '13px "Microsoft YaHei"';
    rows.forEach((r, i) => {
      const y = 6 + i * rowH;
      ctx.fillStyle = '#334155';
      ctx.fillText(r.name, 0, y + rowH / 2 + 4);
      const bx = 74;
      const bw = w - bx - 40;
      ctx.fillStyle = '#eef2f7';
      ctx.beginPath();
      ctx.roundRect(bx, y + rowH / 2 - 9, bw, 18, 9);
      ctx.fill();
      const len = (r.value / max) * bw;
      const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, '#0f766e');
      grad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, y + rowH / 2 - 9, Math.max(6, len), 18, 9);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillText(String(r.value), bx + Math.max(6, len) + 8, y + rowH / 2 + 5);
    });
  }
};
