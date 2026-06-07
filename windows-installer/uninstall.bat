@echo off
setlocal enabledelayedexpansion
title CAEOS v2.0 - Uninstaller

echo.
echo  ============================================================
echo    CAEOS - Constitutional AI Engineering Governance OS
echo    Uninstaller
echo  ============================================================
echo.

:: Check admin rights
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo  [!] Requesting administrator privileges...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

set /p CONFIRM="Are you sure you want to uninstall CAEOS? (Y/N): "
if /i "!CONFIRM!" neq "Y" (
    echo  Uninstall cancelled.
    pause >nul
    exit /b
)

echo.
set "INSTALL_DIR=%ProgramFiles%\CAEOS"

echo  [1/4] Closing CAEOS if running...
taskkill /f /im "CAEOS.exe" >nul 2>&1
timeout /t 2 >nul
echo        Done.

echo  [2/4] Removing installation directory...
if exist "%INSTALL_DIR%" (
    rmdir /s /q "%INSTALL_DIR%"
    echo        Done.
) else (
    echo        Not found, skipping.
)

echo  [3/4] Removing shortcuts...
del /f /q "%USERPROFILE%\Desktop\CAEOS.lnk" >nul 2>&1
del /f /q "%ProgramData%\Microsoft\Windows\Start Menu\Programs\CAEOS.lnk" >nul 2>&1
echo        Done.

echo  [4/4] Removing registry entries...
reg delete "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /f >nul 2>&1
echo        Done.

echo.
echo  ============================================================
echo    CAEOS has been successfully uninstalled.
echo  ============================================================
echo.
echo  Press any key to close...
pause >nul
endlocal
