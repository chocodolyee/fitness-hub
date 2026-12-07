@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   피트니스허브 로컬 서버 실행 (http://localhost:8788/)
echo   이 창을 닫으면 서버가 종료됩니다.
echo ============================================
start "" "http://localhost:8788/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8788
pause
