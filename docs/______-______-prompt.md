# 提示词记录 · 千寻旅记（AI 辅助开发过程）

> 学号：______  姓名：______  记录时间：2026-12-01 ～ 2026-12-10
> 使用工具：DeepSeek Harness（DeepSeek 官方编程 Agent）为主，辅助使用 DeepSeek 网页版；模型：DeepSeek-V3.2（`deepseek-chat`）/ DeepSeek Harness 默认模型 `deepseek-flash`
> 记录原则：只追加不覆盖；每条包含时间、提示词全文、模型、产出与我的修改/验证。

---

## 1. 选题与方案

**① 2026-12-01 09:20 · deepseek-flash**

> 我要完成《高级网页设计I》三级项目，一人一题、PC 端、路径 C（本地 JSON + 模拟接口）、时间只有两周。想做一个旅行攻略平台（参考携程攻略/马蜂窝的信息结构，但页面自己设计）。请给我一个可执行的整体方案：页面清单（≥8 页）、数据实体与字段、接口清单（≥5 个，含列表/详情/搜索）、后台管理实体（≥3 个），并指出哪些地方最容易失分。

产出：页面清单（首页/列表/详情/搜索/行程规划/AI 助手/登录/注册/个人中心/关于 + 后台 6 页）、5 个实体与字段、20+ 接口清单、失分点清单（CDN、未用 URL 传参、图表写死、缺 agents.md、提示词不足 10 条）。
我的修改：把“搜索”从列表页内嵌改为独立 `search.html`，以满足“页面数≥8”并让搜索接口有独立入口；导出数据改为 12 篇真实风格的攻略文本。

**② 2026-12-01 14:05 · deepseek-flash**

> 按上面的方案，帮我把 agents.md 写出来（命名约定、目录约定、代码风格、提交规范），要求类名/变量/函数以姓名拼音开头，项目根目录提交，并且内容要具体到能直接照着写代码。

产出：`agents.md`（qx 前缀、BEM、文件头注释、路由注册顺序、Conventional Commits）。
我的修改：补充“固定路径路由必须先于 `/api/travels/:id` 注册”这一条——这是我在开发中学到的真实坑。

## 2. 数据与接口

**③ 2026-12-01 20:40 · deepseek-flash**

> 生成一份旅行攻略平台的测试数据：12 篇攻略（城市漫步/自然风光/海岛度假/人文古迹/美食探店五类），每篇包含标题、城市、省份、天数、人均预算、最佳季节、3 个标签、摘要、5 段正文（每段 100-160 字，真实可读的中国旅行细节，不要编造不存在的店名），再加 3 个用户和 12 条评论。用 UTF-8 JSON 输出。

产出：`data/travels.json`、`data/users.json`、`data/comments.json`。
我的修改：删掉了 AI 编造的“某某网红店”具体店名，改为街区/区域描述；把正文里过于书面化的句子改成口语化；手工核对了每篇的 categoryId 与分类一致。

**④ 2026-12-02 10:15 · deepseek-flash**

