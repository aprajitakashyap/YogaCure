@echo off
echo ========================================
echo Starting YogaCure - All Portals
echo ========================================
echo.
echo Backend will run on: http://localhost:5000
echo User Portal will run on: http://localhost:5173
echo Admin Portal will run on: http://localhost:5174
echo Trainer Portal will run on: http://localhost:5175
echo.
echo ========================================
echo.

REM Start Backend
start "YogaCure Backend" cmd /k "cd backend && npm run dev"

REM Wait 3 seconds for backend to start
timeout /t 3 /nobreak >nul

REM Start User Portal (index.html)
start "User Portal - 5173" cmd /k "cd frontend && npx vite --port 5173 --strictPort"

REM Start Admin Portal (admin.html)
start "Admin Portal - 5174" cmd /k "cd frontend && npx vite --config vite.config.admin.ts --port 5174 --strictPort"

REM Start Trainer Portal (trainer.html)
start "Trainer Portal - 5175" cmd /k "cd frontend && npx vite --config vite.config.trainer.ts --port 5175 --strictPort"

echo.
echo ========================================
echo All portals started!
echo.
echo Open these URLs in your browser:
echo   User:    http://localhost:5173
echo   Admin:   http://localhost:5174
echo   Trainer: http://localhost:5175
echo.
echo Close the command windows to stop servers
echo ========================================
pause
