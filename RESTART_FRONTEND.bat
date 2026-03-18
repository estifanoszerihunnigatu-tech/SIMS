@echo off
echo ========================================
echo Restarting Frontend Server
echo ========================================
echo.

echo Stopping any existing frontend processes on port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo Killing process %%a
    taskkill /F /PID %%a 2>nul
)

timeout /t 2 /nobreak >nul

echo.
echo Starting Frontend Server...
cd frontend
start "SIMS Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Frontend server is starting...
echo Please wait 10-15 seconds for it to be ready
echo Then refresh your browser at http://localhost:3000
echo ========================================
echo.
pause
