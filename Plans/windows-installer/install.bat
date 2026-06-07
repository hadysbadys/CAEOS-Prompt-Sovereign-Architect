@echo off
setlocal enabledelayedexpansion
title CAEOS v2.0 - Windows Installer

echo.
echo  ============================================================
echo    CAEOS - Constitutional AI Engineering Governance OS
echo    Version 2.0.0 - Windows Installer
echo  ============================================================
echo.

:: Check admin rights
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo  [!] Requesting administrator privileges...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

echo  [*] Running as Administrator...
echo.

:: Set installation directory
set "INSTALL_DIR=%ProgramFiles%\CAEOS"
set "SHORTCUT_DESKTOP=%USERPROFILE%\Desktop\CAEOS.lnk"
set "SHORTCUT_START=%ProgramData%\Microsoft\Windows\Start Menu\Programs\CAEOS.lnk"
set "APP_EXE=%INSTALL_DIR%\CAEOS.exe"

echo  [1/5] Creating installation directory...
if exist "%INSTALL_DIR%" (
    echo        Removing old installation...
    rmdir /s /q "%INSTALL_DIR%"
)
mkdir "%INSTALL_DIR%"
echo        Done: %INSTALL_DIR%
echo.

echo  [2/5] Copying application files...
:: Copy from current directory (assumes installer is in root of ZIP)
xcopy /e /i /h /y "." "%INSTALL_DIR%" >nul 2>&1
echo        Done.
echo.

echo  [3/5] Creating Desktop shortcut...
powershell -Command "$ws = New-Object -ComObject WScript.Shell; $sc = $ws.CreateShortcut('%SHORTCUT_DESKTOP%'); $sc.TargetPath = '%APP_EXE%'; $sc.WorkingDirectory = '%INSTALL_DIR%'; $sc.Description = 'CAEOS - Constitutional AI Engineering OS'; $sc.IconLocation = '%APP_EXE%,0'; $sc.Save()"
echo        Done: %SHORTCUT_DESKTOP%
echo.

echo  [4/5] Creating Start Menu entry...
powershell -Command "$ws = New-Object -ComObject WScript.Shell; $sc = $ws.CreateShortcut('%SHORTCUT_START%'); $sc.TargetPath = '%APP_EXE%'; $sc.WorkingDirectory = '%INSTALL_DIR%'; $sc.Description = 'CAEOS - Constitutional AI Engineering OS'; $sc.IconLocation = '%APP_EXE%,0'; $sc.Save()"
echo        Done.
echo.

echo  [5/5] Registering in Windows Programs list...
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "DisplayName" /t REG_SZ /d "CAEOS - Constitutional AI Engineering OS" /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "DisplayVersion" /t REG_SZ /d "2.0.0" /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "Publisher" /t REG_SZ /d "CAEOS Sovereign Team" /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "InstallLocation" /t REG_SZ /d "%INSTALL_DIR%" /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "UninstallString" /t REG_SZ /d "%INSTALL_DIR%\uninstall.bat" /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "NoModify" /t REG_DWORD /d "1" /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\CAEOS" /v "NoRepair" /t REG_DWORD /d "1" /f >nul
echo        Done.
echo.

echo  ============================================================
echo    Installation complete!
echo.
echo    CAEOS has been installed to:
echo    %INSTALL_DIR%
echo.
echo    Shortcuts created on Desktop and Start Menu.
echo    Launch CAEOS from the Desktop shortcut.
echo  ============================================================
echo.

set /p LAUNCH="Launch CAEOS now? (Y/N): "
if /i "!LAUNCH!"=="Y" (
    start "" "%APP_EXE%"
)

echo.
echo  Press any key to close...
pause >nul
endlocal
