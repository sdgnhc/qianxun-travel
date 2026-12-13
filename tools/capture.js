/**
 * 千寻旅记 · CDP 截图脚本（开发/报告用）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：通过 Chrome DevTools Protocol 驱动本机 Edge 无头模式截图，支持注入脚本与滚动。
 *
 */
﻿/**
 * 千寻旅记 · 自动截图脚本（开发/报告用）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-08
 *
 * 通过 Chrome DevTools Protocol 驱动本机 Edge/Chrome（无头模式）：
 * - 设置视口、注入脚本、滚动页面、执行登录、截图；
 * - 关闭 CSS 动画，保证截图与真实稳定状态一致。
 *
 * 运行：node tools/capture.js <config.json>
 * config 形如：[{ "name": "home", "url": "...", "width": 1440, "height": 1400 }, ...]
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const BROWSER = process.env.QX_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = Number(process.env.QX_CDP_PORT || 9333);

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function getJSON(url) {
  const res = await fetch(url);
  return res.json();
}

async function main() {
  const tasks = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''));
  const userDataDir = path.resolve(process.env.TEMP || '.', 'qx-cdp-profile');
  fs.rmSync(userDataDir, { recursive: true, force: true });
  const proc = spawn(
    BROWSER,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-first-run',
      '--disable-extensions',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1440,1400',
      'about:blank'
    ],
    { stdio: 'ignore' }
  );
  let version = null;
  for (let i = 0; i < 60; i += 1) {
    try {
      version = await getJSON(`http://127.0.0.1:${PORT}/json/version`);
      break;
    } catch (e) {
      await wait(250);
    }
  }
  if (!version) throw new Error('浏览器调试端口未就绪');

  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      seq += 1;
      pending.set(seq, { resolve, reject });
      ws.send(JSON.stringify({ id: seq, method, params }));
    });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__qxLog=[];window.addEventListener('error',e=>window.__qxLog.push('ERR:'+e.message));window.addEventListener('unhandledrejection',e=>window.__qxLog.push('REJ:'+(e.reason&&e.reason.message)));" });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) console.log('  eval error:', r.exceptionDetails.text, r.exceptionDetails.exception && r.exceptionDetails.exception.description);
    return r.result && r.result.value;
  };

  const outDir = path.dirname(tasks.out || 'shots/out.png');
  fs.mkdirSync(outDir, { recursive: true });

  for (const task of tasks.pages) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: task.width || 1440,
      height: task.height || 1400,
      deviceScaleFactor: 1,
      mobile: false
    });
    await send('Page.navigate', { url: new URL('/404.html', task.url).href });
    await wait(700);
    if (task.setup) { const r0 = await run(task.setup); console.log('  setup =>', JSON.stringify(r0)); await wait(600); }
    await send('Page.navigate', { url: task.url });
    await wait(task.wait || 1600);
    // 禁用动画并等待稳定
    await run("document.getAnimations && document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})");
    if (task.scroll) {
      await run(`window.scrollTo(0, ${Number(task.scroll)})`);
      await wait(400);
    }
    if (task.after) await run(task.after);
    await wait(200);
    await run("document.getAnimations && document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})");
    const logs = await run('JSON.stringify({url:location.href,log:window.__qxLog||[],token:!!localStorage.getItem("qx_token")})');
    console.log('  state:', logs);
    const shot = await Promise.race([send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }), new Promise((_, rej) => setTimeout(() => rej(new Error('screenshot timeout')), 20000))]);
    const file = path.join(outDir, `${task.name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log('captured', file);
  }
  ws.close();
  try { proc.kill(); } catch (e) { /* ignore */ }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
