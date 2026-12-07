@echo off
chcp 65001 >nul
set "PATH=C:\Program Files\Git\cmd;%PATH%"
cd /d "%~dp0"
echo ============================================
echo   [작업 시작 전] GitHub에서 최신 코드 가져오기
echo ============================================
git pull
echo.
echo 완료! 이제 작업을 시작하시면 됩니다.
pause
