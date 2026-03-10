"""
Academic Mentor Backend API - Enhanced with AI Features
Intelligent Academic Mentor & Adaptive Learning Support System
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from joblib import load
import os
import json
from pathlib import Path
from werkzeug.security import generate_password_hash, check_password_hash
import numpy as np
from datetime import datetime, timedelta
import random
from chatbot_service import chatbot_bp

app = Flask(__name__)
CORS(app)

# Register Blueprints
app.register_blueprint(chatbot_bp)

BACKEND_DIR = Path(__file__).resolve().parent
MODEL_PATH = os.getenv('MODEL_PATH', str(BACKEND_DIR / 'models' / 'model.pkl'))
VECT_PATH = os.getenv('VECT_PATH', str(BACKEND_DIR / 'models' / 'vectorizer.joblib'))
LABEL_PATH = os.getenv('LABEL_PATH', str(BACKEND_DIR / 'models' / 'label_encoder.joblib'))

# Load ML models
model = None
vectorizer = None
label_encoder = None

try:
    model = load(MODEL_PATH)
    print(f"[OK] Learning Path Model loaded from {MODEL_PATH}")
except Exception as e:
    print(f"[ERROR] Failed to load model: {e}")
    model = None

try:
    vectorizer = load(VECT_PATH)
    print(f"[OK] Vectorizer loaded from {VECT_PATH}")
except Exception as e:
    print(f"[ERROR] Failed to load vectorizer: {e}")
    vectorizer = None

try:
    label_encoder = load(LABEL_PATH)
    print(f"[OK] Label encoder loaded from {LABEL_PATH}")
except Exception as e:
    print(f"[ERROR] Failed to load label encoder: {e}")
    label_encoder = None

# Load resources (study materials, questions, etc.)
RESOURCES_PATH = BACKEND_DIR / 'data' / 'resources.json'
_resources = {}
if RESOURCES_PATH.exists():
    try:
        with open(RESOURCES_PATH, 'r', encoding='utf-8') as f:
            _resources = json.load(f)
    except Exception:
        _resources = {}

# Simple user store (JSON file)
USERS_PATH = BACKEND_DIR / 'data' / 'users.json'

def _load_users():
    if not USERS_PATH.exists():
        return {}
    try:
        with open(USERS_PATH, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {}

def _save_users(users: dict):
    try:
        USERS_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(USERS_PATH, 'w', encoding='utf-8') as f:
            json.dump(users, f, indent=2)
        return True
    except Exception:
        return False

# ================== HEALTH CHECK ==================
@app.route('/api/ping')
def ping():
    return jsonify({'status': 'ok', 'message': 'Academic Mentor API is running'})

# ================== AUTHENTICATION ==================
@app.route('/api/auth/register', methods=['POST'])
def register():
    """Register new user (student/teacher)"""
    payload = request.json or {}
    username = payload.get('username')
    email = payload.get('email')
    password = payload.get('password')
    role = payload.get('role', 'student')  # student or teacher
    
    if not username or not password or not email:
        return jsonify({'error': 'Missing required fields'}), 400
    
    users = _load_users()
    if username in users:
        return jsonify({'error': 'Username already exists'}), 400
    
    users[username] = {
        'username': username,
        'email': email,
        'password_hash': generate_password_hash(password),
        'role': role,
        'created_at': datetime.now().isoformat(),
        'profile': {
            'learning_style': None,
            'current_semester': None,
            'major': None,
            'interests': [],
            'goals': []
        },
        'progress': {}
    }
    
    _save_users(users)
    return jsonify({'message': 'User registered successfully', 'username': username, 'role': role})

@app.route('/api/auth/login', methods=['POST'])
def login():
    """User login"""
    payload = request.json or {}
    username = payload.get('username')
    password = payload.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Missing credentials'}), 400
    
    users = _load_users()
    user = users.get(username)
    
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    return jsonify({
        'message': 'Login successful',
        'user': {
            'username': user['username'],
            'email': user['email'],
            'role': user['role']
        }
    })

# ================== STUDENT PROFILE ==================
@app.route('/api/profile/<username>', methods=['GET'])
def get_profile(username):
    """Get student profile"""
    users = _load_users()
    user = users.get(username)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({
        'username': user['username'],
        'email': user['email'],
        'role': user['role'],
        'profile': user.get('profile', {}),
        'progress': user.get('progress', {})
    })

@app.route('/api/profile/<username>', methods=['PUT'])
def update_profile(username):
    """Update student profile"""
    users = _load_users()
    user = users.get(username)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    payload = request.json or {}
    user['profile'].update(payload.get('profile', {}))
    
    _save_users(users)
    return jsonify({'message': 'Profile updated successfully'})

# ================== LEARNING PATH GENERATION ==================
@app.route('/api/learning-path/generate', methods=['POST'])
def generate_learning_path():
    """
    Generate personalized learning path using ML model
    Input: student profile, current knowledge, goals
    Output: Recommended learning path with topics and resources
    """
    payload = request.json or {}
    username = payload.get('username')
    subject = payload.get('subject', 'Computer Science')
    current_level = payload.get('current_level', 'beginner')
    goals = payload.get('goals', [])
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
    
    users = _load_users()
    user = users.get(username)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Generate personalized learning path (simplified for demo)
    learning_path = {
        'subject': subject,
        'level': current_level,
        'estimated_duration': '12 weeks',
        'modules': [
            {
                'id': 1,
                'title': 'Fundamentals',
                'topics': ['Introduction', 'Basic Concepts', 'Core Principles'],
                'duration': '3 weeks',
                'status': 'not_started',
                'difficulty': 'easy'
            },
            {
                'id': 2,
                'title': 'Intermediate Concepts',
                'topics': ['Advanced Topics', 'Practical Applications', 'Case Studies'],
                'duration': '4 weeks',
                'status': 'locked',
                'difficulty': 'medium'
            },
            {
                'id': 3,
                'title': 'Advanced Topics',
                'topics': ['Expert Level', 'Research Areas', 'Project Work'],
                'duration': '5 weeks',
                'status': 'locked',
                'difficulty': 'hard'
            }
        ],
        'recommended_resources': [
            {'type': 'video', 'title': 'Introduction Course', 'link': 'https://youtube.com/example'},
            {'type': 'article', 'title': 'Getting Started Guide', 'link': 'https://medium.com/example'},
            {'type': 'practice', 'title': 'Coding Challenges', 'link': 'https://leetcode.com'}
        ]
    }
    
    return jsonify(learning_path)

# ================== ADAPTIVE ASSESSMENT ==================
# Question bank (in production, this would be in a database)
QUESTION_BANK = [
    {
        'id': 1,
        'topic': 'Python Basics',
        'difficulty': 'easy',
        'question': 'What is the output of print(2 ** 3)?',
        'options': ['6', '8', '9', '5'],
        'correct_answer': 1,
        'explanation': '2 ** 3 means 2 raised to the power of 3, which equals 8'
    },
    {
        'id': 2,
        'topic': 'Python Basics',
        'difficulty': 'medium',
        'question': 'Which data structure is mutable in Python?',
        'options': ['Tuple', 'String', 'List', 'Integer'],
        'correct_answer': 2,
        'explanation': 'Lists are mutable, meaning their elements can be changed after creation'
    },
    {
        'id': 3,
        'topic': 'Python Basics',
        'difficulty': 'hard',
        'question': 'What is a decorator in Python?',
        'options': ['A design pattern', 'A function that modifies another function', 'A class method', 'A variable'],
        'correct_answer': 1,
        'explanation': 'Decorators are functions that modify the behavior of other functions'
    }
]

# Store active assessment sessions
active_assessments = {}

@app.route('/api/assessment/start', methods=['POST'])
def start_assessment():
    """Initialize adaptive assessment"""
    payload = request.json or {}
    username = payload.get('username')
    topic = payload.get('topic', 'Python Basics')
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
    
    # Initialize assessment session
    session_id = f"{username}_{datetime.now().timestamp()}"
    active_assessments[session_id] = {
        'username': username,
        'topic': topic,
        'current_difficulty': 'easy',
        'questions_asked': [],
        'correct_answers': 0,
        'total_questions': 0,
        'start_time': datetime.now().isoformat()
    }
    
    # Get first question (easy)
    first_question = next((q for q in QUESTION_BANK if q['difficulty'] == 'easy'), QUESTION_BANK[0])
    
    return jsonify({
        'session_id': session_id,
        'question': {
            'id': first_question['id'],
            'question': first_question['question'],
            'options': first_question['options'],
            'difficulty': first_question['difficulty']
        }
    })

@app.route('/api/assessment/submit-answer', methods=['POST'])
def submit_answer():
    """Submit answer and get next adaptive question"""
    payload = request.json or {}
    session_id = payload.get('session_id')
    question_id = payload.get('question_id')
    selected_answer = payload.get('selected_answer')
    
    if not session_id or session_id not in active_assessments:
        return jsonify({'error': 'Invalid session'}), 400
    
    session = active_assessments[session_id]
    
    # Find the question
    question = next((q for q in QUESTION_BANK if q['id'] == question_id), None)
    if not question:
        return jsonify({'error': 'Question not found'}), 404
    
    # Check answer
    is_correct = (selected_answer == question['correct_answer'])
    session['total_questions'] += 1
    if is_correct:
        session['correct_answers'] += 1
    
    session['questions_asked'].append(question_id)
    
    # Adaptive logic: adjust difficulty based on performance
    if is_correct and session['current_difficulty'] == 'easy':
        session['current_difficulty'] = 'medium'
    elif is_correct and session['current_difficulty'] == 'medium':
        session['current_difficulty'] = 'hard'
    elif not is_correct and session['current_difficulty'] == 'hard':
        session['current_difficulty'] = 'medium'
    elif not is_correct and session['current_difficulty'] == 'medium':
        session['current_difficulty'] = 'easy'
    
    # Get next question based on current difficulty
    next_questions = [q for q in QUESTION_BANK 
                     if q['difficulty'] == session['current_difficulty'] 
                     and q['id'] not in session['questions_asked']]
    
    if not next_questions or session['total_questions'] >= 5:
        # Assessment complete
        score = (session['correct_answers'] / session['total_questions']) * 100
        return jsonify({
            'assessment_complete': True,
            'results': {
                'score': score,
                'correct_answers': session['correct_answers'],
                'total_questions': session['total_questions'],
                'performance': 'Excellent' if score >= 80 else 'Good' if score >= 60 else 'Needs Improvement'
            },
            'feedback': {
                'is_correct': is_correct,
                'explanation': question['explanation']
            }
        })
    
    next_question = next_questions[0]
    
    return jsonify({
        'assessment_complete': False,
        'feedback': {
            'is_correct': is_correct,
            'explanation': question['explanation']
        },
        'next_question': {
            'id': next_question['id'],
            'question': next_question['question'],
            'options': next_question['options'],
            'difficulty': next_question['difficulty']
        }
    })

# ================== KNOWLEDGE GAP ANALYSIS ==================
@app.route('/api/analysis/knowledge-gaps/<username>', methods=['GET'])
def analyze_knowledge_gaps(username):
    """Identify weak topics and knowledge gaps"""
    users = _load_users()
    user = users.get(username)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Simulated knowledge gap analysis
    gaps = {
        'weak_topics': [
            {
                'topic': 'Data Structures',
                'confidence': 45,
                'attempts': 8,
                'success_rate': 50,
                'recommendation': 'Review linked lists and trees'
            },
            {
                'topic': 'Algorithms',
                'confidence': 60,
                'attempts': 12,
                'success_rate': 65,
                'recommendation': 'Practice dynamic programming problems'
            }
        ],
        'strong_topics': [
            {
                'topic': 'Python Syntax',
                'confidence': 90,
                'attempts': 15,
                'success_rate': 92
            }
        ],
        'overall_performance': {
            'average_score': 72,
            'topics_mastered': 8,
            'topics_in_progress': 5,
            'topics_not_started': 12
        }
    }
    
    return jsonify(gaps)

# ================== PERFORMANCE PREDICTION ==================
@app.route('/api/predict/performance', methods=['POST'])
def predict_performance():
    """Predict exam performance based on study patterns"""
    payload = request.json or {}
    username = payload.get('username')
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
    
    # Simulated ML prediction
    study_hours = payload.get('study_hours', 20)
    attendance = payload.get('attendance', 85)
    quiz_avg = payload.get('quiz_average', 75)
    
    # Simple weighted prediction (in production, use trained ML model)
    predicted_score = (study_hours * 0.3) + (attendance * 0.3) + (quiz_avg * 0.4)
    predicted_score = min(100, max(0, predicted_score))
    
    prediction = {
        'predicted_exam_score': round(predicted_score, 2),
        'confidence': 85,
        'risk_level': 'low' if predicted_score >= 70 else 'medium' if predicted_score >= 50 else 'high',
        'recommendations': [
            'Increase study hours to improve score' if study_hours < 25 else 'Maintain current study routine',
            'Focus on weak topics identified in knowledge gap analysis',
            'Take more practice quizzes'
        ],
        'insights': {
            'study_hours_impact': 'moderate',
            'attendance_impact': 'high' if attendance < 75 else 'good',
            'practice_impact': 'needs_improvement' if quiz_avg < 60 else 'good'
        }
    }
    
    return jsonify(prediction)

# ================== CONTENT RECOMMENDATION ==================
@app.route('/api/recommendations/<username>', methods=['GET'])
def get_recommendations(username):
    """Get personalized study material recommendations"""
    topic = request.args.get('topic', 'Python')
    difficulty = request.args.get('difficulty', 'beginner')
    
    recommendations = {
        'videos': [
            {'title': 'Python Tutorial for Beginners', 'source': 'YouTube', 'duration': '3h', 'rating': 4.8},
            {'title': 'Advanced Python Concepts', 'source': 'Coursera', 'duration': '5h', 'rating': 4.7}
        ],
        'articles': [
            {'title': 'Python Best Practices', 'source': 'Medium', 'read_time': '10 min'},
            {'title': 'Data Structures in Python', 'source': 'Real Python', 'read_time': '15 min'}
        ],
        'practice': [
            {'title': 'Python Challenges', 'source': 'LeetCode', 'problems': 50},
            {'title': 'Interactive Coding', 'source': 'HackerRank', 'problems': 100}
        ],
        'books': [
            {'title': 'Python Crash Course', 'author': 'Eric Matthes', 'pages': 544},
            {'title': 'Fluent Python', 'author': 'Luciano Ramalho', 'pages': 792}
        ]
    }
    
    return jsonify(recommendations)

# ================== PROGRESS TRACKING ==================
@app.route('/api/progress/<username>', methods=['GET'])
def get_progress(username):
    """Get student learning progress"""
    users = _load_users()
    user = users.get(username)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    progress = {
        'overall_completion': 45,
        'topics_completed': 12,
        'topics_in_progress': 5,
        'topics_total': 30,
        'study_streak': 7,
        'total_study_hours': 45,
        'achievements': [
            {'name': 'First Quiz Completed', 'earned_at': '2025-01-10'},
            {'name': '7 Day Streak', 'earned_at': '2025-01-15'},
            {'name': 'Topic Master', 'earned_at': '2025-01-20'}
        ],
        'recent_activity': [
            {'date': '2025-01-22', 'activity': 'Completed Python Basics Quiz', 'score': 85},
            {'date': '2025-01-21', 'activity': 'Watched Tutorial Video', 'duration': '45 min'},
            {'date': '2025-01-20', 'activity': 'Practiced Coding Problems', 'problems_solved': 10}
        ]
    }
    
    return jsonify(progress)

# ================== AI CHATBOT (Simplified) ==================
@app.route('/api/chatbot/ask', methods=['POST'])
def chatbot_ask():
    """AI chatbot for doubt resolution"""
    payload = request.json or {}
    question = payload.get('question', '')
    context = payload.get('context', 'general')
    
    # Simplified chatbot responses (in production, integrate with OpenAI/Rasa)
    responses = {
        'python': 'Python is a high-level, interpreted programming language known for its simplicity and readability.',
        'data structures': 'Data structures are ways of organizing and storing data efficiently. Common ones include arrays, linked lists, stacks, queues, trees, and graphs.',
        'algorithm': 'An algorithm is a step-by-step procedure for solving a problem or accomplishing a task.',
        'default': "I'm here to help! Can you provide more details about your question?"
    }
    
    # Simple keyword matching (replace with NLP model in production)
    response = responses.get('default')
    for key in responses:
        if key in question.lower():
            response = responses[key]
            break
    
    return jsonify({
        'response': response,
        'confidence': 0.85,
        'related_topics': ['Python Basics', 'Programming Fundamentals'],
        'suggested_resources': [
            {'type': 'video', 'title': 'Quick Tutorial', 'link': '#'},
            {'type': 'article', 'title': 'Detailed Guide', 'link': '#'}
        ]
    })

# ================== GAMIFICATION ==================
@app.route('/api/gamification/<username>/achievements', methods=['GET'])
def get_achievements(username):
    """Get user achievements and badges"""
    achievements = {
        'total_xp': 2450,
        'level': 8,
        'next_level_xp': 3000,
        'badges': [
            {'name': 'Quick Learner', 'icon': '⚡', 'earned': True},
            {'name': 'Practice Master', 'icon': '🎯', 'earned': True},
            {'name': 'Streak Champion', 'icon': '🔥', 'earned': False},
            {'name': 'Top Scorer', 'icon': '🏆', 'earned': False}
        ],
        'leaderboard_rank': 15,
        'points_breakdown': {
            'quizzes_completed': 850,
            'lessons_finished': 600,
            'practice_problems': 750,
            'streak_bonus': 250
        }
    }
    
    return jsonify(achievements)

# ================== STUDY PLANNER ==================
@app.route('/api/planner/generate', methods=['POST'])
def generate_study_plan():
    """Generate AI-optimized study schedule"""
    payload = request.json or {}
    username = payload.get('username')
    available_hours_per_day = payload.get('hours_per_day', 3)
    exam_date = payload.get('exam_date')
    subjects = payload.get('subjects', ['Python', 'Data Structures', 'Algorithms'])
    
    # Generate study plan
    study_plan = {
        'schedule': [
            {
                'day': 'Monday',
                'sessions': [
                    {'time': '9:00 AM - 10:30 AM', 'subject': 'Python', 'topic': 'Lists and Tuples'},
                    {'time': '4:00 PM - 5:30 PM', 'subject': 'Data Structures', 'topic': 'Arrays'}
                ]
            },
            {
                'day': 'Tuesday',
                'sessions': [
                    {'time': '9:00 AM - 10:30 AM', 'subject': 'Algorithms', 'topic': 'Sorting'},
                    {'time': '4:00 PM - 5:30 PM', 'subject': 'Python', 'topic': 'Functions'}
                ]
            }
        ],
        'tips': [
            'Take 5-minute breaks every 25 minutes (Pomodoro Technique)',
            'Review difficult topics before bed',
            'Practice coding daily'
        ],
        'total_study_hours': available_hours_per_day * 7,
        'exam_readiness': '65%'
    }
    
    return jsonify(study_plan)

# ================== TEACHER DASHBOARD ==================
@app.route('/api/teacher/analytics', methods=['GET'])
def teacher_analytics():
    """Get class-wide analytics for teachers"""
    analytics = {
        'class_average': 76.5,
        'total_students': 45,
        'active_students': 38,
        'at_risk_students': 5,
        'topic_performance': [
            {'topic': 'Python Basics', 'average_score': 85},
            {'topic': 'Data Structures', 'average_score': 68},
            {'topic': 'Algorithms', 'average_score': 72}
        ],
        'engagement_metrics': {
            'daily_active_users': 35,
            'average_study_time': '2.5 hours',
            'quiz_completion_rate': '82%'
        },
        'alerts': [
            {'student': 'John Doe', 'issue': 'Low quiz scores', 'severity': 'high'},
            {'student': 'Jane Smith', 'issue': 'Declining attendance', 'severity': 'medium'}
        ]
    }
    
    return jsonify(analytics)

if __name__ == '__main__':
    print("🎓 Academic Mentor API Server Starting...")
    print("📚 Intelligent Learning Support System")
    print("🚀 Server running at: http://localhost:5000")
    app.run(debug=True, port=5000, use_reloader=False)
