#!/bin/bash
# ============================================================================
# SkillFusion Environment Setup Script (Linux/macOS)
# Automates virtual environment creation and dependency installation
# ============================================================================

echo ""
echo "====== SkillFusion Backend Setup ======"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    echo "Please install Python 3.8+ using:"
    echo "  macOS: brew install python3"
    echo "  Ubuntu: sudo apt-get install python3-pip python3-venv"
    exit 1
fi

echo "[1/4] Creating virtual environment..."
if [ -d "venv" ]; then
    echo "Virtual environment already exists. Removing old one..."
    rm -rf venv
fi

python3 -m venv venv
if [ $? -ne 0 ]; then
    echo "Error: Failed to create virtual environment"
    exit 1
fi

echo "[2/4] Activating virtual environment..."
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "Error: Failed to activate virtual environment"
    exit 1
fi

echo "[3/4] Upgrading pip..."
python -m pip install --upgrade pip
if [ $? -ne 0 ]; then
    echo "Warning: pip upgrade had issues, continuing..."
fi

echo "[4/4] Installing dependencies from requirements.txt..."
pip install -r backend/requirements.txt
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    echo "Try running: pip install -r backend/requirements.txt"
    exit 1
fi

echo ""
echo "====== Setup Complete! ======"
echo ""
echo "Virtual environment is now active. You can:"
echo ""
echo "1. Train the ML model:"
echo "   python backend/models/train.py"
echo ""
echo "2. Start the backend server:"
echo "   python backend/app.py"
echo ""
echo "3. In a new terminal, go to frontend/ and run:"
echo "   npm install"
echo "   npm start"
echo ""
echo "To deactivate the virtual environment later, type:"
echo "   deactivate"
echo ""
