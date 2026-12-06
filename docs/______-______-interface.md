# 项目接口文档 · 千寻旅记

> 学号：______  姓名：______  时间：2026-12-10
> 服务地址：`http://localhost:8080`　接口风格：RESTful（接近），统一响应结构
> 需要鉴权的接口在请求头携带：`Authorization: Bearer <token>`

## 0. 通用约定

### 0.1 统一响应结构

```json
{ "code": 0, "message": "ok", "data": {} }
```

| code / HTTP 状态码 | 含义 |
| --- | --- |
| 0 / 200 | 成功 |
| 400 / 400 | 参数错误（如验证码错误、用户名已存在、表单为空） |
| 401 / 401 | 未登录或 token 过期（前端统一拦截并跳转 `login.html`） |
| 403 / 403 | 已登录但无权限（非管理员调用写接口、账号被禁用） |
| 404 / 404 | 资源不存在 |
| 500 / 500 | 服务器错误 |

错误示例：

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

### 0.2 分页参数

列表类接口统一支持 `page`（默认 1）、`size`（默认 8 或 9，最大 50），返回：

```json
{ "total": 12, "page": 1, "size": 9, "list": [ ... ] }
```

### 0.3 测试账号

| 用户名 | 密码 | 角色 |
| --- | --- | --- |
| admin | admin123 | 管理员 |
| zhangsan | 123456 | 普通用户 |

---

## 1. 攻略模块

### 1.1 攻略列表

`GET /api/travels`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 8（前台列表用 9） |
| categoryId | number | 否 | 分类筛选，0 表示全部 |
| kw | string | 否 | 关键词（标题/城市/作者/摘要/标签） |
| field | string | 否 | `title` / `city` / `all`（默认 all） |
| sort | string | 否 | `recent`（默认）/ `hot` / `cost` |

请求示例：

```http
GET /api/travels?categoryId=2&page=1&size=3&sort=hot
```

响应示例（节选）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 3,
    "page": 1,
    "size": 3,
    "list": [
      {
        "id": 5,
        "title": "云南大理洱海环湖：骑行走完129公里的两周实测",
        "categoryId": 2,
        "categoryName": "自然风光",
        "city": "大理",
        "province": "云南",
        "author": "张三",
        "cover": "images/travel-5.svg",
        "days": 5,
        "cost": 2100,
        "tags": ["骑行", "湖景", "自然风光"],
        "summary": "洱海生态廊道开通后，环湖骑行变得非常舒服……",
        "views": 2210,
        "likes": 274,
        "recommend": 0,
        "createdAt": "2026-11-20 08:15:00"
      }
    ]
  }
}
```

### 1.2 搜索攻略

`GET /api/travels/search`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 是 | 搜索关键词 |
| page | number | 否 | 页码 |
| size | number | 否 | 每页条数，默认 9 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 9,
    "list": [ { "id": 5, "title": "云南大理洱海环湖……", "city": "大理" } ],
    "suggestions": ["骑行", "湖景", "自然风光"]
  }
}
```

### 1.3 攻略详情

`GET /api/travels/:id`

请求示例：`GET /api/travels/2`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 2,
    "title": "敦煌四日：莫高窟、鸣沙山与戈壁公路的自驾攻略",
    "categoryId": 4,
    "categoryName": "人文古迹",
    "city": "敦煌",
    "province": "甘肃",
    "author": "李四",
    "cover": "images/travel-2.svg",
    "days": 4,
    "cost": 2400,
    "bestSeason": "5-6月 / 9-10月",
    "tags": ["人文古迹", "自驾", "沙漠"],
    "summary": "把敦煌拆成四天：石窟的细节、沙漠的日落……",
    "content": [
      "莫高窟一定要提前在官方渠道预约……",
      "鸣沙山的最佳时间是下午五点半以后入园……"
    ],
    "views": 1927,
    "likes": 241,
    "commentCount": 1,
    "comments": [
      { "id": 3, "travelId": 2, "userId": 2, "nickname": "张三", "avatar": "images/avatar-2.svg", "content": "榆林窟确实宝藏……", "rating": 5, "status": 1, "createdAt": "2026-11-29 19:30:00" }
    ],
    "related": [ { "id": 6, "title": "泉州古城48小时……", "city": "泉州", "days": 2, "cost": 900 } ]
  }
}
```

> 每次调用详情接口会令 `views` 加 1 并写回数据文件。不存在的 id 返回 404。

### 1.4 榜单

`GET /api/travels/rank` —— 返回热度榜（按浏览量）与收藏榜（按收藏数）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "hot": [ { "id": 4, "title": "成都老城区美食地图……", "views": 3120 } ],
    "fav": [ { "id": 2, "title": "敦煌四日……", "favCount": 2 } ]
  }
}
```

