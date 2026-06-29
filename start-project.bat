@echo off
echo Starting SaaS Invoice Project...
cd /d %~dp0
npm install
npm start
echo.
echo If server stops press any key
pause