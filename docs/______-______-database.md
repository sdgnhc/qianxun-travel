# 数据库文档 · 千寻旅记（路径 C：本地 JSON 数据）

> 学号：______  姓名：______  时间：2026-12-10
> 说明：本项目选择路径 C（本地 JSON + 模拟接口），数据以 JSON 文件形式存放在 `data/` 目录，
> 服务端读写这些文件完成增删改查，等价于“数据库 + 数据访问层”。本文件描述结构、字段、关联关系与测试数据。
> 若后续迁移到路径 A（MySQL / SQLite），可直接使用第 5 节的建表语句重建数据库。

---

## 1. 数据文件总览

| 文件 | 对应“表” | 记录数（测试数据） | 说明 |
| --- | --- | --- | --- |
| `data/users.json` | users | 3 | 用户（管理员 1 + 普通用户 2） |
| `data/travels.json` | travels | 12 | 旅行攻略（列表页、详情页的主数据） |
| `data/categories.json` | categories | 5 | 攻略分类（栏目导航） |
| `data/comments.json` | comments | 15 | 攻略点评 |
| `data/favorites.json` | favorites | 7 | 用户收藏关系 |

导出文件：`docs/______-______-data.json`（全部数据的一次性快照）。

## 2. 实体关系

```
categories 1 ──── n travels        （travels.categoryId = categories.id）
travels    1 ──── n comments       （comments.travelId  = travels.id）
users      1 ──── n comments       （comments.userId   = users.id）
users      n ──── n travels        （通过 favorites 关联：userId + travelId）
```

## 3. 表结构说明

### 3.1 users（用户）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | number | 主键，自增 | 用户编号 |
| username | string | 唯一，3–16 位字母/数字/下划线 | 登录名 |
| nickname | string | 2–12 位 | 昵称 |
| email | string | 可空 | 邮箱 |
| phone | string | 可空，11 位手机号 | 手机号 |
| password | string(64) | 非空 | SHA-256(`password` + `salt`) 的十六进制 |
| salt | string | 非空 | 固定盐值 `qianxun2026`（演示项目；生产环境应每用户随机） |
| avatar | string | 非空 | 头像相对路径 |
| bio | string | 可空 | 个人简介 |
| role | string | `admin` / `user` | 角色（后台写接口仅 admin 可用） |
| status | number | 1 正常 / 0 禁用 | 状态 |
| createdAt | string | 非空 | 注册时间 `YYYY-MM-DD HH:mm:ss` |

### 3.2 travels（攻略）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | number | 主键 | 攻略编号 |
| title | string | 非空，≤80 | 标题 |
| categoryId | number | 外键 → categories.id | 分类 |
| city | string | 非空 | 城市 |
| province | string | 非空 | 省份 |
| author | string | 非空 | 作者昵称 |
| cover | string | 非空 | 封面相对路径 |
| days | number | ≥1 | 建议天数 |
| cost | number | ≥0 | 人均预算（元） |
| bestSeason | string | 可空 | 最佳季节 |
| tags | string[] | 可空 | 标签 |
| summary | string | 非空，≤160 | 摘要（列表页展示） |
| content | string[] | 非空 | 正文段落（详情页展示，比列表多） |
| recommend | number | 1 推荐 / 0 普通 | 是否编辑推荐（首页轮播） |
| views | number | ≥0 | 浏览量（访问详情 +1） |
| likes | number | ≥0 | 点赞数 |
| createdAt | string | 非空 | 发布时间 |
| updatedAt | string | 可空 | 最后修改时间 |

### 3.3 categories（分类）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | number | 主键 | 分类编号 |
| name | string | 唯一 | 分类名称 |
| slug | string | 唯一，英文小写 | 标识 |
| icon | string | 非空 | 图标名（对应 iconfont 类） |
| sort | number | ≥1 | 排序（升序） |
| status | number | 1 启用 / 0 停用 | 状态 |
| description | string | 可空 | 分类说明 |

