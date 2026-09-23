@echo off
title BCD Siomai - Run All Cypress Black-Box Tests
cd /d "%~dp0Follow instructions from file"
echo ===============================================================================
echo   BCD SIOMAI - RUNNING ALL CYPRESS BLACK-BOX TESTS (HEADLESS)
echo   Target System: https://bcdsiomai.tech
echo ===============================================================================
echo.
call npx cypress run
echo.
echo ===============================================================================
echo   Execution finished! Screenshots saved in: cypress/screenshots/
echo ===============================================================================
pause