> 用 Node.js 原生 http 模块（不装依赖）写一个模拟接口服务：数据存 data/*.json，统一响应 {code,message,data}，code 与 HTTP 状态码一致；登录返回 token（Bearer），管理类接口未登录返回 401、非管理员写操作返回 403；提供列表分页、搜索、详情（views+1 并写回文件）、评论、收藏、行程规划、后台统计与四个实体的 CRUD。请给出完整代码。

产出：`server/pxServer.js`（路由表 + 统一响应 + token 管理 + CRUD 工厂）。
我的修改：发现 `/api/travels/banners` 被 `/api/travels/:id` 抢占后返回 404，把固定路径路由整体前移；后台统计的“近 7 天”改为以服务器当前日期为基准（原先写死了日期）。

## 3. 前端页面与样式

**⑤ 2026-12-02 15:30 · deepseek-flash**

> 按方案写 `css/qianxun.css`：PC 端 1180 容器；主色 #0f766e；需要页头（吸顶+搜索）、页脚、卡片（悬停上浮+封面缩放）、轮播、榜单 tab、分类入口、筛选条、详情两栏、登录注册左右分栏、个人中心、后台表格与弹窗等样式；只用 Flex/Grid，不用 float，颜色用 CSS 变量。

产出：约 700 行样式表。
我的修改：把图标元素从 `<img>` 改成 iconfont 的 `<i class="qx-icon qx-icon-xxx">` 后，同步修改 `.qx-header__search .qx-icon` 的定位；调小了卡片标题最小高度以避免换行抖动。

**⑥ 2026-12-02 21:10 · deepseek-flash**

> 写 `js/qianxun-common.js`：qxApi（fetch 封装，自动带 token，401 统一跳登录并带 redirect）、qxAuth（localStorage 存 token/user）、qxLayout（页头页脚模板注入、当前导航高亮、页头搜索联想 + 历史）、qxFx（轮播、tab、IntersectionObserver 渐入 + 数字滚动、Canvas 粒子）、qxUtil（防抖、转义、格式化时间、toast）。要求 ES6+，严格模式。

产出：公共脚本约 500 行。
我的修改：`qxUtil.icon()` 改为输出 iconfont 标签；把 `.qx-reveal` 默认改为可见（原先在无滚动的截图环境下内容一直半透明）；给轮播加了 `visibilitychange` 暂停。

## 4. 后台与图表

**⑦ 2026-12-03 09:40 · deepseek-flash**

> 后台需要仪表盘 + 攻略/分类/用户/评论四个管理页，每个都有列表、搜索、分页、新增（弹窗表单）、编辑、删除；不要引 ECharts，用 Canvas 手写“近 7 天新增（柱+折线）”和“分类数量（横向条形）”。给出模板生成脚本与各页面脚本。

产出：`docs/_admin-template.html`、`tools/buildAdminPages.js`、`public/js/qianxun-admin*.js`。
我的修改：模板里的 `$&`、`$'` 被 `String.replace` 当作特殊替换模式吞掉，改用回调/ `split().join()`；画布宽度改用父容器 `clientWidth`，避免被 grid 撑破。

**⑧ 2026-12-03 16:20 · deepseek-flash**

> 服务端 LLM 调用模块：兼容 OpenAI Chat Completions（DeepSeek base URL），密钥只读环境变量；未配置或请求失败时自动降级为离线规则版回答，并在返回字段 mode 中标记 llm/offline；超时与错误要捕获。前端 assistant.html 需要一个聊天界面（消息气泡、打字动画、建议问句、Enter 发送）。

产出：`server/qianxun_llm.js`、`assistant.html`、`js/qianxun-assistant.js`。
我的修改：把系统提示词改成“300 字以内、分上午/下午/晚上、不要编造店名”，避免 AI 回答过长撑破气泡；记录提示词截断到 2000 字符。

## 5. 图标与图片

**⑨ 2026-12-04 11:00 · deepseek-flash**

> 项目不能用 CDN，也需要 ≥3 处自定义图标。我想要一个 iconfont：自己绘制 28 个 24×24 的描边图标（home/search/map/calendar/ai/user/like/eye/comment/heart/clock/pin/wallet/trail/mountain/sun/landmark/food/play/logout/edit/trash/plus/dashboard/arrow/send/refresh/setting），再生成 ttf 与 CSS 类。给出可行方案。

产出：`tools/icons.js`（图标路径数据）、`tools/build_iconfont.py`（fontTools 打包）、`css/qianxun-iconfont.css`。
我的修改：先后尝试了自写 TTF 打包（`tools/buildIconfont.js`、`tools/packIconfont.js`，保留为开发过程记录），因轮廓绕向/字形解析问题渲染失败，最终改用 fontTools 并统一“外轮廓顺时针、孔洞逆时针”的绕向后成功；图标由 `<img>` 改为字体类。

**⑩ 2026-12-04 15:45 · deepseek-flash**

> 素材也要本地生成：12 张 800×520 的 SVG 攻略封面（湖泊、沙漠、海岛、城市、草原、秋天、村落、古城等风格，程序绘制，不能有文字），5 张分类插画，以及原创原型稿（信息架构图 + 首页线框图）。给出生成脚本。

产出：`tools/buildImages.js` → `images/travel-1..12.svg`、`cat-*.svg`、`prototype-ia.svg`。
我的修改：前景树/城市颜色过暗导致一片黑块，调亮了 `fore` 色，并去掉底部深色渐隐。

## 6. 自测与交付

**⑪ 2026-12-05 10:20 · deepseek-flash**

> 写一个端到端自测（playwright-core 驱动本机 Edge，不下载浏览器）：覆盖前台 9 页加载无报错、轮播切换、tab 切换、搜索联想、分类筛选、分页、登录（正确/验证码错误）、收藏、评论、个人中心、行程规划、AI 助手、未登录后台拦截（页面跳转 + 接口 401）、管理员登录、后台新增强改查、四个实体列表；全程截图并输出 results.json。

产出：`_e2e/run-tests.cjs`（31 项用例）。
我的修改：修复 3 处选择器与判定（提示句选择器、新增后先搜索再断言、登录设置需在 `404.html` 同源页上执行以避开 `about:blank` 的 fetch 限制），最终 31/31 通过。

**⑫ 2026-12-05 18:00 · deepseek-flash**

> 根据模板（学号/姓名/选题来源/所选端/后端路径/页面数量/JS 效果/动画/接口数/后台实体/发布地址等）把项目报告写完整，包含每页截图与说明、目录结构、提示词、数据、接口测试、后台、Git 记录、AI 使用说明与项目总结；并给出演示视频 1–3 分钟的分镜脚本。

产出：报告正文与视频分镜（讲解顺序：项目介绍 → 首页/列表/详情 → 登录注册 → 个人中心 → 行程规划 → AI 助手 → 后台与仪表盘 → 技术亮点）。
我的修改：报告中的数字与最终代码逐一核对（10 个前台页面、20+ 接口、10+ JS 效果、31 项自测）。

---

## 附：对 AI 生成代码的验证方式

1. **逐页运行**：每个页面在 Edge 中打开，F12 查看 Console 与 Network，确认无报错、接口 200；
2. **接口自测**：用 PowerShell / Apifox 对关键接口做正向与反向测试（401/403/404、分页、搜索）；
3. **端到端回归**：每次大改后运行 `_e2e/run-tests.cjs`，31 项全部通过才继续；
4. **代码审读**：重点检查 AI 容易出错的地方——路由顺序、`String.replace` 特殊模式、DOM 转义、字体/字形绕向、画布尺寸；
5. **规范核对**：对照 `agents.md` 检查命名、文件头注释、无 CDN、无框架。