### 3.4 comments（评论）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | number | 主键 | 评论编号 |
| travelId | number | 外键 → travels.id | 所属攻略 |
| userId | number | 外键 → users.id | 评论人 |
| nickname | string | 非空 | 冗余昵称（便于列表展示） |
| avatar | string | 非空 | 冗余头像 |
| content | string | 非空，≤200 | 评论内容 |
| rating | number | 1–5 | 评分 |
| status | number | 1 显示 / 0 隐藏 | 状态（前台只显示 1） |
| createdAt | string | 非空 | 评论时间 |

### 3.5 favorites（收藏）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | number | 主键 | 收藏编号 |
| userId | number | 外键 → users.id | 用户 |
| travelId | number | 外键 → travels.id | 攻略 |
| createdAt | string | 非空 | 收藏时间 |

唯一约束：`(userId, travelId)`。

## 4. 测试数据摘要

### users

| id | username | nickname | role | status | createdAt |
| --- | --- | --- | --- | --- | --- |
| 1 | admin | 管理员 | admin | 1 | 2026-11-01 09:00:00 |
| 2 | zhangsan | 张三 | user | 1 | 2026-11-03 10:20:00 |
| 3 | lisi | 李四 | user | 1 | 2026-11-06 15:12:00 |

> 密码哈希：admin/admin123 → `234eef27…6cae25`；普通用户/123456 → `33aeaade…d83c7e1`。

### categories

| id | name | slug | icon | sort | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | 城市漫步 | citywalk | trail | 1 | 在城市里慢慢走，寻找巷子里的生活气息 |
| 2 | 自然风光 | nature | mountain | 2 | 山川湖海与森林雪原 |
| 3 | 海岛度假 | island | sun | 3 | 阳光、沙滩与浮潜 |
| 4 | 人文古迹 | culture | landmark | 4 | 古城、寺庙与博物馆 |
| 5 | 美食探店 | food | food | 5 | 按城市和口味整理的本地美食地图 |

### travels（12 条，节选）

| id | title | categoryId | city | days | cost | views |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 杭州西湖一日半：从断桥走到龙井茶山的慢行路线 | 1 | 杭州 | 2 | 680 | 2681 |
| 2 | 敦煌四日：莫高窟、鸣沙山与戈壁公路的自驾攻略 | 4 | 敦煌 | 4 | 2400 | 1927 |
| 3 | 三亚后海村三天：冲浪新手也能站稳的海边假期 | 3 | 三亚 | 3 | 3600 | 1451 |
| 4 | 成都老城区美食地图：用三天吃遍建设路与玉林路 | 5 | 成都 | 3 | 1200 | 3120 |
| 5 | 云南大理洱海环湖：骑行走完129公里的两周实测 | 2 | 大理 | 5 | 2100 | 2210 |
| 6 | 泉州古城48小时：逛遍开元寺与西街的烟火气 | 4 | 泉州 | 2 | 900 | 1180 |
| 7 | 呼伦贝尔草原自驾：七月的花海与星空露营 | 2 | 呼伦贝尔 | 5 | 4500 | 1640 |
| 8 | 南京梧桐道散步记：从颐和路到鸡鸣寺的秋天 | 1 | 南京 | 1 | 200 | 2360 |
| 9 | 涠洲岛四天三夜：海岛上的沉船、灯塔与海鲜市场 | 3 | 北海 | 4 | 2300 | 1320 |
| 10 | 西安城墙与回民街：两天吃透一条千年老街 | 5 | 西安 | 2 | 1100 | 1760 |
| 11 | 婺源篁岭晒秋：藏在山间的徽派村落摄影指南 | 2 | 上饶 | 3 | 1500 | 980 |
| 12 | 厦门鼓浪屿与沙坡尾：城市与海岛的两种浪漫 | 1 | 厦门 | 3 | 1700 | 1560 |

### comments / favorites

- comments：覆盖 12 篇攻略中的 12 篇，其中 1 条 `status=0` 用于验证前台隐藏逻辑；
- favorites：zhangsan 收藏 敦煌、大理、南京；lisi 收藏 杭州、成都、西安，另有 1 条用于收藏榜。

## 5. 如需迁移到路径 A：建表 SQL（按执行顺序）

