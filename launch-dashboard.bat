@echo off
echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║                                                                ║
echo ║              TrialChain AI - Dashboard Launcher                ║
echo ║                                                                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
echo Starting API Server on http://localhost:3001...
echo.
start cmd /k "npm run api"
timeout /t 5 /nobreak >nul
echo.
echo Starting Dashboard on http://localhost:5173...
echo.
start cmd /k "cd dashboard && npm run dev"
echo.
echo ✓ API Server: http://localhost:3001
echo ✓ Dashboard:  http://localhost:5173
echo.
echo Press any key to exit...
pause >nul
