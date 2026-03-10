# 🎓 Intelligent Academic Mentor & Adaptive Learning Support System
AI-Powered Personalized Learning Platform — Final Year Project

## Overview
This repository contains a comprehensive AI-powered academic mentoring system that provides personalized learning paths, adaptive assessments, intelligent doubt resolution, and performance analytics. Built with machine learning algorithms to enhance student learning outcomes and provide data-driven insights for educators.

## Structure
See folder layout in the project root.

## 🚀 Quick Start Guide

### Backend Setup
1. Navigate to backend directory:
   ```powershell
   cd backend
   ```

2. Create and activate virtual environment:
   
   **Windows PowerShell:**
   ```powershell
   python -m venv venv
   venv\Scripts\Activate.ps1
   ```
   
   **Windows CMD:**
   ```cmd
   python -m venv venv
   venv\Scripts\activate.bat
   ```

3. Install dependencies:
   ```powershell
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. Train the ML model:
   ```powershell
   # Train learning path recommendation model
   python models/train.py
   ```

5. Start the backend server:
   ```powershell
   python app.py
   ```
   Server will run at: `http://localhost:5000`

### Frontend Setup
1. Navigate to frontend directory:
   ```powershell
   cd frontend
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Start development server:
   ```powershell
   npm start
   ```
   Frontend will run at: `http://localhost:3000`

### Important Notes
- Ensure backend server is running before starting frontend
- Frontend makes API calls to `http://localhost:5000/api/...`
- For local development, proxy is configured in `frontend/package.json`

Example proxy configuration:

```json
"proxy": "http://localhost:5000"
```

Troubleshooting:
- If training fails due to missing Python packages, ensure you activated the venv and installed `backend/requirements.txt`.
- If backend endpoints return `model not loaded`, make sure you ran the training step and that `backend/models/model.pkl` exists.
