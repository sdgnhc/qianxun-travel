# 千寻旅记 · Travel Guide Platform

> 《高级网页设计 I》三级项目 · 网站设计与实现
> 学号：______  姓名：______  发布时间：2026-12-10

千寻旅记是一个面向真实旅行者的目的地攻略平台：用户可以按兴趣浏览攻略、查看行程详情、发表点评与收藏，也可以通过“行程规划器”和“AI 行程助手”把想法整理成可执行的行程；管理员可在后台维护攻略、分类、用户与评论，并在仪表盘查看统计数据。

---

## 一、项目概况

| 项目 | 内容 |
| --- | --- |
| 选题 | 自拟题目：旅行攻略平台（参考携程攻略、马蜂窝的信息组织方式，页面按原创原型重新设计） |
| 所选端 | PC 端（视口宽度 ≥ 1280px） |
| 后端路径 | 路径 C：本地 JSON 数据 + 模拟接口服务（Node.js 原生 http 模块，统一响应格式、真实 HTTP 状态码） |
| 前台页面 | 首页、攻略列表、攻略详情、搜索、行程规划、AI 行程助手、登录、注册、个人中心、关于我们（10 页）+ 404 |
| 后台页面 | 后台登录、仪表盘、攻略管理、分类管理、用户管理、评论管理 |
| 前端接口 | 20+ 个（列表、详情、搜索、榜单、轮播、分类、评论、收藏、登录、注册、用户信息、行程规划、LLM 对话、后台统计与四类实体的增删改查） |
| JavaScript 效果 | 轮播图、tab 选项卡、数字滚动计数、搜索过滤（防抖）、本地存储（收藏/搜索历史/行程草稿）、表单校验、滚动监听、搜索联想、Canvas 粒子背景、图形验证码、Canvas 图表等 10+ 个 |
| 动画 | Canvas 粒子背景、transition 悬停反馈、animation 渐入/呼吸/浮动/加载骨架、进度条 |
| 扩展技术 | 自研 iconfont 图标字体、Canvas 手写图表、服务端 LLM 调用、CDP 自动化截图与端到端自测 |

### 发布链接

- 源码仓库（GitHub / Gitee）：`https://gitee.com/______/qianxun-travel`（提交前请替换为自己的公开仓库地址）
- 在线访问（可选）：本地 `http://localhost:8080/index.html`

> 路径 C 的接口服务仅在本机运行；如需要在线访问，可部署到任意支持 Node.js 的平台（服务端零第三方依赖）。

---

## 二、技术架构

```
浏览器（原生 HTML5 + CSS3 + ES6+）
        │  fetch + Authorization: Bearer <token>
        ▼
Node.js 模拟接口服务（server/pxServer.js，原生 http 模块）
        │  统一响应 { code, message, data }
        ▼
data/*.json（users / travels / categories / comments / favorites）—— 等同数据库，增删改写回文件
        │
        └── server/qianxun_llm.js → 大模型接口（OpenAI 兼容协议，密钥仅存于服务端环境变量）
```

- **表现层**：HTML5 语义化标签 + CSS3（Flex / Grid / 自定义属性 / 过渡与动画）+ 原生 JavaScript（ES6+ 模块化命名），未使用任何框架、UI 库或 CDN 资源。
- **数据层**：前后端分离，页面不写死主数据，列表/详情/搜索/评论等全部由接口渲染；详情页通过 `travel-detail.html?id=xxx` 传参。
- **鉴权层**：登录成功后服务端返回 token，前端存 `localStorage` 并在请求头携带；未登录访问管理接口返回 401，前端统一拦截并跳转登录页。
- **智能层**：AI 行程助手由服务端转发大模型请求（兼容 OpenAI Chat Completions 协议），未配置密钥或调用失败时自动降级为离线规则版回答。

### 目录结构

```
travel-guide/
├── index.html                 首页（一级）
├── travel-list.html           攻略列表（二级）
├── travel-detail.html         攻略详情（三级，URL 传参）
├── search.html                高级搜索
├── planner.html               行程规划
├── assistant.html             AI 行程助手
├── login.html                 登录
├── register.html              注册
├── my.html                    个人中心（我的）
├── about.html                 关于我们
├── 404.html                   页面不存在
├── css/
│   ├── qianxun.css            全站唯一主样式（文件名为姓名全拼前缀）
│   ├── qianxun-admin.css      后台样式
│   └── qianxun-iconfont.css   iconfont 图标字体类
├── js/
│   ├── qianxun-common.js      公共脚本（接口封装、登录态、页头页脚、动效）
│   ├── qianxun-index.js       首页脚本
│   ├── qianxun-list.js        列表页脚本
│   ├── qianxun-detail.js      详情页脚本
│   ├── qianxun-search.js      搜索页脚本
│   ├── qianxun-planner.js     行程规划脚本
│   ├── qianxun-assistant.js   AI 助手脚本
│   ├── qianxun-auth.js        登录注册校验与图形验证码
│   ├── qianxun-my.js          个人中心脚本
│   ├── qianxun-admin.js       后台守卫与通用弹窗
│   ├── qianxun-admin-*.js     后台各实体管理脚本
│   ├── qianxun-admin-charts.js Canvas 图表
│   └── qianxun-icons.js       图标路径数据（构建期使用）
├── images/                    本地图片（自绘 SVG 插画、头像、原型稿）
├── fonts/                     iconfont 字体文件
├── admin/                     后台管理（index / login / travels / categories / users / comments）
├── data/                      路径 C 的 JSON 数据（等同数据库）
├── server/                    模拟接口服务 + LLM 调用模块
├── tools/                     项目自用的构建与自测脚本
├── docs/                      接口文档、数据库文档、提示词记录、测试记录、报告源码
├── agents.md                  项目规则（命名、目录、代码风格约定）
├── README.md                  本文件
└── ______-______-prompt.md    提示词记录（提交前按“学号-姓名-prompt.md”重命名）
```

