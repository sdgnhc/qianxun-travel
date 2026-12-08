@echo off
chcp 65001 >nul
title 千寻旅记 · 启动服务
cd /d "%~dp0"

echo ============================================
echo   千寻旅记 · 本地服务启动
echo ============================================
echo.

set "NODE_EXE="

rem 1) 优先使用本目录自带的 node 运行时（无需安装 Node.js）
if exist "%~dp0runtime-node.exe" set "NODE_EXE=%~dp0runtime-node.exe"

rem 2) 其次使用系统里已安装的 node
if not defined NODE_EXE (
  where node >nul 2>nul && set "NODE_EXE=node"
)

if not defined NODE_EXE (
  echo [错误] 没有找到 Node.js。
  echo 请把 runtime-node.exe 放到本目录，或安装 Node.js 后重试。
  echo.
  pause
  exit /b 1
)

echo 使用运行时：%NODE_EXE%
echo 正在启动服务，启动后会自动打开浏览器...
echo 关闭本窗口即停止服务。
echo.

start "" /b cmd /c "timeout /t 2 >nul & start http://localhost:8080/index.html"

"%NODE_EXE%" server\pxServer.js

echo.
echo 服务已停止。按任意键关闭窗口。
pause >nul
