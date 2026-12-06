# 接口请求/响应实测记录

> 时间：2026-12-10　环境：本机 http://localhost:8080　生成方式：node tools/api-evidence.js（开发期脚本）

## GET /api/travels?categoryId=2&page=1&size=2&sort=hot
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":{"total":3,"page":1,"size":2,"list":[{"id":5,"title":"云南大理洱海环湖：骑行走完129公里的两周实测","categoryId":2,"categoryName":"自然风光","city":"大理","province":"云南","author":"张三","cover":"images/travel-5.svg","days":5,"cost":2100,"tags":["骑行","湖景","自然风光"],"summary":"洱海生态廊道开通后，环湖骑行变得非常舒服。按东岸、西岸分两天走，把最美的时间留给日出和日落。","views":2210,"likes":274,"recommend":0,"createdAt":"2026-11-20 08:15:00"},{"id":7,"title":"呼伦贝尔草原自驾：七月的花海与星空露营","categoryId":2,"categoryName":"自然风光","city":"呼伦贝尔","province":"内蒙古","author":"张三","cover":"images/travel-7.svg","days":5,"cost":4500,"tags":["自驾","草原","露营"],"summary":"从海拉尔出发，沿莫日格勒河、额尔古纳、室韦一路向北，七天里最难忘的是草原上的一场星空。","views":1640,"likes":210,"recommend":0,"createdAt":"2026-11-15 10:00:00"}]}}
```

## GET /api/travels/search?kw=大理
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":{"total":1,"page":1,"size":9,"list":[{"id":5,"title":"云南大理洱海环湖：骑行走完129公里的两周实测","categoryId":2,"categoryName":"自然风光","city":"大理","province":"云南","author":"张三","cover":"images/travel-5.svg","days":5,"cost":2100,"tags":["骑行","湖景","自然风光"],"summary":"洱海生态廊道开通后，环湖骑行变得非常舒服。按东岸、西岸分两天走，把最美的时间留给日出和日落。","views":2210,"likes":274,"recommend":0,"createdAt":"2026-11-20 08:15:00"}],"suggestions":["骑行","湖景","自然风光"]}}
```

## GET /api/travels/2
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":{"id":2,"title":"敦煌四日：莫高窟、鸣沙山与戈壁公路的自驾攻略","categoryId":4,"city":"敦煌","province":"甘肃","author":"李四","cover":"images/travel-2.svg","days":4,"cost":2400,"bestSeason":"5-6月 / 9-10月","tags":["人文古迹","自驾","沙漠"],"summary":"把敦煌拆成四天：石窟的细节、沙漠的日落、戈壁的公路，以及一条容易被忽略的榆林窟线。","content":["莫高窟一定要提前在官方渠道预约，A类票能看8个洞窟加两场数字电影，建议约上午场，光线和讲解节奏都更好。洞窟内禁止拍照，出来后在陈列中心可以慢慢看复制窟。","鸣沙山的最佳时间是下午五点半以后入园，先骑骆驼到月牙泉上方，再往回走看日落。鞋套建议在现场租，十元左右，比自己带方便。","第三天留给戈壁：从敦煌市区自驾到雅丹魔鬼城约两小时，沿途是笔直的公路和成片的发电风车。傍晚返程时可以在西千佛洞停一下，那里的壁画保存得非常细致。","如果还有一天，强烈建议去瓜州的榆林窟，车程约一个半小时，讲解员通常只带两三个游客，体验比莫高窟更安静。","饮食方面，敦煌的驴肉黄面和杏皮水都不错，夜市推荐沙洲夜市，但要注意避开晚上九点后的高峰。"],"recommend":1,"views":1929,"likes":241,"createdAt":"2026-11-28 14:30:00","updatedAt":"2026-11-28 14:30:00","categoryName":"人文古迹","commentCount":1,"comments":[{"id":3,"travelId":2,"userId":2,"nickname":"张三","avatar":"images/avatar-2.svg","content":"榆林窟确实宝藏，讲解员讲了两小时，人很少。","rating":5,
…（已截断）
```

## GET /api/travels/999
HTTP/1.1 404 Not Found
```json
{"code":404,"message":"攻略不存在","data":null}
```

## GET /api/travels/rank
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":{"hot":[{"id":4,"title":"成都老城区美食地图：用三天吃遍建设路与玉林路","categoryId":5,"categoryName":"美食探店","city":"成都","province":"四川","author":"李四","cover":"images/travel-4.svg","days":3,"cost":1200,"tags":["美食探店","城市漫步","市井"],"summary":"一份能直接照着走的成都吃货路线：早餐小面、中午冒菜、下午茶馆、晚上串串，中间穿插三次散步消食。","views":3128,"likes":402,"recommend":0,"createdAt":"2026-11-22 19:40:00"},{"id":1,"title":"杭州西湖一日半：从断桥走到龙井茶山的慢行路线","categoryId":1,"categoryName":"城市漫步","city":"杭州","province":"浙江","author":"张三","cover":"images/travel-1.svg","days":2,"cost":680,"tags":["城市漫步","湖景","骑行"],"summary":"避开人潮的西湖慢游法：清晨断桥、午后茅家埠、傍晚南山路，再拐进龙井村喝一杯新茶。","views":2682,"likes":356,"recommend":1,"createdAt":"2026-11-30 09:12:00"},{"id":8,"title":"南京梧桐道散步记：从颐和路到鸡鸣寺的秋天","categoryId":1,"categoryName":"城市漫步","city":"南京","province":"江苏","author":"李四","cover":"images/travel-8.svg","days":1,"cost":200,"tags":["城市漫步","秋景","民国建筑"],"summary
…（已截断）
```

