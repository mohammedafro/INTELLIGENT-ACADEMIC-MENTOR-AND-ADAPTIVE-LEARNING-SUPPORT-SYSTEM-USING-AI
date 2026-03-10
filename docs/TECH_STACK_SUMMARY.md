# CareerX AI - Quick Tech Stack Reference

## 🎯 One-Page Summary

### **What is CareerX AI?**
An AI-powered career guidance platform that recommends suitable careers based on user skills, interests, and academic performance using machine learning.

---

## 💻 Technology Stack at a Glance

### **Frontend** (Port 3000)
```
React 18.2.0
├─ React Router 6.x (Navigation)
├─ CSS3 (Styling with Gradients)
├─ Fetch API (Backend communication)
├─ localStorage (Client-side storage)
└─ React Hooks (State management)
```

### **Backend** (Port 5000)
```
Python + Flask
├─ Flask (Web framework)
├─ Flask-CORS (Cross-origin support)
├─ Werkzeug (Security & WSGI)
├─ JSON (Data storage)
└─ Joblib (Model serialization)
```

### **Machine Learning**
```
Scikit-learn
├─ RandomForestClassifier (Core algorithm)
├─ CountVectorizer (Text to features)
├─ LabelEncoder (Category encoding)
├─ Pandas (Data processing)
└─ NumPy (Numerical computing)
```

### **Data Storage**
```
JSON Files (No external DB)
├─ users.json (User credentials)
├─ resources.json (Career resources)
├─ model.pkl (ML model)
├─ vectorizer.joblib (Text transformer)
└─ label_encoder.joblib (Category encoder)
```

---

## 📊 How Data Flows

```
User fills form
    ↓
Frontend sends JSON to /api/predict_profile
    ↓
Backend extracts: skills + interests + CGPA
    ↓
Vectorizer converts text to 200 numeric features
    ↓
RandomForest predicts probabilities (100 trees)
    ↓
Top 5 careers with scores returned
    ↓
Frontend displays with resources
```

---

## 🔑 Key Files & What They Do

| File | Type | Purpose |
|------|------|---------|
| `frontend/src/App.jsx` | React | Main app, routing setup |
| `frontend/src/components/Login.jsx` | React | Auth page (signup/login) |
| `frontend/src/components/Dashboard.jsx` | React | Main dashboard page |
| `frontend/src/components/CareerAdvisor.jsx` | React | Career prediction form |
| `backend/app.py` | Python | Flask API server, endpoints |
| `backend/models/train.py` | Python | ML model training script |
| `backend/data/users.json` | JSON | Stores user accounts |
| `backend/models/model.pkl` | Binary | Trained ML model |

---

## 🚀 Core API Endpoints

| Method | Endpoint | Input | Output |
|--------|----------|-------|--------|
| POST | `/api/signup` | {name, email, password} | {message, user} |
| POST | `/api/login` | {email, password} | {message, user} |
| POST | `/api/predict_profile` | {skills, interests, cgpa} | {predictions: [{career, score, resources}]} |
| GET | `/api/ping` | - | {status: 'ok'} |

---

## 📱 Frontend Pages & Routes

| Route | Component | Purpose |
|-------|-----------|---------|
| `/login` | Login.jsx | Authentication |
| `/dashboard` | Dashboard.jsx | Home page |
| `/assessment` | SkillAssessment.jsx | Skill testing |
| `/profile` | MyProfile.jsx | User profile |
| `/contact` | Contact.jsx | Contact form |

---

## 🔄 User Journey

```
1. User opens http://localhost:3000
   ↓
2. Redirects to /login (if not authenticated)
   ↓
3. User creates account or logs in
   ↓
4. Credentials sent to /api/signup or /api/login
   ↓
5. Backend validates, stores in users.json
   ↓
6. Frontend saves user to localStorage
   ↓
7. Redirected to /dashboard
   ↓
8. User fills skill assessment form
   ↓
9. Form POSTed to /api/predict_profile
   ↓
10. ML model predicts careers
   ↓
11. Results displayed with resources
```

---

## 🧠 ML Model Explained

### **Algorithm**: Random Forest Classifier
- **Use**: Multi-class career prediction
- **Trees**: 100 decision trees
- **Accuracy**: ~48% on training data

### **Input Features**
- **Text**: Skills + Interests (vectorized to 200 features)
- **Numeric**: CGPA (academic performance)

### **Output**
- **Format**: Probability scores for each career
- **Top Results**: Top 5 careers with confidence %

### **Training**
```python
# Simplified training process
1. Load dataset (data_set.csv)
2. Extract skills_text and cgpa
3. Vectorize skills_text (CountVectorizer)
4. Append cgpa as numeric feature
5. Train RandomForestClassifier(n_estimators=100)
6. Save model artifacts (model.pkl, vectorizer.joblib, label_encoder.joblib)
```

---

## 💡 How to Explain to Different Audiences

### **To a CEO/Business Person**
> "CareerX AI uses artificial intelligence to recommend careers to users. Users answer questions about their skills and interests, our system analyzes the data, and suggests suitable career paths with relevant learning resources. It's like having a smart career counselor available 24/7."

### **To a Designer**
> "The frontend is built with React and styled with CSS featuring a modern gradient design (purple/blue theme). It's fully responsive, works on mobile/tablet/desktop, with smooth animations and glassmorphic card design."

### **To an Engineer**
> "React 18 frontend with React Router for navigation, communicates with Flask backend via REST API (JSON). Backend uses Scikit-learn RandomForest ML model for predictions. Data stored in JSON files. Deployment-ready with Docker support."

### **To a Data Scientist**
> "RandomForest classifier with 100 trees, trained on skills/CGPA data. Text vectorized using CountVectorizer (200 features). Multi-class career prediction with probability outputs. Current accuracy ~48%; can be improved through feature engineering and dataset balancing."

---

## 📈 Scalability Path

```
Current (Development)
│
├─ Single machine
├─ JSON file storage
├─ Dev servers
└─ No caching

    ↓ Scales to ↓

Production (Enterprise)
│
├─ Multiple servers (load balanced)
├─ PostgreSQL database
├─ Docker containers
├─ Redis cache
├─ CDN for assets
├─ Monitoring & logging
└─ Auto-scaling
```

---

## 🔐 Security Features

✅ Password hashing (Werkzeug)  
✅ CORS enabled  
✅ Input validation  
✅ HTTPS ready  
🔄 JWT authentication (planned)  
🔄 Rate limiting (planned)  
🔄 Database encryption (planned)  

---

## 📦 How to Run

### **Start Frontend**
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

### **Start Backend**
```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python backend/app.py
# Runs on http://localhost:5000
```

### **Train ML Model**
```bash
python backend/models/train.py
```

---

## 🎓 Learning Resources Used

- **React**: Official React docs, React Router tutorials
- **Flask**: Flask official documentation
- **Scikit-learn**: ML model training, algorithms
- **CSS3**: Modern web design, animations
- **REST API**: RESTful API design principles

---

## 📋 Version History

| Version | Date | Highlights |
|---------|------|-----------|
| 1.0.0 | Nov 2025 | Initial release |
| Roadmap | Q1 2026 | Advanced features |
| Roadmap | Q2 2026 | Mobile app |

---

## 🚀 Live Links

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Network Access**: http://192.168.1.4:3000

---

## 💬 Login Credentials (Demo)

```
Email: demo@example.com
Password: demo123
```

Or create your own account via the Sign Up form.

---

## 📞 Support

For detailed documentation, see: `TECHNICAL_DOCUMENTATION.md`
