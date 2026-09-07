@echo off
title BCD Siomai - Domain 1: Security Guards and Cryptography
cd /d "%~dp0"
echo ===============================================================================
echo   DOMAIN 1: SECURITY GUARDS AND CRYPTOGRAPHY (Table 29)
echo   Test Script: test_domain1_security.cjs
echo   Tests: TC-W-Sec001 to TC-W-Sec008
echo ===============================================================================
echo.
node test_domain1_security.cjs
echo.
echo ===============================================================================
echo   Execution finished. Press any key to close this window.
echo ===============================================================================
pause >nul
