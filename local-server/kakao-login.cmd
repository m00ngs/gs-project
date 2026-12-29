@echo off
rem Gets the operator's Kakao refresh token and saves it to project\.env.local
chcp 65001 >nul
node "%~dp0kakao-login.cjs"
pause
