# 千寻旅记 · Travel Guide Platform

> 《高级网页设计 I》三级项目 · 网站设计与实现
> 学号：你的学号　姓名：林润臣

千寻旅记是一个面向真实旅行者的目的地攻略平台：可以按兴趣浏览攻略、查看行程详情、发表点评与收藏，也可以通过“行程规划器”和“AI 行程助手”把想法整理成可执行的行程；管理员可在后台维护攻略、分类、用户与评论，并在仪表盘查看统计数据。

## 发布链接

- 源码仓库（GitHub，Public）：https://github.com/SDGNHC/qianxun-travel
- 本地运行：http://localhost:8080/index.html

## 项目概况

| 项目 | 内容 |
| --- | --- |
| 选题 | 自拟题目：旅行攻略平台（参考携程攻略、马蜂窝的信息组织方式，页面按原创原型重新设计） |
| 所选端 | PC 端 |
| 后端路径 | 路径 C：本地 JSON 数据 + Node.js 模拟接口服务 |
| 前台页面 | 10 页：首页、攻略列表、攻略详情、搜索、行程规划、AI 行程助手、登录、注册、个人中心、关于我们（另有 404） |
| 后台页面 | 登录、仪表盘、攻略管理、分类管理、用户管理、评论管理 |
| 前端接口 | 22 个 |
| 测试 | 31 项端到端测试全部通过 |

## 技术架构

- 表现层：HTML5 + CSS3（Flex / Grid）+ 原生 JavaScript（ES6+），无框架、无 UI 库、无 CDN。
- 数据层：前后端分离，页面通过 fetch 调用统一响应格式 { code, message, data } 的接口。
- 鉴权层：登录返回 token 存 localStorage，请求头携带 Bearer；未登录访问管理接口返回 401。
- 智能层：AI 行程助手由服务端调用 OpenAI 兼容接口，密钥只在服务端环境变量；未配置时自动降级为离线规则版。

## 目录结构

    travel-guide/
    ├── public/                前端页面、样式、脚本、图片、字体、后台
    ├── data/                  路径 C 的 JSON 数据
    ├── server/                模拟接口服务与 LLM 调用
    ├── tools/                 构建与自测脚本（运行项目不需要）
    ├── docs/                  接口文档、数据库文档、提示词记录、测试记录、数据导出
    ├── agents.md              项目规则
    ├── start.bat              一键启动脚本
    └── README.md              本文件

## 本地运行

需要 Node.js 18 及以上版本（已测试 v22.14.0）。

**方式一：双击 start.bat**（自动检测 Node.js 并打开浏览器）

**方式二：命令行**

    cd E:\网页三级项目\travel-guide
    node server/pxServer.js

启动后：

- 前台：http://localhost:8080/index.html
- 后台：http://localhost:8080/admin/index.html

测试账号：

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | admin | admin123 |
| 普通用户 | zhangsan | 123456 |

## AI 助手大模型配置（可选）

    设置环境变量后启动：
    LLM_API_KEY  大模型密钥
    LLM_BASE_URL 默认 https://api.deepseek.com
    LLM_MODEL    默认 deepseek-chat

未配置时助手使用离线规则版回答，页面仍然可用。

## 文档索引

- 接口文档：docs/接口文档
- 数据库文档：docs/数据库文档
- 提示词记录：docs/提示词记录
- 测试记录：docs/测试记录
- 项目报告：同级目录的 docx / pdf 文件