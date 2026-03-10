# Academic Mentor AI - System Architecture Diagram
*For Presentation - December 12, 2025*

---

## 🏗️ High-Level System Architecture

```mermaid
graph TB
    subgraph Frontend["🎨 Frontend Layer (React.js)"]
        UI[User Interface]
        Components[18 Feature Components]
        Router[React Router]
    end

    subgraph Backend["⚙️ Backend Layer (Flask/Python)"]
        API[REST API Endpoints]
        ML[Machine Learning Models]
        Auth[Authentication System]
    end

    subgraph Data["💾 Data Layer"]
        Users[(User Data JSON)]
        Resources[(Resources JSON)]
        Models[(ML Models)]
    end

    UI --> Router
    Router --> Components
    Components -->|HTTP Requests| API
    API --> Auth
    API --> ML
    API --> Users
    API --> Resources
    ML --> Models
```

---

## 🎯 Complete Feature Architecture

```mermaid
graph LR
    subgraph Learning["🎓 Learning Features"]
        LP[Learning Path Generator]
        SA[Skill Assessment]
        LS[Learning Style Detection]
        SP[Study Planner]
        CB[AI Chatbot]
    end

    subgraph Academic["📚 Academic Work"]
        AS[Assignment Management]
        MT[Mock Tests & Quizzes]
        EE[Essay Evaluator]
        GL[Goals & Milestones]
    end

    subgraph Progress["📈 Progress Tracking"]
        ACH[Achievements System]
        ATT[Attendance Tracking]
        COL[Peer Collaboration]
        NOT[Notifications]
    end

    subgraph Core["🎯 Core Systems"]
        DB[Dashboard]
        AL[Adaptive Learning]
        PR[Personalized Recommendations]
        TD[Teacher Dashboard]
    end

    Learning --> Core
    Academic --> Core
    Progress --> Core
```

---

## 🔄 Data Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant ML
    participant Database

    User->>Frontend: Login
    Frontend->>API: POST /api/auth/login
    API->>Database: Verify Credentials
    Database-->>API: User Data
    API-->>Frontend: JWT Token + User Info
    Frontend-->>User: Redirect to Dashboard

    User->>Frontend: Take Assessment
    Frontend->>API: POST /api/assessment
    API->>ML: Process Skills
    ML->>ML: Predict Career Path
    ML-->>API: Recommendations
    API-->>Frontend: Career Guidance
    Frontend-->>User: Display Results

    User->>Frontend: Request Learning Path
    Frontend->>API: GET /api/learning-path
    API->>ML: Generate Adaptive Plan
    ML-->>API: Personalized Path
    API-->>Frontend: Learning Modules
    Frontend-->>User: Show Path
```

---

## 📊 Technology Stack Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERFACE LAYER                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   React.js   │  │  React Router│  │     CSS3     │      │
│  │   (Frontend) │  │   (Routing)  │  │   (Styling)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    API & BUSINESS LOGIC                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Flask     │  │   REST API   │  │  JWT Auth    │      │
│  │   (Backend)  │  │  (Endpoints) │  │ (Security)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                  MACHINE LEARNING LAYER                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Scikit-Learn│  │    TF-IDF    │  │   NLP Models │      │
│  │   (Models)   │  │ (Vectorizer) │  │   (Analysis) │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                      DATA STORAGE LAYER                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  users.json  │  │resources.json│  │ .joblib Models│     │
│  │ (User Data)  │  │(Content Data)│  │ (ML Artifacts)│     │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 UI Component Hierarchy

```
┌────────────────────────────────────────────┐
│           App.jsx (Root)                   │
│  ┌──────────────────────────────────────┐ │
│  │        Navbar.jsx                    │ │
│  │  ┌─────────────────────────────────┐ │ │
│  │  │  Dropdown Menus:                │ │ │
│  │  │  • Learning (5 items)           │ │ │
│  │  │  • Academic (4 items)           │ │ │
│  │  │  • Progress (4 items)           │ │ │
│  │  └─────────────────────────────────┘ │ │
│  └──────────────────────────────────────┘ │
│                                            │
│  ┌──────────────────────────────────────┐ │
│  │        Protected Routes              │ │
│  │  ┌─────────────────────────────────┐ │ │
│  │  │  Dashboard.jsx                  │ │ │
│  │  │  LearningPath.jsx               │ │ │
│  │  │  SkillAssessment.jsx            │ │ │
│  │  │  CareerAdvisor.jsx              │ │ │
│  │  │  Chatbot.jsx                    │ │ │
│  │  │  StudyPlanner.jsx               │ │ │
│  │  │  Achievements.jsx               │ │ │
│  │  │  Assignments.jsx                │ │ │
│  │  │  MockTests.jsx                  │ │ │
│  │  │  Goals.jsx                      │ │ │
│  │  │  TeacherDashboard.jsx           │ │ │
│  │  │  AdaptiveLearningDashboard.jsx  │ │ │
│  │  │  LearningStyle.jsx              │ │ │
│  │  │  Notifications.jsx              │ │ │
│  │  │  Attendance.jsx                 │ │ │
│  │  │  PeerCollaboration.jsx          │ │ │
│  │  │  EssayEvaluator.jsx             │ │ │
│  │  └─────────────────────────────────┘ │ │
│  └──────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Login Screen   │
└──────┬──────────┘
       │ Enter Credentials
       ▼
