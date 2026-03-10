# 🎓 Academic Mentor System - Quick Access Guide

## 🌐 Access URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/ping

---

## 👤 Test Accounts

### Already Created:
1. **Username**: `testStudent`
   - **Password**: `test123`
   - **Role**: Student

2. **Username**: `student1`
   - **Password**: `test123`
   - **Role**: Student

### Create New Account:
- Go to http://localhost:3000
- Click "Sign up"
- Choose username, email, password
- Select role (Student/Teacher)

---

## 🎯 Available Features

### For Students:
1. **📊 Personalized Dashboard**
   - Overall progress tracking
   - Study streak counter
   - Total study hours
   - Recent activities

2. **🧠 AI Learning Path Generator**
   - Custom learning roadmaps
   - Module-based progression
   - Resource recommendations

3. **📝 Adaptive Assessment**
   - Questions adjust to your performance
   - Real-time difficulty changes
   - Detailed feedback & explanations

4. **🔍 Knowledge Gap Analysis**
   - Identifies weak topics
   - Shows strong areas
   - Performance heat maps
   - Targeted recommendations

5. **📈 Performance Prediction**
   - ML-based exam score prediction
   - Risk level assessment
   - Improvement recommendations

6. **💬 AI Chatbot**
   - 24/7 doubt resolution
   - Concept explanations
   - Study tips

7. **📚 Smart Content Recommendations**
   - Videos, articles, practice problems
   - Personalized to your level
   - Multiple sources

8. **🏆 Gamification**
   - XP points & levels
   - Badges & achievements
   - Leaderboard rankings
   - Progress rewards

9. **📅 AI Study Planner**
   - Optimized schedules
   - Exam preparation plans
   - Daily session planning

10. **👤 Profile Management**
    - Learning preferences
    - Goals & interests
    - Progress history

### For Teachers:
1. **📊 Class Analytics Dashboard**
   - Class average performance
   - Active students tracking
   - At-risk student alerts

2. **📈 Topic Performance Analysis**
   - Subject-wise class performance
   - Engagement metrics
   - Completion rates

---

## 🔧 Troubleshooting

### If Dashboard Shows "Loading..."
1. **Check Backend is Running**:
   ```powershell
   # Test if backend is alive
   Invoke-RestMethod -Uri "http://localhost:5000/api/ping"
   ```

2. **Check User Data**:
   - Open browser console (F12)
   - Go to Application → Local Storage
   - Verify "user" key exists with JSON data like:
     ```json
     {"username":"testStudent","email":"test@student.com","role":"student"}
     ```

3. **Clear Cache & Re-login**:
   - Clear browser localStorage
   - Logout and login again

### If Features Not Loading
1. **Check Browser Console** (F12) for errors
2. **Verify API Responses**:
   ```powershell
   # Test a specific endpoint
   Invoke-RestMethod -Uri "http://localhost:5000/api/progress/testStudent"
   ```

### If Backend Not Running
```powershell
# Start backend manually
cd "c:\Users\afroz\Downloads\SkillFUsion\mentor skillfusion\career-guidance-project\backend"
python app.py
```

### If Frontend Not Running
```powershell
# Start frontend manually
cd "c:\Users\afroz\Downloads\SkillFUsion\mentor skillfusion\career-guidance-project\frontend"
npm start
```

---

## 📝 Testing All Features

Run the comprehensive test:
```powershell
cd "c:\Users\afroz\Downloads\SkillFUsion\mentor skillfusion\career-guidance-project"
python test_academic_features.py
```

This tests all 14+ AI features and confirms everything is working!

---

## 🚀 Key API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Learning Features
- `POST /api/learning-path/generate` - Generate personalized learning path
- `POST /api/assessment/start` - Start adaptive assessment
- `POST /api/assessment/submit-answer` - Submit answer, get next question
- `GET /api/analysis/knowledge-gaps/{username}` - Analyze knowledge gaps
- `POST /api/predict/performance` - Predict exam performance
- `GET /api/recommendations/{username}` - Get content recommendations
- `GET /api/progress/{username}` - Get learning progress

### Interactive Features
- `POST /api/chatbot/ask` - Ask AI chatbot
- `GET /api/gamification/{username}/achievements` - Get badges & XP
- `POST /api/planner/generate` - Generate study schedule

### Teacher Features
- `GET /api/teacher/analytics` - Get class analytics

---

## 💡 Next Steps

1. **Open Browser**: http://localhost:3000
2. **Login** with test account or create new one
3. **Explore Features**:
   - Check your dashboard
   - Try adaptive assessment
   - Ask the AI chatbot
   - View performance predictions
   - Generate study plan

---

## 🎓 Final Year Project Features

This system includes:
- ✅ Machine Learning models
- ✅ Adaptive algorithms
- ✅ Real-time analytics
- ✅ AI-powered recommendations
- ✅ Gamification system
- ✅ Comprehensive dashboards
- ✅ 15+ intelligent features

Perfect for your final year project presentation! 🚀
