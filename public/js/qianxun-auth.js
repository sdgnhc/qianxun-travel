/*!
 * 千寻旅记 · 登录 / 注册页脚本
 * 姓名：林润臣  学号：24001010712  时间：2026-12-04
 * 功能：图形验证码（Canvas 动态绘制）、正则校验、密码强度、登录后 token 保存与回跳
 */
'use strict';

/* ============================== 图形验证码 ============================== */
const qxCaptcha = (() => {
  let answer = '';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  /** 绘制 4 位随机字符 + 干扰线 + 噪点，返回正确答案（大写） */
  function draw(canvas) {
    const ctx = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    answer = '';
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#e6f4f1');
    gradient.addColorStop(1, '#dbeafe');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeStyle = `rgba(${Math.random() * 120 | 0}, ${100 + Math.random() * 100 | 0}, 150, 0.45)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i += 1) {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      answer += ch;
      ctx.save();
      ctx.translate(20 + i * 26, h / 2 + 8);
      ctx.rotate((Math.random() - 0.5) * 0.6);
      ctx.font = `bold ${22 + Math.random() * 6}px "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = ['#0f766e', '#115e59', '#1d4ed8', '#b45309'][i % 4];
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
    }
    return answer;
  }
  return {
    draw,
    get value() {
      return answer;
    },
    get answer() {
      return answer;
    }
  };
})();

/* ============================== 表单校验规则 ============================== */
const qxRules = {
  username: (v) => (/^[A-Za-z0-9_]{3,16}$/.test(v) ? '' : '用户名需 3-16 位字母、数字或下划线'),
  password: (v) => (/^[\S]{6,20}$/.test(v) ? '' : '密码需 6-20 位，不能包含空格'),
  captcha: (v) => (/^[A-Za-z0-9]{4}$/.test(v) ? '' : '请输入 4 位验证码'),
  nickname: (v) => (/^[\u4e00-\u9fa5A-Za-z0-9_]{2,12}$/.test(v) ? '' : '昵称需 2-12 位中文、字母、数字或下划线'),
  email: (v) => (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(v) ? '' : '请输入正确的邮箱地址'),
  phone: (v) => (/^1[3-9]\d{9}$/.test(v) ? '' : '请输入 11 位手机号'),
  confirm: (v, self) => (v && v === self ? '' : '两次输入的密码不一致'),
  agree: (v) => (v ? '' : '请先阅读并同意用户协议')
};

/** 绑定单个字段的实时校验（input / blur） */
function qxBindField(input, key, rule) {
  const msg = document.querySelector(`[data-msg="${key}"]`);
  const set = (ok, text) => {
    input.classList.toggle('is-error', !ok);
    input.classList.toggle('is-ok', ok && !!input.value);
    if (msg) {
      msg.textContent = ok ? '' : text;
      msg.classList.toggle('is-ok', ok && !!input.value);
    }
  };
  const check = () => {
    const err = rule(input.value);
    set(!err, err);
    return !err;
  };
  input.addEventListener('blur', check);
  input.addEventListener('input', () => {
    if (input.classList.contains('is-error')) check();
  });
  return check;
}

/** 密码强度（0-3） */
function qxStrength(pwd) {
  let level = 0;
  if (pwd.length >= 6) level += 1;
  if (/[A-Za-z]/.test(pwd) && /\d/.test(pwd)) level += 1;
  if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 12) level += 1;
  return Math.min(3, level);
}

/* ============================== 登录页 ============================== */
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('qx-login-form');
  const canvas = document.getElementById('qx-captcha-img');
  if (canvas) {
    qxCaptcha.draw(canvas);
    canvas.addEventListener('click', () => qxCaptcha.draw(canvas));
  }
  if (loginForm) {
    const alertEl = document.getElementById('qx-login-alert');
    const userInput = document.getElementById('qx-username');
    const pwdInput = document.getElementById('qx-password');
    const capInput = document.getElementById('qx-captcha');
    const checkUser = qxBindField(userInput, 'username', qxRules.username);
    const checkPwd = qxBindField(pwdInput, 'password', qxRules.password);
    const checkCap = qxBindField(capInput, 'captcha', qxRules.captcha);
    const submit = document.getElementById('qx-login-submit');

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = [checkUser(), checkPwd(), checkCap()].every(Boolean);
      if (!ok) return;
      submit.disabled = true;
      submit.textContent = '登录中…';
      alertEl.classList.add('qx-hidden');
      try {
        const data = await qxApi.post('/api/user/login', {
          username: userInput.value.trim(),
          password: pwdInput.value,
          captcha: capInput.value.trim(),
          captchaAnswer: qxCaptcha.value
        });
        qxAuth.save(data.token, data.user);
        qxUtil.toast(`欢迎回来，${data.user.nickname}`);
        const redirect = qxUtil.query('redirect');
        setTimeout(() => {
          location.href = redirect ? qxBase(redirect) : qxBase('index.html');
        }, 500);
      } catch (err) {
        alertEl.textContent = err.message;
        alertEl.classList.remove('qx-hidden');
        qxCaptcha.draw(canvas);
        capInput.value = '';
        submit.disabled = false;
        submit.textContent = '登录';
      }
    });
  }

  /* ============================== 注册页 ============================== */
  const registerForm = document.getElementById('qx-register-form');
  if (registerForm) {
    const fields = {
      username: document.getElementById('qx-r-username'),
      nickname: document.getElementById('qx-r-nickname'),
      email: document.getElementById('qx-r-email'),
      phone: document.getElementById('qx-r-phone'),
      password: document.getElementById('qx-r-password'),
      confirm: document.getElementById('qx-r-confirm')
    };
    const strength = document.getElementById('qx-strength');
    const checks = {
      username: qxBindField(fields.username, 'username', qxRules.username),
      nickname: qxBindField(fields.nickname, 'nickname', qxRules.nickname),
      email: qxBindField(fields.email, 'email', (v) => (v === '' ? '' : qxRules.email(v))),
      phone: qxBindField(fields.phone, 'phone', qxRules.phone),
      password: qxBindField(fields.password, 'password', qxRules.password),
      confirm: qxBindField(fields.confirm, 'confirm', (v) => qxRules.confirm(v, fields.password.value))
    };
    fields.password.addEventListener('input', () => {
      strength.dataset.level = String(qxStrength(fields.password.value));
    });
    const agree = document.getElementById('qx-r-agree');
    const agreeMsg = document.querySelector('[data-msg="agree"]');
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const results = Object.values(checks).map((fn) => fn());
      let ok = results.every(Boolean);
      const err = qxRules.agree(agree.checked);
      if (agreeMsg) agreeMsg.textContent = err;
      if (err) ok = false;
      if (!ok) {
        qxUtil.toast('请先修正表单中的问题', true);
        return;
      }
      const btn = document.getElementById('qx-register-submit');
      btn.disabled = true;
      btn.textContent = '注册中…';
      try {
        const data = await qxApi.post('/api/user/register', {
          username: fields.username.value.trim(),
          nickname: fields.nickname.value.trim(),
          email: fields.email.value.trim(),
          phone: fields.phone.value.trim(),
          password: fields.password.value
        });
        qxAuth.save(data.token, data.user);
        qxUtil.toast('注册成功，已自动登录');
        setTimeout(() => (location.href = 'my.html'), 600);
      } catch (ex) {
        qxUtil.toast(ex.message, true);
        btn.disabled = false;
        btn.textContent = '注册并登录';
      }
    });
  }
});
