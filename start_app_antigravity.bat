@echo off
SET ROOT=c:\Users\afroz\Downloads\Intelligent Academic Mentor\Intelligent Academic Mentor

echo Starting Backend...
start "SkillFusion_Backend" /B cmd /c "cd backend && venv\Scripts\activate.bat && python -u ..\run_backend.py > ..\backend_output.log 2>&1"

echo Starting Frontend...
start "SkillFusion_Frontend" /B cmd /c "cd frontend && npm start > ..\frontend_output.log 2>&1"

echo Services started in background. Logs available in backend_output.log and frontend_output.log
