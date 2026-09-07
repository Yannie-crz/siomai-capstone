@echo off
title BCD Siomai - Domain 2: Core Business Logic and Mathematical Algorithms
cd /d "%~dp0"
echo ===============================================================================
echo   DOMAIN 2: CORE BUSINESS LOGIC AND MATHEMATICAL ALGORITHMS (Table 30)
echo   Tests: TC-W-Log001 to TC-W-Log008
echo ===============================================================================
echo.
node run_whitebox_tests.cjs 2
echo.
echo ===============================================================================
echo   Execution finished. Press any key to close this window.
echo ===============================================================================
pause >nul