┌─────────────────────┐
│  POST /api/auth/    │
│       login         │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐     ✓ Valid
│  Verify Password    │ ───────────┐
└──────┬──────────────┘            │
       │ ✗ Invalid                 │
       ▼                            ▼
┌─────────────────┐      ┌──────────────────┐
│  Error Message  │      │  Generate JWT    │
└─────────────────┘      │     Token        │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │  Store in        │
                         │  localStorage    │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │   Redirect to    │
                         │    Dashboard     │
                         └──────────────────┘
```

---

## 🎓 Learning Path Generation Flow

```
Student Takes Skill Assessment
              ↓
      [Collect Responses]
              ↓
    ┌─────────────────────┐
    │  Backend Processes  │
    │  ─────────────────  │
    │  1. Vectorize Text  │
    │  2. ML Prediction   │
    │  3. Career Match    │
    └─────────┬───────────┘
              ↓
    ┌─────────────────────┐
    │  Generate Path      │
    │  ─────────────────  │
    │  • Beginner Modules │
    │  • Intermediate     │
    │  • Advanced         │
    │  • Specialization   │
    └─────────┬───────────┘
              ↓
    ┌─────────────────────┐
    │  Personalized       │
    │  Recommendations    │
    │  ─────────────────  │
    │  • Courses          │
    │  • Resources        │
    │  • Timeline         │
    │  • Milestones       │
    └─────────┬───────────┘
              ↓
      Display to Student
```

---

## 📈 All 18 Features Breakdown

### Category 1: Core Learning (5 Features)
```
1. Learning Path Generator ────► ML-powered personalized paths
2. Skill Assessment ───────────► Career prediction from skills
3. Learning Style Detection ───► VARK assessment (V.A.R.K.)
4. Study Planner ──────────────► Calendar-based scheduling
5. AI Chatbot ─────────────────► Interactive Q&A assistant
```

### Category 2: Academic Management (4 Features)
```
6. Assignment Management ──────► Create, submit, grade
7. Mock Tests & Quizzes ───────► Practice exams, instant feedback
8. Essay Evaluator ────────────► NLP-based essay grading
9. Goals & Milestones ─────────► Track academic objectives
```

### Category 3: Progress & Collaboration (4 Features)
```
10. Achievements System ────────► Gamification, badges, levels
11. Attendance Tracking ────────► Monitor engagement metrics
12. Peer Collaboration ─────────► Study groups, forums
13. Notifications ──────────────► Real-time alerts system
```

### Category 4: Intelligence Features (3 Features)
```
14. Adaptive Learning ──────────► Dynamic difficulty adjustment
15. Personalized Recommendations► Content suggestions
16. Progress Dashboard ─────────► Visual analytics
```

### Category 5: Management (2 Features)
```
17. Teacher Dashboard ──────────► Class management, analytics
18. Career Guidance ────────────► Industry insights, paths
```

---

## 🚀 Deployment Architecture

```
┌──────────────────────────────────────────────────┐
│              Production Environment              │
├──────────────────────────────────────────────────┤
│                                                  │
│  ┌────────────────┐       ┌────────────────┐   │
│  │  Frontend      │       │  Backend       │   │
│  │  (Port 3000)   │◄─────►│  (Port 5000)   │   │
│  │  React Build   │       │  Flask API     │   │
│  └────────────────┘       └────────┬───────┘   │
│                                    │           │
│                          ┌─────────▼────────┐  │
│                          │  Static Files    │  │
│                          │  • users.json    │  │
│                          │  • resources.json│  │
│                          │  • ML models     │  │
│                          └──────────────────┘  │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 📊 Key Metrics & Statistics

