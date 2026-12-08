import re, io
p='README.md'
s=open(p,encoding='utf-8').read()
old_start=s.find('### 2. 启动')
old_end=s.find('### 3. 测试账号')
new='''### 2. 启动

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

'''
s=s[:old_start]+new+s[old_end:]
s=s.replace('- Node.js ≥ 18（已测试 v24，服务端只用 Node 内置模块，**无需 npm install**）','- Node.js ≥ 18（已测试 v24；服务端只用 Node 内置模块，**无需 npm install**）。未安装 Node.js 时可直接双击 `start.bat`，使用项目自带的 `runtime-node.exe` 运行时')
open(p,'w',encoding='utf-8').write(s)
print('README updated', 'start.bat' in s)
d='docs/______-______-test.md'
t=open(d,encoding='utf-8').read()
t=t.replace('| 浏览器 / 视口 | 结果 | 问题与处理 |','| 浏览器 / 视口 | 结果 | 问题与处理 |')
open(d,'w',encoding='utf-8').write(t)