---

## 三、本地运行步骤

### 1. 环境要求

- Node.js ≥ 18（已测试 v24；服务端只用 Node 内置模块，**无需 npm install**）。未安装 Node.js 时可直接双击 `start.bat`，使用项目自带的 `runtime-node.exe` 运行时
- Chrome / Edge 等现代浏览器

### 2. 启动

**方式一：双击 `start.bat`（推荐，无需安装 Node.js）**

项目根目录自带 `runtime-node.exe`，双击 `start.bat` 即可启动服务并自动打开浏览器：<http://localhost:8080/index.html>

**方式二：命令行（需已安装 Node.js 并加入 PATH）**

```bash
node server/pxServer.js
```

启动后访问：

- 前台：<http://localhost:8080/index.html>
- 后台：<http://localhost:8080/admin/index.html>

如提示“无法将 node 项识别为 cmdlet…”，说明 Node.js 未安装或未加入系统 PATH：可直接使用方式一，或安装 Node.js 18+ 后重开命令行窗口。

如需修改端口（仅方式二可用）：

```bash
# Windows PowerShell
$env:PORT=8090; node server/pxServer.js
# macOS / Linux
PORT=8090 node server/pxServer.js
```

### 3. 测试账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `admin123` | 前台登录后可进入后台 |
| 普通用户 | `zhangsan` | `123456` | 收藏、点评演示账号 |
| 普通用户 | `lisi` | `123456` | 同上 |

> 密码在数据文件中以 `SHA-256(密码 + 固定盐)` 存储，不保存明文。

### 4. 开启 AI 行程助手的大模型调用（可选）

未配置时助手使用离线规则版回答，页面仍然可用。配置环境变量后自动切换为真实大模型：

```bash
# Windows PowerShell
$env:LLM_API_KEY="sk-xxxx"
$env:LLM_BASE_URL="https://api.deepseek.com"   # 默认值，可换成其他 OpenAI 兼容服务
$env:LLM_MODEL="deepseek-chat"                 # 默认值
node server/pxServer.js
```

密钥只存在于服务端进程环境变量中，前端代码与页面里不出现任何密钥。

---

## 四、接口一览（详见 `docs/______-______-interface.md`）

| 模块 | 接口 |
| --- | --- |
| 攻略 | `GET /api/travels`、`GET /api/travels/search`、`GET /api/travels/:id`、`GET /api/travels/rank`、`GET /api/travels/banners` |
| 分类 | `GET /api/categories` |
| 评论 | `GET /api/comments`、`POST /api/comments` |
| 用户 | `POST /api/user/login`、`POST /api/user/register`、`GET /api/user/info`、`PUT /api/user/profile`、`POST /api/user/logout` |
| 收藏 | `GET /api/favorites`、`POST /api/favorites`、`DELETE /api/favorites/:travelId` |
| 行程 / AI | `POST /api/planner`、`POST /api/llm/chat` |
| 后台 | `GET /api/admin/stat/overview`、`GET/POST /api/admin/{travels,categories,users,comments}`、`PUT/DELETE /api/admin/{实体}/:id` |

所有接口统一返回：

```json
{ "code": 0, "message": "ok", "data": {} }
```

未登录访问需要鉴权的接口返回 HTTP 401：

```json
{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

---

## 五、构建与自测脚本（开发期使用，运行项目时不需要）

| 脚本 | 作用 |
| --- | --- |
| `node tools/buildImages.js` | 生成攻略封面、分类插画与原型稿 SVG |
| `node tools/buildIcons.js` | 由 `tools/icons.js` 生成 `images/icon-*.svg` |
| `python tools/build_iconfont.py` | 由图标路径生成 iconfont 字体（需 fontTools），同时刷新图标 SVG |
| `node tools/buildAdminPages.js` | 由 `docs/_admin-template.html` 生成后台管理页面 |
| `node tools/capture.js tasks.json` | 使用 CDP 驱动 Edge 无头模式批量截图 |

自测记录见 `docs/______-______-test.md`（31 项端到端测试全部通过）。

---

## 六、规范说明

- 类名、变量、函数统一以本人姓名拼音前缀开头：CSS 类名 `qx-*`、JS 变量与函数 `qx*`（如 `qxApi`、`qxUtil`、`qianxunRead`）、数据表 `*` 对应 JSON 文件 `users/travels/categories/comments/favorites`。
- 样式文件名为姓名全拼：`css/qianxun.css`。
- 每个源码文件头部注释包含姓名、学号与时间。
- 图片、字体、图标全部本地化，无任何 CDN 引用。
- 项目规则详见 `agents.md`。
