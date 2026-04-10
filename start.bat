@echo off
echo.
echo  ╔══════════════════════════════════════════╗
echo  ║       AgriForge AI — Startup Script      ║
echo  ║  Autonomous Farm Orchestrator · India    ║
echo  ╚══════════════════════════════════════════╝
echo.

REM ── Start Backend ─────────────────────────────
echo [1/2] Starting FastAPI backend on http://localhost:8000 ...
start "AgriForge Backend" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 3 /nobreak > nul

REM ── Start Frontend ────────────────────────────
echo [2/2] Starting Vite frontend on http://localhost:5173 ...
start "AgriForge Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo  ✅ Both servers are starting up!
echo  🌐 Open your browser: http://localhost:5173
echo  📡 API docs at:       http://localhost:8000/docs
echo.
pause
