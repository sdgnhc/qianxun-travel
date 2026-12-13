/**
 * 千寻旅记 · LLM 行程助手服务端调用模块
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 1. 密钥只在服务端读取（环境变量 LLM_API_KEY），前端不会出现任何 API Key；
 * 2. 兼容 OpenAI Chat Completions 协议（DeepSeek / 通义千问兼容模式 / 火山方舟均可）；
 *    - LLM_BASE_URL  默认 https://api.deepseek.com
 *    - LLM_MODEL     默认 deepseek-chat
 * 3. 未配置密钥或调用失败时，自动降级为“本地规则版助手”，返回值 mode 标明 llm / offline。
 *
 */
'use strict';

const API_KEY = process.env.LLM_API_KEY || '';
const BASE_URL = process.env.LLM_BASE_URL || 'https://api.deepseek.com';
const MODEL = process.env.LLM_MODEL || 'deepseek-chat';

const SYSTEM_PROMPT = [
  '你是“千寻旅记”旅行攻略平台的行程助手，擅长把用户的出行需求整理成可执行的旅行计划。',
  '回答要求：使用简体中文；先给出一句话结论，再分点列出上午/下午/晚上的安排；',
  '点明预算与注意事项；总字数控制在 300 字以内；不要编造不存在的店铺或价格。'
].join('\n');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 离线规则版：关键词识别目的地与天数，返回结构化建议 */
function offlineAnswer(question) {
  const places = [
    ['杭州', '西湖周边：断桥—白堤—孤山', '茅家埠与龙井村喝茶', '南山路看落日'],
    ['成都', '人民公园喝早茶', '建设路小吃街', '玉林路火锅'],
    ['大理', '才村—喜洲骑行', '双廊洱海看日落', '龙龛码头芦苇荡'],
    ['西安', '城墙骑行', '回民街洒金桥觅食', '大雁塔音乐喷泉'],
    ['三亚', '后海村冲浪', '码头买海鲜加工', '清水湾栈道'],
    ['敦煌', '莫高窟预约参观', '鸣沙山骑骆驼看日落', '沙洲夜市']
  ];
  const hit = places.find((p) => question.includes(p[0]));
  if (hit) {
    return {
      mode: 'offline',
      answer: [
        `可以这样安排去${hit[0]}的行程：`,
        `1. 上午：${hit[1]}，尽量早点出发避开人流；`,
        `2. 下午：${hit[2]}，留出 2 小时散步时间；`,
        `3. 晚上：${hit[3]}，注意查一下当天的天气和交通。`,
        `提示：把每天的景点控制在 3 个以内，预算按人均每天 300～500 元估算更稳妥。`,
        '（当前为离线规则版回答；在 server 环境变量中配置 LLM_API_KEY 后会自动切换为大模型生成。）'
      ].join('\n')
    };
  }
  return {
    mode: 'offline',
    answer: [
      '你可以把“目的地 + 天数 + 预算”告诉我，例如：“大理 4 天，预算 3000 元，喜欢骑行”。',
      '行程设计的通用建议：',
      '1. 每天安排 1 个核心景点 + 1 个街区漫步，避免赶景点；',
      '2. 把第一天留给交通与住宿附近，最后一天留出返程缓冲；',
      '3. 预算拆分为住宿 40%、餐饮 25%、交通 20%、门票与体验 15%。',
      '（当前为离线规则版回答；配置 LLM_API_KEY 后会自动切换为大模型生成。）'
    ].join('\n')
  };
}

async function callLLM(question) {
  const res = await fetch(BASE_URL.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + API_KEY
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.7,
      max_tokens: 600,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: question }
      ]
    })
  });
  if (!res.ok) throw new Error('LLM 接口返回 ' + res.status);
  const json = await res.json();
  const answer = json.choices && json.choices[0] && json.choices[0].message.content;
  if (!answer) throw new Error('LLM 返回内容为空');
  return { mode: 'llm', model: MODEL, answer: answer.trim(), usage: json.usage || null };
}

async function chat(question) {
  if (!question.trim()) return { mode: 'offline', answer: '请先输入你的旅行需求～' };
  if (!API_KEY) {
    await sleep(500);
    return offlineAnswer(question);
  }
  try {
    return await callLLM(question);
  } catch (e) {
    const fb = offlineAnswer(question);
    fb.error = e.message;
    return fb;
  }
}

module.exports = { chat, offlineAnswer };