### 1.5 首页轮播

`GET /api/travels/banners` —— 返回推荐攻略（`recommend=1`）按浏览量排序的前 4 条。

## 2. 分类

`GET /api/categories`

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "id": 1, "name": "城市漫步", "slug": "citywalk", "icon": "trail", "sort": 1, "status": 1, "description": "在城市里慢慢走……", "travelCount": 3 }
  ]
}
```

## 3. 评论

### 3.1 某攻略的评论

`GET /api/comments?travelId=1`

### 3.2 发表评论（需登录）

`POST /api/comments`

```json
{ "travelId": 1, "content": "按这条路线走了第三天，确实不错。", "rating": 5 }
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "id": 15, "travelId": 1, "userId": 2, "nickname": "张三", "avatar": "images/avatar-2.svg", "content": "按这条路线走了第三天，确实不错。", "rating": 5, "status": 1, "createdAt": "2026-12-10 21:14:02" }
}
```

## 4. 用户

### 4.1 登录（含图形验证码校验）

`POST /api/user/login`

```json
{ "username": "zhangsan", "password": "123456", "captcha": "A3K9", "captchaAnswer": "A3K9" }
```

（图形验证码由前端 Canvas 生成，明文只保存在本次页面的 JS 变量中，提交时一并校验。）

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "qx_5f0c2f2a6c1d4b8e9a7f3d2c1b0a9e8d7c6b",
    "user": { "id": 2, "username": "zhangsan", "nickname": "张三", "email": "zhangsan@example.com", "phone": "13800000002", "avatar": "images/avatar-2.svg", "bio": "旅行笔记爱好者", "role": "user", "status": 1, "createdAt": "2026-11-03 10:20:00" }
  }
}
```

失败示例（验证码错误 / 密码错误，400）：

```json
{ "code": 400, "message": "图形验证码错误", "data": null }
{ "code": 400, "message": "用户名或密码错误", "data": null }
```

### 4.2 注册

`POST /api/user/register`

```json
{ "username": "wangwu", "nickname": "王五", "email": "wangwu@example.com", "phone": "13800000005", "password": "abc12345" }
```

响应同登录（直接返回 token 与用户信息）。用户名已存在时返回 400 `"用户名已存在"`。

### 4.3 当前用户信息（需登录）

`GET /api/user/info` → `data` 为用户对象（不含密码字段）。

### 4.4 修改个人资料（需登录）

`PUT /api/user/profile`

```json
{ "nickname": "张三三", "email": "zhangsan@example.com", "phone": "13800000002", "bio": "旅行笔记爱好者" }
```

### 4.5 退出登录（需登录）

`POST /api/user/logout` → 服务端删除 token，`data: null`。

## 5. 收藏（需登录）

| 接口 | 说明 | 请求/响应示例 |
| --- | --- | --- |
| `GET /api/favorites` | 我的收藏（含攻略摘要） | `data: [{ "id": 4, "userId": 3, "travelId": 1, "travel": { "id": 1, "title": "杭州西湖一日半……" } }]` |
| `POST /api/favorites` | 添加收藏 | 请求 `{"travelId": 4}` → `{"favorited": true}` |
| `DELETE /api/favorites/:travelId` | 取消收藏 | `DELETE /api/favorites/4` → `{"favorited": false}` |

## 6. 行程规划

`POST /api/planner`（无需登录）

```json
{ "city": "杭州", "days": 3, "budget": 2400, "style": "citywalk" }
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "days": 3,
    "city": "杭州",
    "style": "citywalk",
    "plan": [
      { "day": 1, "city": "杭州", "title": "Day 1 · 老城街巷早餐 → 博物馆 / 美术馆", "tips": ["上午：老城街巷早餐", "下午：博物馆 / 美术馆", "预算参考：约 800 元（含住宿、餐饮、交通）"] }
    ],
    "tips": ["去杭州之前建议先查一下节日、展会人流，避开高峰更舒服。"]
  }
}
```

