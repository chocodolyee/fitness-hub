@echo off
chcp 65001 >nul
set "PATH=C:\Program Files\Git\cmd;%PATH%"
cd /d "%~dp0"
echo ============================================
echo   [작업 끝난 후] 변경 내용을 GitHub에 저장하기
echo ============================================
git add .
git status --short
echo.
set /p MSG="변경 메모 입력 (그냥 엔터 치면 자동 저장): "
if "%MSG%"=="" set "MSG=sync: %DATE% %TIME%"
git commit -m "%MSG%"
git push
echo.
echo GitHub 비공개 저장소 업로드 완료! 다른 PC에서 '2_작업전_최신받기'를 누르세요.
pause
