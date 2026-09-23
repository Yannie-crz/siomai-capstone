@echo off
title BCD Siomai - Vitest Web UI Dashboard
cd /d "%~dp0Follow instructions from file"
echo ===============================================================================
echo   BCD SIOMAI - VITEST INTERACTIVE WEB UI DASHBOARD
echo   Starting visual dashboard at http://localhost:51204/__vitest__/ ...
echo ===============================================================================
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:51204/__vitest__/"
call npx vitest --ui --no-open
pause
