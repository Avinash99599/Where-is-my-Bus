@echo off
echo Starting TSRTC Bus Tracking MVP...

echo =======================================
echo Starting Backend (Port 5000)
echo =======================================
start cmd /k "cd backend && npm start"

echo =======================================
echo Starting Frontend (Vite Dev Server)
echo =======================================
start cmd /k "cd frontend && npm run dev"

echo Both services are starting up! 
echo Map should open in your browser shortly via Vite.
pause
