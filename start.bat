@echo off
cd /d "%~dp0"

echo ========================================
echo  PC 3: AI Security Server Starting...
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed.
    echo Please install Node.js from https://nodejs.org and try again.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

if not exist "dist" (
    echo [INFO] Building production bundle...
    call npm run build
    if errorlevel 1 (
        echo [ERROR] Build failed.
        pause
        exit /b 1
    )
)

echo [INFO] Opening http://localhost:3003 in your browser...
echo [INFO] Press Ctrl+C or close this window to stop the server.
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3003"
node server.js

pause