## GET /api/categories
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":[{"id":1,"name":"城市漫步","slug":"citywalk","icon":"trail","sort":1,"status":1,"description":"在城市里慢慢走，寻找巷子里的生活气息和隐藏小店","travelCount":3},{"id":2,"name":"自然风光","slug":"nature","icon":"mountain","sort":2,"status":1,"description":"山川湖海与森林雪原，适合喜欢大景的旅行者","travelCount":3},{"id":3,"name":"海岛度假","slug":"island","icon":"sun","sort":3,"status":1,"description":"阳光、沙滩与浮潜，慢节奏的海边假期攻略","travelCount":2},{"id":4,"name":"人文古迹","slug":"culture","icon":"landmark","sort":4,"status":1,"description":"古城、寺庙与博物馆，穿越时间的人文之旅","travelCount":2},{"id":5,"name":"美食探店","slug":"food","icon":"food","sort":5,"status":1,"description":"按城市和口味整理的本地美食地图","travelCount":2}]}
```

## GET /api/comments?travelId=1
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":[{"id":2,"travelId":1,"userId":2,"nickname":"张三","avatar":"images/avatar-2.svg","content":"周末断桥确实人太多，建议改成工作日的清晨出发。","rating":4,"status":1,"createdAt":"2026-12-02 08:05:00"},{"id":1,"travelId":1,"userId":3,"nickname":"李四","avatar":"images/avatar-3.svg","content":"茅家埠那段真的安静，上周按这个路线走了一遍，中午在茶农家吃饭很值。","rating":5,"status":1,"createdAt":"2026-12-01 10:20:00"}]}
```

## POST /api/user/login
```json
{
  "username": "zhangsan",
  "password": "123456",
  "captcha": "ABCD",
  "captchaAnswer": "ABCD"
}
```
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":{"token":"qx_12ae816d910781abcc1225d7a7a05d46ed9c","user":{"id":2,"username":"zhangsan","nickname":"张三","email":"zhangsan@example.com","phone":"13800000002","avatar":"images/avatar-2.svg","bio":"旅行笔记爱好者","role":"user","status":1,"createdAt":"2026-11-03 10:20:00"}}}
```

## POST /api/user/login
```json
{
  "username": "zhangsan",
  "password": "123456",
  "captcha": "ZZZZ",
  "captchaAnswer": "ABCD"
}
```
HTTP/1.1 400 Bad Request
```json
{"code":400,"message":"图形验证码错误","data":null}
```

## GET /api/user/info
```json
{
  "Authorization": "Bearer invalid"
}
```
HTTP/1.1 401 Unauthorized
```json
{"code":401,"message":"未登录或登录已过期","data":null}
```

## GET /api/favorites
```json
{
  "Authorization": "invalid"
}
```
HTTP/1.1 401 Unauthorized
```json
{"code":401,"message":"未登录或登录已过期","data":null}
```

## POST /api/planner
```json
{
  "city": "杭州",
  "days": 2,
  "budget": 2000,
  "style": "citywalk"
}
```
HTTP/1.1 200 OK
```json
{"code":0,"message":"ok","data":{"days":2,"city":"杭州","style":"citywalk","plan":[{"day":1,"city":"杭州","title":"Day 1 · 老城街巷早餐 → 博物馆 / 美术馆","tips":["上午：老城街巷早餐","下午：博物馆 / 美术馆","预算参考：约 1000 元（含住宿、餐饮、交通）"]},{"day":2,"city":"杭州","title":"Day 2 · 骑行城市绿道 → 街角咖啡馆 → 复古市集","tips":["上午：骑行城市绿道","下午：街角咖啡馆","预算参考：约 1000 元（含住宿、餐饮、交通）"]}],"tips":["去杭州之前建议先查一下节日、展会人流，避开高峰更舒服。","总预算 2000 元 / 2 天，平均每天 1000 元，住宿建议占 40% 左右。","把每天的主要点位控制在 3 个以内，留出散步和临时调整的时间。"]}}
```

## GET /api/admin/travels
HTTP/1.1 401 Unauthorized
```json
{"code":401,"message":"未登录或登录已过期","data":null}
```

## GET /api/admin/stat/overview
```json
{
  "Authorization": "Bearer invalid"
}
```
HTTP/1.1 401 Unauthorized
```json
{"code":401,"message":"未登录或登录已过期","data":null}
```
