# 🚀 Implementation Guide
## Intelligent Academic Mentor & Adaptive Learning Support System

---

## 📋 Table of Contents
1. [Project Setup](#project-setup)
2. [Phase-wise Implementation](#phase-wise-implementation)
3. [Feature Implementation Details](#feature-implementation-details)
4. [Database Setup](#database-setup)
5. [ML Model Training](#ml-model-training)
6. [Testing Guidelines](#testing-guidelines)
7. [Deployment Instructions](#deployment-instructions)

---

## 1. Project Setup

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn
- PostgreSQL (for production) / SQLite (for development)
- Git

### Initial Setup

#### Backend Setup
```powershell
# Navigate to project root
cd "c:\Users\afroz\Downloads\SkillFUsion\mentor skillfusion\career-guidance-project"

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\Activate.ps1

# Install dependencies
pip install flask flask-cors scikit-learn joblib numpy pandas

# Create requirements.txt
pip freeze > backend\requirements.txt

# Run the new academic backend
python backend\app_academic.py
```

#### Frontend Setup
```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

---

## 2. Phase-wise Implementation

### Phase 1: MVP (Weeks 1-4)
**Goal**: Create functional prototype with core features

#### Week 1: Basic Infrastructure
- ✅ Set up project structure
- ✅ Configure Flask backend
- ✅ Set up React frontend
- ✅ Implement user authentication (register/login)
- ✅ Create basic dashboard layout

**Tasks**:
1. Use `app_academic.py` as your main backend file
2. Test authentication endpoints:
   ```powershell
   # Test registration
   curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@email.com\",\"password\":\"test123\",\"role\":\"student\"}"
   
   # Test login
   curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"test123\"}"
   ```

#### Week 2: Dashboard & Progress Tracking
- [ ] Implement progress tracking backend
- [ ] Create progress visualization in frontend
- [ ] Add activity logging
- [ ] Implement streak counter

**Implementation**:
```python
# Add to backend/app_academic.py (already included)
@app.route('/api/progress/<username>', methods=['POST'])
def update_progress(username):
    # Update user progress
    # Log activity
    # Update streak
    pass
```

```javascript
// In AcademicDashboard.jsx (already created)
// Use the existing component
import AcademicDashboard from './components/AcademicDashboard';
```

#### Week 3: Quiz System
- [ ] Create question bank structure
- [ ] Implement quiz API endpoints
- [ ] Build quiz UI component
- [ ] Add result calculation

**Question Bank Structure** (`backend/data/questions.json`):
```json
{
  "questions": [
    {
      "id": 1,
      "subject": "Python",
      "topic": "Basics",
      "difficulty": "easy",
      "question": "What is Python?",
      "type": "mcq",
      "options": ["Language", "Snake", "Framework", "Database"],
      "correct_answer": 0,
      "explanation": "Python is a programming language",
      "points": 5
    }
  ]
}
```

#### Week 4: Basic Recommendations
- [ ] Implement content recommendation algorithm
- [ ] Create resource database
- [ ] Build recommendation UI
- [ ] Test end-to-end flow

---

### Phase 2: AI/ML Features (Weeks 5-10)

#### Week 5-6: Personalized Learning Path
**Objective**: Implement ML model for learning path generation

1. **Data Collection**:
   - Collect historical student data
   - Create features: current_level, subject, goals, past_performance
   - Label data with optimal learning paths

2. **Model Training**:
```python
# backend/models/learning_path_model.py
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from joblib import dump

# Load data
data = pd.read_csv('dataset/learning_paths.csv')

# Features: student_level, subject_id, goal, cgpa, interests (encoded)
# Target: recommended_path_id

X = data[['level_encoded', 'subject_id', 'goal_encoded', 'cgpa', 'interest_score']]
y = data['recommended_path']

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate
accuracy = model.score(X_test, y_test)
print(f"Model Accuracy: {accuracy}")

# Save model
dump(model, 'backend/models/learning_path_model.pkl')
```

3. **Integration**:
   - Update `/api/learning-path/generate` endpoint to use trained model
   - Create frontend component to display learning path

#### Week 7-8: Adaptive Assessment System
**Objective**: Implement Item Response Theory (IRT) based adaptive testing

**Algorithm**:
```python
# backend/adaptive_assessment.py
class AdaptiveAssessment:
    def __init__(self):
        self.current_difficulty = 'medium'
        self.ability_estimate = 0  # Student's ability level
        
    def select_next_question(self, previous_correct):
        """
        Select next question based on IRT
        """
        if previous_correct:
            self.ability_estimate += 0.2
            # Increase difficulty
            if self.current_difficulty == 'easy':
                self.current_difficulty = 'medium'
            elif self.current_difficulty == 'medium':
                self.current_difficulty = 'hard'
        else:
            self.ability_estimate -= 0.2
            # Decrease difficulty
            if self.current_difficulty == 'hard':
                self.current_difficulty = 'medium'
            elif self.current_difficulty == 'medium':
                self.current_difficulty = 'easy'
        
        return self.get_question_by_difficulty(self.current_difficulty)
```

#### Week 9-10: Knowledge Gap Analysis
**Objective**: Use clustering and pattern recognition to identify weak areas

**Implementation**:
```python
# backend/knowledge_gap_analyzer.py
from sklearn.cluster import KMeans
import numpy as np

class KnowledgeGapAnalyzer:
    def analyze_performance(self, user_performance_data):
        """
        user_performance_data: {topic_id: [list of scores]}
        """
        gaps = []
        
        for topic, scores in user_performance_data.items():
            avg_score = np.mean(scores)
            consistency = np.std(scores)
            recent_trend = self._calculate_trend(scores)
            
            if avg_score < 60:
                gaps.append({
                    'topic': topic,
                    'confidence': avg_score,
                    'consistency': consistency,
                    'trend': recent_trend,
                    'severity': 'high' if avg_score < 40 else 'medium'
                })
        
        return sorted(gaps, key=lambda x: x['confidence'])
    
    def _calculate_trend(self, scores):
        if len(scores) < 2:
            return 'insufficient_data'
        recent = np.mean(scores[-3:])
        older = np.mean(scores[:-3]) if len(scores) > 3 else scores[0]
        return 'improving' if recent > older else 'declining'
```

---

### Phase 3: Advanced Features (Weeks 11-16)

#### Week 11-12: AI Chatbot Integration
**Options**:

**Option A: OpenAI GPT Integration** (Easiest, requires API key)
```python
# backend/chatbot_openai.py
import openai

openai.api_key = "your-api-key"

def get_chatbot_response(question, context="academic"):
    response = openai.ChatCompletion.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "system", "content": "You are an academic mentor helping students learn."},
            {"role": "user", "content": question}
        ],
        max_tokens=500
    )
    return response.choices[0].message.content
```

**Option B: Rasa Framework** (Open-source, more control)
```bash
# Install Rasa
pip install rasa

# Initialize Rasa project
rasa init --no-prompt

# Train model
rasa train

# Run Rasa server
rasa run --enable-api --cors "*"
```

**Option C: Fine-tuned BERT** (Research-level)
```python
# Use transformers library
from transformers import pipeline

qa_pipeline = pipeline("question-answering", model="bert-large-uncased-whole-word-masking-finetuned-squad")

def answer_question(question, context):
    result = qa_pipeline(question=question, context=context)
    return result['answer']
```

#### Week 13-14: Performance Prediction Model
**Machine Learning Model**:
```python
# backend/models/performance_predictor.py
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
import pandas as pd
import numpy as np

class PerformancePredictor:
    def __init__(self):
        self.model = LinearRegression()
        self.scaler = StandardScaler()
        
    def train(self, training_data):
        """
        training_data: DataFrame with columns
        - study_hours, attendance, quiz_avg, assignment_avg, previous_gpa
        - target: final_exam_score
        """
        X = training_data[['study_hours', 'attendance', 'quiz_avg', 'assignment_avg', 'previous_gpa']]
        y = training_data['final_exam_score']
        
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
        
    def predict(self, student_data):
        """
        Predict exam performance
        """
        features = np.array([[
            student_data['study_hours'],
            student_data['attendance'],
            student_data['quiz_avg'],
            student_data['assignment_avg'],
            student_data['previous_gpa']
        ]])
        
        features_scaled = self.scaler.transform(features)
        prediction = self.model.predict(features_scaled)[0]
        
        # Calculate confidence based on model's R² score
        confidence = self.model.score(features_scaled, [prediction])
        
        return {
            'predicted_score': round(prediction, 2),
            'confidence': round(confidence * 100, 2),
            'risk_level': 'low' if prediction >= 70 else 'medium' if prediction >= 50 else 'high'
        }
```

#### Week 15-16: NLP Features & Gamification
**Essay Evaluation** (using spaCy):
```python
# backend/nlp_evaluator.py
import spacy
from textblob import TextBlob

nlp = spacy.load("en_core_web_sm")

class EssayEvaluator:
    def evaluate(self, essay_text):
        doc = nlp(essay_text)
        
        # Grammar check (simplified)
        blob = TextBlob(essay_text)
        grammar_score = 100 - (len(blob.correct().diff(blob)) * 2)
        
        # Coherence (sentence count, avg sentence length)
        sentences = list(doc.sents)
        avg_sentence_length = np.mean([len(sent) for sent in sentences])
        
        # Vocabulary diversity
        unique_words = len(set([token.text.lower() for token in doc if token.is_alpha]))
        total_words = len([token for token in doc if token.is_alpha])
        vocab_score = (unique_words / total_words) * 100 if total_words > 0 else 0
        
        # Overall score
        overall_score = (grammar_score * 0.4) + (vocab_score * 0.3) + (min(avg_sentence_length/15, 1) * 30)
        
        return {
            'score': round(overall_score, 2),
            'grammar_score': round(grammar_score, 2),
            'vocabulary_score': round(vocab_score, 2),
            'suggestions': self._generate_suggestions(grammar_score, vocab_score)
        }
    
    def _generate_suggestions(self, grammar, vocab):
        suggestions = []
        if grammar < 70:
            suggestions.append("Review grammar rules and use tools like Grammarly")
        if vocab < 60:
            suggestions.append("Expand vocabulary by reading more diverse materials")
        return suggestions
```

**Gamification System**:
```python
# backend/gamification.py
class GamificationEngine:
    XP_VALUES = {
        'quiz_completed': 50,
        'lesson_finished': 30,
        'practice_problem': 10,
        'daily_login': 5,
        'streak_bonus': 25
    }
    
    LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5000]
    
    def award_xp(self, user_id, action):
        xp_earned = self.XP_VALUES.get(action, 0)
        # Update user's total XP
        # Check for level up
        # Check for badge unlocking
        return xp_earned
    
    def calculate_level(self, total_xp):
        for level, threshold in enumerate(self.LEVEL_THRESHOLDS):
            if total_xp < threshold:
                return level
        return len(self.LEVEL_THRESHOLDS)
    
    def check_badges(self, user_stats):
        badges = []
        if user_stats['streak'] >= 7:
            badges.append({'name': 'Streak Champion', 'icon': '🔥'})
        if user_stats['quizzes_completed'] >= 50:
            badges.append({'name': 'Quiz Master', 'icon': '🎯'})
        return badges
```

---

### Phase 4: Polish & Teacher Dashboard (Weeks 17-20)

#### Week 17-18: Teacher Dashboard
**Features to implement**:
1. Class analytics view
2. Student performance comparison
3. Assignment management
4. Intervention alerts

```python
# backend/teacher_routes.py
@app.route('/api/teacher/class/<class_id>/analytics', methods=['GET'])
def get_class_analytics(class_id):
    students = get_students_in_class(class_id)
    
    analytics = {
        'class_average': calculate_average(students),
        'topic_performance': analyze_topic_performance(students),
        'engagement_metrics': calculate_engagement(students),
        'at_risk_students': identify_at_risk_students(students)
    }
    
    return jsonify(analytics)
```

#### Week 19: System Optimization
- Database query optimization
- API response time improvement
- Frontend performance optimization (code splitting, lazy loading)
- Caching implementation (Redis)

#### Week 20: Testing & Documentation
- Unit tests for all backend functions
- Integration tests
- End-to-end testing (Selenium)
- API documentation (Swagger)
- User manual creation

---

## 3. Feature Implementation Details

### Adaptive Learning Algorithm
```python
# backend/adaptive_learning.py (already included in project)
# Review and enhance the existing implementation
```

### Recommendation Engine
```python
# backend/recommendation_engine.py
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

class ContentRecommender:
    def __init__(self, resources_data):
        self.resources = resources_data
        
    def recommend(self, user_profile, n_recommendations=5):
        """
        Collaborative + Content-based filtering
        """
        # Get user's interaction history
        user_interactions = user_profile['interactions']
        
        # Calculate similarity with other users
        similar_users = self._find_similar_users(user_profile)
        
        # Get resources liked by similar users
        candidate_resources = self._get_candidate_resources(similar_users)
        
        # Rank by relevance to user's current topic
        ranked_resources = self._rank_resources(candidate_resources, user_profile['current_topic'])
        
        return ranked_resources[:n_recommendations]
```

---

## 4. Database Setup

### PostgreSQL Schema (Production)
```sql
-- Users table
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student profiles
CREATE TABLE student_profiles (
    profile_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    current_semester INTEGER,
    major VARCHAR(100),
    learning_style VARCHAR(20),
    interests TEXT[],
    goals TEXT[],
    average_gpa DECIMAL(3,2)
);

-- Topics
CREATE TABLE topics (
    topic_id SERIAL PRIMARY KEY,
    subject_id INTEGER,
    topic_name VARCHAR(200),
    difficulty_level VARCHAR(20),
    prerequisite_topics INTEGER[]
);

-- Learning progress
CREATE TABLE learning_progress (
    progress_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    topic_id INTEGER REFERENCES topics(topic_id),
    completion_percentage INTEGER DEFAULT 0,
    mastery_level DECIMAL(3,2),
    last_accessed TIMESTAMP
);

-- Assessments
CREATE TABLE assessments (
    assessment_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    topic_id INTEGER REFERENCES topics(topic_id),
    score INTEGER,
    time_taken INTEGER,
    difficulty_attempted VARCHAR(20),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions
CREATE TABLE questions (
    question_id SERIAL PRIMARY KEY,
    topic_id INTEGER REFERENCES topics(topic_id),
    question_text TEXT,
    question_type VARCHAR(20),
    difficulty VARCHAR(20),
    correct_answer TEXT,
    explanation TEXT,
    options TEXT[]
);

-- Activity log
CREATE TABLE activity_log (
    log_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    activity_type VARCHAR(50),
    activity_data JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Migration from SQLite to PostgreSQL
```python
# backend/migrate_db.py
import sqlite3
import psycopg2
import json

def migrate_users():
    # Connect to SQLite
    sqlite_conn = sqlite3.connect('data/users.db')
    sqlite_cursor = sqlite_conn.cursor()
    
    # Connect to PostgreSQL
    pg_conn = psycopg2.connect(
        host="localhost",
        database="academic_mentor",
        user="your_user",
        password="your_password"
    )
    pg_cursor = pg_conn.cursor()
    
    # Migrate data
    sqlite_cursor.execute("SELECT * FROM users")
    users = sqlite_cursor.fetchall()
    
    for user in users:
        pg_cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (%s, %s, %s, %s)",
            user
        )
    
    pg_conn.commit()
```

---

## 5. ML Model Training

### Training Script
```powershell
# Train all models
python backend/models/train_all_models.py
```

### Individual Model Training
```python
# backend/models/train_all_models.py
from train import train_learning_path_model
from performance_predictor import train_performance_model
from knowledge_gap_analyzer import train_gap_analyzer

def train_all():
    print("Training Learning Path Model...")
    train_learning_path_model()
    
    print("Training Performance Predictor...")
    train_performance_model()
    
    print("Training Knowledge Gap Analyzer...")
    train_gap_analyzer()
    
    print("All models trained successfully!")

if __name__ == '__main__':
    train_all()
```

---

## 6. Testing Guidelines

### Backend Unit Tests
```python
# tests/test_backend.py
import unittest
from backend.app_academic import app

class TestAcademicAPI(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True
    
    def test_register(self):
        response = self.app.post('/api/auth/register',
            json={'username': 'test', 'email': 'test@test.com', 'password': 'test123', 'role': 'student'}
        )
        self.assertEqual(response.status_code, 200)
    
    def test_learning_path_generation(self):
        response = self.app.post('/api/learning-path/generate',
            json={'username': 'test', 'subject': 'Python', 'current_level': 'beginner'}
        )
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn('modules', data)

if __name__ == '__main__':
    unittest.main()
```

### Run Tests
```powershell
python -m pytest tests/ -v
```

---

## 7. Deployment Instructions

### Docker Deployment
```dockerfile
# Dockerfile (already exists in deployment/)
FROM python:3.9-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

EXPOSE 5000

CMD ["python", "app_academic.py"]
```

### Docker Compose
```yaml
# deployment/docker-compose.yml (update existing)
version: '3.8'

services:
  backend:
    build: ../backend
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/academic_mentor
    depends_on:
      - db
  
  frontend:
    build: ../frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
  
  db:
    image: postgres:13
    environment:
      POSTGRES_DB: academic_mentor
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Deploy to Cloud
```powershell
# Azure deployment example
az webapp create --name academic-mentor --resource-group myResourceGroup --plan myAppServicePlan --runtime "PYTHON|3.9"
az webapp deployment source config-zip --name academic-mentor --resource-group myResourceGroup --src deployment.zip
```

---

## 📊 Project Milestones

- [x] Week 1-4: MVP Development
- [ ] Week 5-10: AI/ML Integration
- [ ] Week 11-16: Advanced Features
- [ ] Week 17-20: Polish & Deployment

---

## 🎯 Success Criteria

1. ✅ Working authentication system
2. ✅ Functional student dashboard
3. [ ] Adaptive assessment with 80%+ accuracy
4. [ ] Learning path recommendation with 75%+ user satisfaction
5. [ ] Performance prediction with R² > 0.7
6. [ ] Chatbot with 85%+ response relevance
7. [ ] Complete teacher dashboard
8. [ ] Deployed and accessible system

---

## 📚 Additional Resources

- **Flask Documentation**: https://flask.palletsprojects.com/
- **React Documentation**: https://react.dev/
- **scikit-learn**: https://scikit-learn.org/
- **Rasa**: https://rasa.com/docs/
- **PostgreSQL**: https://www.postgresql.org/docs/

---

## ⚠️ Common Issues & Solutions

### Issue 1: Model not loading
```python
# Solution: Check file paths
import os
print(os.path.exists('backend/models/model.pkl'))
```

### Issue 2: CORS errors
```python
# Solution: Update CORS settings
from flask_cors import CORS
CORS(app, origins=['http://localhost:3000'])
```

### Issue 3: Database connection errors
```python
# Solution: Verify connection string
try:
    conn = psycopg2.connect(DATABASE_URL)
    print("Database connected!")
except Exception as e:
    print(f"Error: {e}")
```

---

**Last Updated**: December 12, 2025
**Version**: 1.0
**Maintainer**: Development Team
