@echo off
REM ============================================================================
REM SkillFusion Environment Setup Script (Windows)
REM Automates virtual environment creation and dependency installation
REM ============================================================================

echo.
echo ====== SkillFusion Backend Setup ======
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.8+ from python.org
    pause
    exit /b 1
)

echo [1/4] Creating virtual environment...
if exist venv (
    echo Virtual environment already exists. Removing old one...
    rmdir /s /q venv
)

python -m venv venv
if errorlevel 1 (
    echo Error: Failed to create virtual environment
    pause
    exit /b 1
)

echo [2/4] Activating virtual environment...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo Error: Failed to activate virtual environment
    pause
    exit /b 1
)

echo [3/4] Upgrading pip...
python -m pip install --upgrade pip
if errorlevel 1 (
    echo Warning: pip upgrade had issues, continuing...
)

echo [4/4] Installing dependencies from requirements.txt...
pip install -r backend/requirements.txt
if errorlevel 1 (
    echo Error: Failed to install dependencies
    echo Try running: pip install -r backend/requirements.txt
    pause
    exit /b 1
)

echo.
echo ====== Setup Complete! ======
echo.
echo Virtual environment is now active. You can:
echo.
echo 1. Train the ML model:
echo    python backend/models/train.py
echo.
echo 2. Start the backend server:
echo    python backend/app.py
echo.
echo 3. In a new terminal, go to frontend/ and run:
echo    npm install
echo    npm start
echo.
echo To deactivate the virtual environment later, type:
echo    deactivate
echo.
pause
