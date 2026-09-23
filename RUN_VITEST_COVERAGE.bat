@echo off
title BCD Siomai - Vitest White-Box Automated Suite & Code Coverage
cd /d "%~dp0Follow instructions from file"
echo ===============================================================================
echo   BCD SIOMAI - VITEST WHITE-BOX AUTOMATED SUITE (ALL 24 TEST CASES)
echo   Tables 29, 30, 31 (Chapter 4 Academic Evaluation Standard)
echo   Generating Statement, Branch, Function, and Line Coverage...
echo ===============================================================================
echo.
call npm run test:coverage
echo.
echo ===============================================================================
echo   Coverage report generated in: Follow instructions from file/coverage/index.html
echo   Opening interactive HTML coverage report...
echo ===============================================================================
if exist "coverage\index.html" (
    start "" "coverage\index.html"
)
pause
