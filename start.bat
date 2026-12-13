@echo off
chcp 65001 >nul
title 千寻旅记 · 启动服务
cd /d "%~dp0"
echo ============================================
echo   千寻旅记 · 本地服务启动
echo ============================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo [提示] 未检测到 Node.js，请先安装 Node.js 18 及以上版本：
  echo        https://nodejs.org/zh-cn
  echo 安装后重新双击本文件即可。
  pause
  exit /b 1
)
echo 正在启动服务，即将自动打开 http://localhost:8080/index.html
echo 关闭本窗口即停止服务。
echo.
start "" /b cmd /c "timeout /t 2 >nul & start http://localhost:8080/index.html"
node server\pxServer.js
pause