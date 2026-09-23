@echo off
title BCD Siomai - Cypress Black-Box Testing (Interactive Browser Mode)
cd /d "%~dp0Follow instructions from file"
echo ===============================================================================
echo   BCD SIOMAI - CYPRESS BLACK-BOX AUTOMATED TESTING (INTERACTIVE UI)
echo   Target System: https://bcdsiomai.tech
echo ===============================================================================
echo.
echo Launching Cypress Test Runner App...
echo In Cypress:
echo   1. Select "E2E Testing"
echo   2. Choose your preferred browser (Chrome, Edge, or Electron)
echo   3. Click any test spec to watch the browser test the live website!
echo.
call npx cypress open
pause
