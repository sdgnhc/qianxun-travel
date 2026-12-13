/*!
 * 千寻旅记 · AI 行程助手脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-05
 * 接口：POST /api/llm/chat（需要登录；服务端调用大模型，前端不保存任何密钥）
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const body = document.getElementById('qx-chat-body');
  const form = document.getElementById('qx-chat-form');
  const input = document.getElementById('qx-chat-input');
  const status = document.getElementById('qx-chat-status');
  const sendBtn = document.getElementById('qx-chat-send');
  const logged = !!qxAuth.getToken();
  status.textContent = logged ? '在线 · 由服务端大模型回答' : '需要登录后使用';
  let history = JSON.parse(localStorage.getItem('qx_chat_history') || '[]');

  const bubble = (role, text, extra = '') => {
    const el = document.createElement('div');
    el.className = 'qx-msg ' + (role === 'user' ? 'qx-msg--user' : '');
    el.innerHTML =
      (role === 'user'
        ? `<img class="qx-msg__avatar" src="${(qxAuth.getUser() || {}).avatar || 'images/avatar-1.svg'}" alt="">`
        : '<img class="qx-msg__avatar" src="images/icon-ai.svg" alt="">') +
      `<div class="qx-msg__bubble">${qxUtil.esc(text).replace(/\n/g, '<br>')}${extra}</div>`;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
    return el;
  };

  // 恢复历史对话（本地存储）
  history.slice(-10).forEach((m) => bubble(m.role, m.text));
  if (history.length) body.scrollTop = body.scrollHeight;

  const typing = () => {
    const el = document.createElement('div');
    el.className = 'qx-msg';
    el.innerHTML = `<img class="qx-msg__avatar" src="images/icon-ai.svg" alt="">
      <div class="qx-msg__bubble qx-typing"><span></span><span></span><span></span></div>`;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
    return el;
  };

  async function ask(question) {
    if (!logged) {
      location.href = 'login.html?redirect=' + encodeURIComponent('assistant.html');
      return;
    }
    const q = question.trim();
    if (!q) {
      qxUtil.toast('请先输入旅行需求', true);
      return;
    }
    bubble('user', q);
    history.push({ role: 'user', text: q });
    input.value = '';
    sendBtn.disabled = true;
    const t = typing();
    try {
      const data = await qxApi.post('/api/llm/chat', { question: q });
      t.remove();
      const modeText = data.mode === 'llm' ? `大模型：${data.model || 'LLM'}` : '离线规则版回答（未配置密钥或调用失败）';
      bubble('assistant', data.answer, `<div class="qx-msg__mode">${qxUtil.esc(modeText)}</div>`);
      history.push({ role: 'assistant', text: data.answer });
    } catch (err) {
      t.remove();
      bubble('assistant', '抱歉，暂时无法回答：' + err.message);
    } finally {
      sendBtn.disabled = false;
      localStorage.setItem('qx_chat_history', JSON.stringify(history.slice(-20)));
      status.textContent = '在线 · 由服务端大模型回答';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      ask(input.value);
    }
  });
  document.querySelectorAll('.qx-chat__prompt').forEach((btn) => {
    btn.addEventListener('click', () => ask(btn.dataset.q));
  });
});
