@echo off
set "PATH=C:\Program Files\Git\cmd;%PATH%"
cd /d "%~dp0"
echo ============================================
echo   [작업 끝난 후] GitHub & 라이브 사이트 저장하기
echo ============================================
git add .
git status --short
echo.
set /p MSG="변경 메모 입력 (그냥 엔터 치면 자동 저장): "
if "%MSG%"=="" set "MSG=sync: %DATE% %TIME%"
git commit -m "%MSG%"
git push
git push https://github.com/chocodolyee/fitness-hub.git main
echo.
echo GitHub 업로드 및 Vercel 라이브 반영 완료!
pause
