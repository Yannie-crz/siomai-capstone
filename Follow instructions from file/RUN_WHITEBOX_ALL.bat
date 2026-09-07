@echo off
title BCD Siomai - Automated White-Box Test Suite (All 24 Tests)
cd /d "%~dp0"
echo ===============================================================================
echo   BCD SIOMAI - AUTOMATED WHITE-BOX TEST SUITE (ALL 24 TEST CASES)
echo   Tables 29, 30, 31 (Chapter 4 Academic Evaluation Standard)
echo ===============================================================================
echo.
node run_whitebox_tests.cjs
echo.
echo ===============================================================================
echo   Execution finished. Press any key to close this window.
echo ===============================================================================
pause >nul
