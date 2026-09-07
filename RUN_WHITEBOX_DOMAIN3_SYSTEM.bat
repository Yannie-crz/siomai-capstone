@echo off
title BCD Siomai - Domain 3: Database Transactions and Spatial Services
cd /d "%~dp0"
echo ===============================================================================
echo   DOMAIN 3: DATABASE TRANSACTIONS AND SPATIAL SERVICES (Table 31)
echo   Tests: TC-W-Sys001 to TC-W-Sys008
echo ===============================================================================
echo.
node run_whitebox_tests.cjs 3
echo.
echo ===============================================================================
echo   Execution finished. Press any key to close this window.
echo ===============================================================================
pause >nul
