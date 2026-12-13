# agents.md · 千寻旅记 项目规则

> 姓名：林润臣  学号：24001010712  时间：2026-12-01
> 本文件约定本项目的命名、目录、代码风格与协作规则，所有页面与脚本均应遵守。

---

## 一、项目约定

| 项 | 约定 |
| --- | --- |
| 项目名称 | 千寻旅记（Travel Guide Platform） |
| 姓名拼音前缀 | `qianxun`（CSS 中统一缩写为 `qx`） |
| 前端技术 | HTML5 + CSS3 + 原生 JavaScript（ES6+） |
| 禁止使用 | Vue / React / jQuery / Bootstrap 等框架、任何 UI 组件库、任何 CDN 在线资源、带文字的截图充当页面图片 |
| 后端路径 | 路径 C：本地 JSON + Node.js 模拟接口服务 |
| 端口 | 8080（可用环境变量 `PORT` 覆盖） |

---

## 二、命名约定

### 1. CSS 类名

- 所有自定义类名以 `qx-` 开头（`qx` 为姓名拼音缩写）：`.qx-header`、`.qx-card`、`.qx-btn--ghost`。
- 采用 BEM 风格：块 `qx-card`、元素 `qx-card__title`、修饰符 `qx-btn--sm`。
- 图标字体类：`.qx-icon` 与 `.qx-icon-<图标名>`（如 `.qx-icon-search`）。

### 2. JavaScript 变量与函数

- 全局对象：`qxApi`、`qxAuth`、`qxUtil`、`qxLayout`、`qxFx`、`qxStorage`、`qxCaptcha`、`qxRules`、`qxAdmin`、`qxCharts`。
- 函数命名：小驼峰 + `qx` 前缀（对象方法名保持动作语义，如 `qxApi.get()`、`qxUtil.toast()`）。
- 常量：全大写，如 `qxStorage.TOKEN`、`PASSWORD_SALT`。
- DOM id 统一 `qx-` 前缀：`qx-header`、`qx-rows`、`qx-modal`。

### 3. 服务端

- 函数：`qianxun` 前缀，小驼峰：`qianxunRead()`、`qianxunWrite()`、`qianxunIssueToken()`、`qianxunPaginate()`。
- 数据文件（等同表名）：`users`、`travels`、`categories`、`comments`、`favorites`。
- 字段命名：小驼峰（`categoryId`、`createdAt`、`bestSeason`）。

### 4. 文件与目录

- 全部使用英文小写与连字符：`travel-detail.html`、`qianxun-admin-travels.js`。
- 主样式文件为姓名全拼：`css/qianxun.css`；后台样式 `css/qianxun-admin.css`。
- 图片：`images/travel-1.svg`、`images/icon-search.svg`、`images/avatar-1.svg`。

---

## 三、目录约定

```
public/           前端静态资源（html / css / js / images / fonts / admin）
data/             路径 C 的 JSON 数据
server/           模拟接口服务与 LLM 调用
tools/            构建与自测脚本（运行项目不需要）
docs/             文档、模板、测试记录、报告源码
```

- 页面脚本一律放在 `public/js/`，与 HTML 分离；不允许在页面里写大段内联脚本（后台登录页的短脚本除外）。
- 后端接口全部集中在 `server/pxServer.js` 的“路由表”中，按前台 → 用户 → 收藏 → 行程 → 后台分组注册。
- **路由注册顺序**：固定路径（如 `/api/travels/banners`）必须写在动态参数路径（`/api/travels/:id`）之前。
- 后台页面由 `tools/buildAdminPages.js` 依据 `docs/_admin-template.html` 统一生成，不要在生成的页面中叠加修改。

---

## 四、代码风格

1. **文件头注释**：每个 `.html`、`.css`、`.js`、`.py` 文件开头注明“文件用途 + 姓名 + 学号 + 时间”。
2. HTML：语义化标签（`header/nav/main/section/article/aside/footer`），每个页面必须包含页头（`#qx-header`）、主体、页脚（`#qx-footer`），`head` 中设置 `viewport`。
3. CSS：禁止 `float` 布局，统一使用 Flex / Grid；颜色、间距优先使用 `:root` 中的自定义属性；过渡时间统一 `0.3s`。
4. JavaScript：
   - 严格模式 `'use strict';`；
   - 使用 `const` / `let`，模板字符串与箭头函数；
   - DOM 操作前判空，接口返回数据一律经 `qxUtil.esc()` 转义后再插入 HTML，防止 XSS；
   - 事件优先使用事件委托；高频事件（input / resize / scroll）使用 `qxUtil.debounce()` 防抖。
5. 接口调用：统一通过 `qxApi.get/post/put/del`，自动携带 token 并统一处理 401；不直接使用 `fetch`（后台截图脚本除外）。
6. 服务端：所有响应使用统一结构 `{ code, message, data }`，`code` 与 HTTP 状态码一致；错误通过抛出 `err.status` 的方式返回。

---

## 五、资源与内容规则

1. 图片、图标、字体全部本地化，**禁止 CDN**；图标使用自研 iconfont 字体（`css/qianxun-iconfont.css` + `fonts/qianxun-iconfont.ttf`）。
2. 禁止使用带文字的截图充当页面图片，所有文字由 HTML + CSS 实现；插画为程序绘制的 SVG。
3. 所有密码在服务端加盐哈希后存储，接口不返回密码字段。
4. 新增页面必须：设置 `viewport`、引入 `css/qianxun.css` 与 `css/qianxun-iconfont.css`、引入 `js/qianxun-common.js`。

---

## 六、提交规范

- 使用 Conventional Commits：`feat: 新增行程规划页`、`fix: 修复列表分页参数`、`docs: 补充接口文档`、`style: 统一卡片间距`、`refactor:`、`chore:`。
- 每次提交对应一个可完整演示的功能，提交信息使用中文描述，正文说明改动点与自测结果。
- 不提交 `node_modules`、`.env`、任何密钥文件。