```sql
-- 1. 分类
CREATE TABLE categories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL UNIQUE,
  slug        TEXT    NOT NULL UNIQUE,
  icon        TEXT    NOT NULL,
  sort        INTEGER NOT NULL DEFAULT 99,
  status      INTEGER NOT NULL DEFAULT 1,
  description TEXT
);

-- 2. 用户
CREATE TABLE users (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  username  TEXT    NOT NULL UNIQUE,
  nickname  TEXT    NOT NULL,
  email     TEXT,
  phone     TEXT,
  password  TEXT    NOT NULL,
  salt      TEXT    NOT NULL,
  avatar    TEXT    NOT NULL,
  bio       TEXT,
  role      TEXT    NOT NULL DEFAULT 'user' CHECK (role IN ('admin','user')),
  status    INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT    NOT NULL
);

-- 3. 攻略（依赖分类）
CREATE TABLE travels (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL,
  categoryId INTEGER NOT NULL REFERENCES categories(id),
  city       TEXT    NOT NULL,
  province   TEXT    NOT NULL,
  author     TEXT    NOT NULL,
  cover      TEXT    NOT NULL,
  days       INTEGER NOT NULL,
  cost       INTEGER NOT NULL,
  bestSeason TEXT,
  tags       TEXT,
  summary    TEXT    NOT NULL,
  content    TEXT    NOT NULL,
  recommend  INTEGER NOT NULL DEFAULT 0,
  views      INTEGER NOT NULL DEFAULT 0,
  likes      INTEGER NOT NULL DEFAULT 0,
  createdAt  TEXT    NOT NULL,
  updatedAt  TEXT
);

-- 4. 评论（依赖用户与攻略）
CREATE TABLE comments (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  travelId  INTEGER NOT NULL REFERENCES travels(id) ON DELETE CASCADE,
  userId    INTEGER NOT NULL REFERENCES users(id),
  nickname  TEXT    NOT NULL,
  avatar    TEXT    NOT NULL,
  content   TEXT    NOT NULL,
  rating    INTEGER NOT NULL DEFAULT 5,
  status    INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT    NOT NULL
);

-- 5. 收藏（依赖用户与攻略，联合唯一）
CREATE TABLE favorites (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  userId    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  travelId  INTEGER NOT NULL REFERENCES travels(id) ON DELETE CASCADE,
  createdAt TEXT    NOT NULL,
  UNIQUE (userId, travelId)
);

-- 测试数据（节选）
INSERT INTO categories (id, name, slug, icon, sort, status, description) VALUES
  (1, '城市漫步', 'citywalk', 'trail', 1, 1, '在城市里慢慢走，寻找巷子里的生活气息和隐藏小店'),
  (2, '自然风光', 'nature', 'mountain', 2, 1, '山川湖海与森林雪原，适合喜欢大景的旅行者');

INSERT INTO users (id, username, nickname, email, phone, password, salt, avatar, bio, role, status, createdAt) VALUES
  (1, 'admin', '管理员', 'admin@example.com', '13800000001', '234eef27122a5a5936d0bf7430005a810c99146214dffacd1b18328d8f6cae25', 'qianxun2026', 'images/avatar-1.svg', '千寻旅记平台管理员', 'admin', 1, '2026-11-01 09:00:00');

INSERT INTO travels (id, title, categoryId, city, province, author, cover, days, cost, bestSeason, tags, summary, content, recommend, views, likes, createdAt) VALUES
  (1, '杭州西湖一日半：从断桥走到龙井茶山的慢行路线', 1, '杭州', '浙江', '张三', 'images/travel-1.svg', 2, 680, '3-5月 / 10-11月', '城市漫步,湖景,骑行', '避开人潮的西湖慢游法：清晨断桥、午后茅家埠、傍晚南山路，再拐进龙井村喝一杯新茶。', '["西湖的精彩不在打卡点……","沿着白堤走到孤山……"]', 1, 2681, 356, '2026-11-30 09:12:00');

INSERT INTO comments (travelId, userId, nickname, avatar, content, rating, status, createdAt) VALUES
  (1, 3, '李四', 'images/avatar-3.svg', '茅家埠那段真的安静，上周按这个路线走了一遍。', 5, 1, '2026-12-01 10:20:00');

INSERT INTO favorites (userId, travelId, createdAt) VALUES (2, 2, '2026-11-29 10:00:00');
```
