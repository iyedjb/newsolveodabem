@echo off

REM === CHANGE THIS PATH ONLY IF PROJECT MOVES ===
cd /d C:\Users\Daniel\Desktop\notuch

echo ===============================
echo Starting server (DEV MODE)
echo ===============================

set NODE_ENV=development

echo.
echo Network IP:
ipconfig | find "IPv4"

echo.
echo Starting server...
npx tsx server/index.ts

echo.
echo Opening browser...
start http://192.168.7.200:5000

echo.
echo Server is running.
echo Do NOT close this window.
echo ===============================
pause