## 7. LLM 行程助手（需登录）

`POST /api/llm/chat`

```json
{ "question": "大理 4 天，预算 3000 元，喜欢骑行和安静的地方，帮我排一下" }
```

响应示例（已配置 `LLM_API_KEY` 时）：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "mode": "llm", "model": "deepseek-chat", "answer": "建议这样安排……", "usage": { "prompt_tokens": 128, "completion_tokens": 210 } }
}
```

未配置密钥或调用失败时自动降级：

```json
{ "code": 0, "message": "ok", "data": { "mode": "offline", "answer": "可以这样安排去大理的行程：……", "error": "LLM 接口返回 401" } }
```

## 8. 后台管理（均需登录，写操作仅管理员）

### 8.1 仪表盘统计

`GET /api/admin/stat/overview`

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "cards": { "travels": 12, "categories": 5, "users": 3, "comments": 15, "favorites": 7, "views": 22300 },
    "categoryCount": [ { "name": "城市漫步", "value": 3 }, { "name": "自然风光", "value": 3 } ],
    "week": [ { "date": "2026-12-04", "label": "12-04", "travels": 0, "comments": 0, "users": 0 } ],
    "cityTop": [ { "name": "杭州", "value": 1 }, { "name": "敦煌", "value": 1 } ]
  }
}
```

### 8.2 实体增删改查

四个实体 `travels`、`categories`、`users`、`comments` 使用同一套接口：

| 操作 | 方法 | 路径 | 参数 |
| --- | --- | --- | --- |
| 列表 | GET | `/api/admin/<实体>?kw=&page=&size=` | 关键词、分页；`travels` 另支持 `categoryId`，`comments` 另支持 `travelId` |
| 新增 | POST | `/api/admin/<实体>` | 实体字段 JSON |
| 修改 | PUT | `/api/admin/<实体>/:id` | 需修改的字段 JSON |
| 删除 | DELETE | `/api/admin/<实体>/:id` | — |

新增攻略请求示例（仅管理员）：

```http
POST /api/admin/travels
Authorization: Bearer qx_xxx
Content-Type: application/json

{ "title": "西塘古镇两天一夜：水乡夜景与早茶", "categoryId": 1, "city": "嘉兴", "province": "浙江", "author": "张三", "days": 2, "cost": 800, "bestSeason": "四季", "tags": ["水乡", "夜景"], "summary": "测试用攻略", "content": ["第一天傍晚进入西塘……"], "recommend": 0 }
```

响应示例：

```json
{ "code": 0, "message": "ok", "data": { "id": 13, "title": "西塘古镇两天一夜：水乡夜景与早茶", "categoryId": 1, "city": "嘉兴", "views": 0, "likes": 0, "createdAt": "2026-12-10 21:30:00" } }
```

无权限（普通用户 token 调用写接口）与未登录示例：

```json
{ "code": 403, "message": "无权限，仅管理员可操作", "data": null }
{ "code": 401, "message": "未登录或登录已过期", "data": null }
```

删除示例：

```http
DELETE /api/admin/comments/15
Authorization: Bearer qx_xxx

{ "code": 0, "message": "ok", "data": null }
```

---

## 9. 接口测试记录

使用浏览器 DevTools → Network 面板与 Apifox/Postman 逐一测试，自测脚本结果见 `docs/______-______-test.md`：

| 用例 | 期望 | 实际 |
| --- | --- | --- |
| 未登录 `GET /api/admin/travels` | 401 | ✅ 401 Unauthorized |
| 错误验证码登录 | 400 图形验证码错误 | ✅ |
| `GET /api/travels?id 不存在` | 404 攻略不存在 | ✅ |
| 列表分页 `page=2&size=9` | total 12，返回 3 条 | ✅ |
| 搜索 `kw=大理` | 命中 1 条（标题含“大理”的环湖攻略）并返回建议词 | ✅ total=1 |
| 普通用户 token 调用 `POST /api/admin/travels` | 403 | ✅ |
| 管理员新增/编辑/删除攻略 | 200，数据写入 JSON | ✅ |
