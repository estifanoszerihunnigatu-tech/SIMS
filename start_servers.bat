@echo off
echo ========================================
echo Starting SIMS Backend and Frontend
echo ========================================
echo.

echo Starting Backend Server (Laravel on port 8000)...
start "SIMS Backend" cmd /k "cd sims-backend && php artisan serve"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server (Next.js on port 3000)...
start "SIMS Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo Servers are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to close this window (servers will keep running)
pause >nul
