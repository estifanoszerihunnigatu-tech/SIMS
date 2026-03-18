@echo off
echo ========================================
echo Checking SIMS Server Status
echo ========================================
echo.

echo Checking Backend (Port 8000)...
netstat -ano | findstr :8000 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo [OK] Backend is RUNNING on port 8000
) else (
    echo [ERROR] Backend is NOT running on port 8000
    echo Run: cd sims-backend ^&^& php artisan serve
)

echo.
echo Checking Frontend (Port 3000)...
netstat -ano | findstr :3000 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo [OK] Frontend is RUNNING on port 3000
) else (
    echo [ERROR] Frontend is NOT running on port 3000
    echo Run: cd frontend ^&^& npm run dev
)

echo.
echo Testing Backend API...
php test_backend.php

echo.
echo ========================================
echo Server Status Check Complete
echo ========================================
echo.
echo If both servers are running but you still see errors:
echo 1. Close your browser completely
echo 2. Run RESTART_FRONTEND.bat
echo 3. Wait 15 seconds
echo 4. Open http://localhost:3000 again
echo.
pause
