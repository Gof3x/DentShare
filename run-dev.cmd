@echo off
setlocal
set "ROOT=%~dp0"
cd /d "%ROOT%"

set "NODE_PATH_1=C:\Program Files\nodejs\node.exe"
set "NODE_PATH_2=C:\Program Files (x86)\nodejs\node.exe"
set "NODE_PATH_3=%LOCALAPPDATA%\Programs\nodejs\node.exe"

if exist "%NODE_PATH_1%" (
  set "NODE_EXE=%NODE_PATH_1%"
) else if exist "%NODE_PATH_2%" (
  set "NODE_EXE=%NODE_PATH_2%"
) else if exist "%NODE_PATH_3%" (
  set "NODE_EXE=%NODE_PATH_3%"
) else (
  echo Node.js/npm nao encontrados. Instale em https://nodejs.org/
  exit /b 1
)

if not exist ".env" (
  copy /y ".env.example" ".env" >nul
)

if not defined PORT set "PORT=3002"

"%NODE_EXE%" src\server.js
