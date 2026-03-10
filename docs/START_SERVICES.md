# Start Backend & Frontend

## Quick Start Guide

This script will help you start both the backend Flask server and the frontend React application.

### Prerequisites
- Backend venv created and dependencies installed
- Frontend dependencies installed (`npm install`)
- Python 3.8+
- Node.js v14+

### Running Both Services

#### Option 1: Using PowerShell (Windows)

Open **two PowerShell terminals** in the project root:

**Terminal 1 - Start Backend:**
```powershell
# Navigate to backend
cd backend

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Start Flask server
python app.py
```

You should see:
```
Running on http://127.0.0.1:5000
```

**Terminal 2 - Start Frontend:**
```powershell
# Navigate to frontend
cd frontend

# Install dependencies (if not done)
npm install

# Start development server
npm start
```

You should see:
```
Compiled successfully!
On Your Network: ...
```

#### Option 2: Using Batch Script (Windows)

Create `start_all.bat` in the project root:
```batch
@echo off
start "Backend Flask Server" cmd /k "cd backend && .\venv\Scripts\Activate.ps1 && python app.py"
timeout /t 3
start "Frontend React App" cmd /k "cd frontend && npm start"
echo Both services started! Open http://localhost:3000 in your browser
pause
```

Run it:
```powershell
.\start_all.bat
```

#### Option 3: Using PowerShell Script

Create `start_all.ps1` in the project root:
```powershell
# Start backend in background
Start-Process powershell -ArgumentList "cd backend; .\venv\Scripts\Activate.ps1; python app.py"

# Wait for backend to start
Start-Sleep -Seconds 3

# Start frontend
Start-Process powershell -ArgumentList "cd frontend; npm start"

Write-Host "Services started! Open http://localhost:3000 in your browser"
```

Run it:
```powershell
.\start_all.ps1
```

### Accessing the Application

1. **Frontend (React)**: http://localhost:3000
2. **Backend API**: http://localhost:5000
3. **API Docs**: http://localhost:5000/api/ping

### Demo Credentials

- **Email**: demo@example.com
- **Password**: demo123

### Service Status

- **Frontend Running**: React dev server will open automatically
- **Backend Running**: Check console for Flask messages
- **Connected**: Form submissions will work without errors

### Stopping Services

Press `Ctrl+C` in each terminal to stop the services:
- Press `Ctrl+C` in Backend terminal
- Press `Ctrl+C` in Frontend terminal

### Troubleshooting

**Backend won't start:**
- Ensure venv is activated
- Check if port 5000 is available: `netstat -ano | findstr :5000`
- Verify `python backend/app.py` works manually

**Frontend won't start:**
- Check Node.js is installed: `node --version`
- Ensure npm packages are installed: `npm install` in frontend folder
- Check if port 3000 is available: `netstat -ano | findstr :3000`

**Can't connect Backend to Frontend:**
- Verify backend is running on http://localhost:5000
- Check proxy in `frontend/package.json`: `"proxy": "http://localhost:5000"`
- Clear browser cache and refresh

---

**Both services are now ready for development! 🚀**