```
┌─────────────────────────────────────────────┐
│         Project Statistics                  │
├─────────────────────────────────────────────┤
│  Total Features:           18               │
│  Frontend Components:      20+              │
│  API Endpoints:            50+              │
│  CSS Files:                18               │
│  Lines of Code (Est.):     15,000+          │
│  Technologies Used:        10+              │
│  Development Time:         Multiple sprints │
│  Completion Status:        100%             │
└─────────────────────────────────────────────┘
```

---

## 🎯 Core Value Propositions

```
┌─────────────────────────────────────────────────┐
│  1. PERSONALIZATION                             │
│     └─► ML-driven career matching               │
│     └─► Adaptive learning paths                 │
│     └─► Individual learning styles              │
├─────────────────────────────────────────────────┤
│  2. ENGAGEMENT                                  │
│     └─► Gamification with achievements          │
│     └─► Interactive AI chatbot                  │
│     └─► Peer collaboration features             │
├─────────────────────────────────────────────────┤
│  3. COMPREHENSIVE                               │
│     └─► 18 integrated features                  │
│     └─► End-to-end learning solution            │
│     └─► Student + Teacher tools                 │
├─────────────────────────────────────────────────┤
│  4. INTELLIGENT                                 │
│     └─► Machine learning models                 │
│     └─► NLP essay evaluation                    │
│     └─► Predictive analytics                    │
└─────────────────────────────────────────────────┘
```

---

## 🔧 Quick Setup Instructions

```bash
# Backend Setup
cd backend
pip install -r requirements.txt
python app.py  # Runs on http://localhost:5000

# Frontend Setup  
cd frontend
npm install
npm start  # Runs on http://localhost:3000
```

---

## 📱 Navigation Structure

```
Academic Mentor AI
│
├── 📊 Dashboard (Home)
│
├── 🎓 Learning ▼
│   ├── 🧠 Learning Path
│   ├── 📝 Skill Assessment
│   ├── 🎨 Learning Style
│   ├── 📅 Study Planner
│   └── 💬 AI Chatbot
│
├── 📚 Academic ▼
│   ├── 📝 Assignments
│   ├── ✍️ Mock Tests
│   ├── 📄 Essay Evaluator
│   └── 🎯 Goals
│
├── 📈 Progress ▼
│   ├── 🏆 Achievements
│   ├── 📊 Attendance
│   ├── 👥 Collaboration
│   └── 🔔 Notifications
│
└── 👨‍🏫 Teacher Dashboard
```

---

## 🎨 Design System

```
┌──────────────────────────────────────────┐
│         Color Palette                    │
├──────────────────────────────────────────┤
│  Primary:    #06B6D4 (Cyan/Teal)        │
│  Success:    #10B981 (Green)            │
│  Warning:    #F59E0B (Orange)           │
│  Accent:     #8B5CF6 (Purple)           │
│  Text:       #1F2937 (Dark Gray)        │
│  Background: #FAFBFC (Light Gray)       │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│         Typography                       │
├──────────────────────────────────────────┤
│  Headings:   700 weight, 28-32px        │
│  Body:       400 weight, 14-16px        │
│  Buttons:    600 weight, 14-16px        │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│         Components                       │
├──────────────────────────────────────────┤
│  Cards:      16-20px border radius      │
│  Buttons:    10-12px border radius      │
│  Shadows:    Subtle elevation           │
│  Spacing:    16px, 24px, 32px grid      │
└──────────────────────────────────────────┘
```

---

## 💡 Future Enhancements

```
Phase 2 Roadmap:
├── Real-time video tutoring
├── Mobile app (React Native)
├── Advanced analytics dashboard
├── Multi-language support
├── Integration with LMS platforms
└── Cloud database migration
```

---

*Generated for Academic Mentor AI Presentation*  
*Date: December 12, 2025*  
*Status: Production Ready ✅*
