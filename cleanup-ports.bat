@echo off
echo ========================================
echo Cleaning Up YogaCure Ports
echo ========================================
echo.
echo Checking for processes on ports 5001, 5173, 5174, 5175...
echo.

REM Find and kill processes on each port
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5001') do (
    if not "%%a"=="0" (
        echo Killing process %%a on port 5001...
        taskkill /PID %%a /F >nul 2>&1
    )
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173') do (
    if not "%%a"=="0" (
        echo Killing process %%a on port 5173...
        taskkill /PID %%a /F >nul 2>&1
    )
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5174') do (
    if not "%%a"=="0" (
        echo Killing process %%a on port 5174...
        taskkill /PID %%a /F >nul 2>&1
    )
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5175') do (
    if not "%%a"=="0" (
        echo Killing process %%a on port 5175...
        taskkill /PID %%a /F >nul 2>&1
    )
)

echo.
echo ========================================
echo Ports cleaned up!
echo ========================================
echo.
pause
