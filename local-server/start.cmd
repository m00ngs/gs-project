@echo off
rem Local dev server: http://localhost:3000  (stop with Ctrl+C)
cd /d "%~dp0..\project"
if not exist node_modules call npx --yes pnpm@12.3.4 install --frozen-lockfile || exit /b 1
rem Download again when the app fonts have changed since the last run.
findstr /c:"family=Jua" "%~dp0font-responses.json" >nul 2>nul || node "%~dp0fetch-fonts.cjs" || exit /b 1
set "NEXT_FONT_GOOGLE_MOCKED_RESPONSES=%~dp0font-responses.json"
node node_modules\next\dist\bin\next dev --webpack -H localhost -p 3000
