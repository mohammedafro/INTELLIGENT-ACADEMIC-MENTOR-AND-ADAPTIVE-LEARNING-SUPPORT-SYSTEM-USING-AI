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
import uuid
from datetime import datetime, timedelta
import random
from extensions import db
from db_models import User, StudentProfile, LearningAnalytics, SpacedRepetitionCard, Assignment, Submission, Announcement, Attendance
from ml_utils import predict_career_path, get_career_resources
from ai_services import (
    gemini_evaluate_essay,
    gemini_knowledge_gap_analysis,
    gemini_predict_performance,
    gemini_content_recommendations,
    gemini_generate_questions,
    gemini_generate_learning_path,
    gemini_generate_study_plan_topics
)
from adaptive_learning import (
    StudyPlanGenerator, 
    LearningAnalytics as AdaptiveAnalytics, 
    ProficiencyLevel, 
    LearningSpeed,
    AdaptiveDifficultyManager,
    SpacedRepetitionScheduler,
    ContentRecommender
)
from chatbot_service import chatbot_bp
from typing import Dict, List, Any, Optional, cast

app = Flask(__name__)
CORS(app)

# Database Configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "skillfusion.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)

# Create tables
with app.app_context():
    db.create_all()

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
# JSON storage removed - using SQLite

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
    
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    h = generate_password_hash(password)
    new_user = User(
        username=username,
        email=email,
        password_hash=h,
        role=role
    )
    db.session.add(new_user)
    db.session.flush() # Get user ID
    
    # Create profile and analytics automatically
    profile = StudentProfile(user_id=new_user.id)
    analytics = LearningAnalytics(user_id=new_user.id)
    db.session.add(profile)
    db.session.add(analytics)
    
    db.session.commit()
    
    return jsonify({
        'message': 'User registered successfully', 
        'username': username, 
        'role': role,
        'user_id': new_user.id
    })

@app.route('/api/auth/login', methods=['POST'])
def login():
    """User login"""
    payload = request.json or {}
    username = payload.get('username')
    password = payload.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Missing credentials'}), 400
    
    user = User.query.filter_by(username=username).first()
    if user and check_password_hash(user.password_hash, password):
        return jsonify({
            'message': 'Login successful',
            'user': {
                'username': user.username,
                'email': user.email,
                'role': user.role
            }
        })
    return jsonify({'error': 'Invalid credentials'}), 401

# ================== STUDENT PROFILE ==================
@app.route('/api/profile/<username>', methods=['GET'])
def get_profile(username):
    """Get student profile"""
    user = User.query.filter_by(username=username).first()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({
        'username': user.username,
        'email': user.email,
        'role': user.role,
        'profile': user.profile.to_dict() if user.profile else {},
        'progress': user.analytics.progress if user.analytics else {}
    })

@app.route('/api/profile/<username>', methods=['PUT'])
def update_profile(username):
    """Update student profile"""
    user = User.query.filter_by(username=username).first()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    payload = request.json or {}
    new_profile_data = cast(Dict[str, Any], payload.get('profile', {}))
    
    if not user.profile:
        user.profile = StudentProfile(user=user)

    if 'learning_style' in new_profile_data:
        user.profile.learning_style = new_profile_data['learning_style']
    if 'current_semester' in new_profile_data:
        user.profile.current_semester = new_profile_data['current_semester']
    if 'major' in new_profile_data:
        user.profile.major = new_profile_data['major']
    if 'interests' in new_profile_data:
        user.profile.interests = new_profile_data['interests']
    if 'goals' in new_profile_data:
        user.profile.goals = new_profile_data['goals']
        
    db.session.commit()
    return jsonify({'message': 'Profile updated successfully'})

# ================== HELPER FUNCTIONS ==================
def _get_study_plan_response(username, subject, current_level, goals, weeks_available=8):
    """Shared logic for learning path and study plan generation"""
    user = User.query.filter_by(username=username).first()
    if not user:
        user = type('MockUser', (), {'username': username, 'analytics': None, 'profile': None, 'id': 0})()

    try:
        planner = StudyPlanGenerator()
        adaptive_analytics = AdaptiveAnalytics()
        
        # Determine proficiency
        level_map = {
            'beginner': ProficiencyLevel.BEGINNER,
            'intermediate': ProficiencyLevel.INTERMEDIATE,
            'advanced': ProficiencyLevel.ADVANCED,
            'expert': ProficiencyLevel.EXPERT
        }
        current_prof = level_map.get(str(current_level).lower(), ProficiencyLevel.BEGINNER)
        target_prof = ProficiencyLevel.EXPERT
        
        study_plan = planner.generate_study_plan(
            student_name=user.username,
            learning_goals=goals,
            current_level=current_prof,
            target_level=target_prof,
            weeks_available=weeks_available,
            analytics=adaptive_analytics
        )
        return study_plan, user
    except Exception as e:
        print(f"Study Plan Helper Error: {e}")
        return None, None

# ================== LEARNING PATH GENERATION ==================
@app.route('/api/learning-path/generate', methods=['POST'])
def generate_learning_path():
    """Generate personalized learning path using ML model"""
    payload = request.json or {}
    username = payload.get('username', 'Guest')
    subject = payload.get('subject', 'Computer Science')
    current_level = payload.get('current_level', 'beginner')
    goals = payload.get('goals', [])
    
    # Generate dynamic topics via Gemini
    generated_weeks = gemini_generate_learning_path(subject, current_level, goals)
    
    # Transform to frontend expected format
    learning_path = {
        'subject': subject,
        'level': current_level,
        'estimated_duration': "4 weeks",
        'modules': [],
        'recommended_resources': get_career_resources(subject)
    }
    
    for i, week_data in enumerate(generated_weeks):
        week_num = week_data.get('week', i + 1)
        # Gemini provides diverse topics
        topics = week_data.get('topics', ["Subject basics"])
        title = week_data.get('title', f"Week {week_num}: {subject}")
        
        learning_path['modules'].append({
            'id': week_num,
            'title': title,
            'topics': topics,
            'duration': "10 hours",
            'status': 'not_started' if week_num > 1 else 'in_progress',
            'difficulty': 'adaptive'
        })
        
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
    
    # Dynamically generate 20 questions
    questions = gemini_generate_questions(topic=topic, difficulty="mixed progression from easy to hard", count=20)
    
    # Assign difficulty assuming progressively harder questions
    for i, q in enumerate(questions):
        if i < 7:
            q['difficulty'] = 'easy'
        elif i < 14:
            q['difficulty'] = 'medium'
        else:
            q['difficulty'] = 'hard'
        q['id'] = i + 1 # Ensure unique sequential IDs within the session

    # Initialize assessment session
    session_id = f"{username}_{datetime.now().timestamp()}"
    active_assessments[session_id] = {
        'username': username,
        'topic': topic,
        'current_difficulty': 'easy',
        'questions_asked': [],
        'correct_answers': 0,
        'total_questions': 0,
        'start_time': datetime.now().isoformat(),
        'question_bank': questions
    }
    
    # Get first question (easy)
    first_question = next((q for q in questions if q['difficulty'] == 'easy'), questions[0])
    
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
    question_bank = session.get('question_bank', [])
    
    # Find the question
    question = next((q for q in question_bank if q['id'] == question_id), None)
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
    next_questions = [q for q in question_bank 
                     if q['difficulty'] == session['current_difficulty'] 
                     and q['id'] not in session['questions_asked']]
    
    if not next_questions or session['total_questions'] >= 20: 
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
    """Identify weak topics and knowledge gaps — powered by Gemini AI"""
    user = User.query.filter_by(username=username).first()

    # Gather context for personalised AI analysis
    major = "Computer Science"
    learning_stage = "beginner"
    quiz_history = []

    if user:
        if user.profile:
            major = user.profile.major or major
            learning_stage = user.profile.learning_style or learning_stage
        if user.analytics and user.analytics.history:
            quiz_history = [h for h in (user.analytics.history or []) if h.get('type') == 'assessment']

    gaps = gemini_knowledge_gap_analysis(
        username=username,
        major=major,
        learning_stage=learning_stage,
        quiz_history=quiz_history
    )
    return jsonify(gaps)

# ================== PERFORMANCE PREDICTION ==================
@app.route('/api/predict/performance', methods=['POST'])
def predict_performance():
    """Predict exam performance using Gemini AI"""
    payload = request.json or {}
    username = payload.get('username')

    if not username:
        return jsonify({'error': 'Username required'}), 400

    study_hours = payload.get('study_hours', 20)
    attendance = payload.get('attendance', 85)
    quiz_avg = payload.get('quiz_average', 75)

    # Gather extra context from DB
    major = "Computer Science"
    goals: List[str] = []
    user = User.query.filter_by(username=username).first()
    if user and user.profile:
        major = user.profile.major or major
        goals = user.profile.goals or []

    prediction = gemini_predict_performance(
        username=username,
        study_hours=float(study_hours),
        attendance=float(attendance),
        quiz_avg=float(quiz_avg),
        major=major,
        goals=goals
    )
    return jsonify(prediction)

# ================== CONTENT RECOMMENDATION ==================
@app.route('/api/recommendations/<username>', methods=['GET'])
def get_recommendations(username):
    """Get personalized study material recommendations — powered by Gemini AI"""
    topic = request.args.get('topic', 'Python')
    difficulty = request.args.get('difficulty', 'beginner')

    career = "Software Engineer"
    user = User.query.filter_by(username=username).first()
    if user and user.profile and user.profile.major:
        career = user.profile.major

    recommendations = gemini_content_recommendations(
        topic=topic,
        difficulty=difficulty,
        career=career,
        username=username
    )
    return jsonify(recommendations)

# ================== PROGRESS TRACKING ==================
@app.route('/api/progress/<username>', methods=['GET'])
def get_progress(username):
    """Get student learning progress"""
    user = User.query.filter_by(username=username).first()
    
    # Graceful fallback for mock/guest users
    if not user:
        pass # Allow progress logic to proceed with mock progress
        
    # Read actual DB progress if available
    if user and hasattr(user, 'analytics') and user.analytics and user.analytics.progress:
        progress = user.analytics.progress
    else:
        # Fallback to mock progress structure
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

# ============ NEW ENDPOINTS FOR CHATBOT CONTEXT ============
@app.route('/api/career-prediction/<username>', methods=['GET'])
def get_career_prediction(username):
    """Get career prediction for chatbot context using stored profile"""
    user = User.query.filter_by(username=username).first()
    if not user or not user.profile:
        # Default fallback if no profile exists
        return jsonify({
            'predicted_career': 'Software Engineer',
            'confidence': 0.5,
            'skills_gap': ['General Programming']
        })
        
    # Construct input for ML model from stored profile
    # Using 'major' as a proxy for skills since we don't store raw skills yet
    profile = user.profile
    skills_text = profile.major or "" 
    interests_text = ", ".join(profile.interests if profile.interests else [])
    cgpa = profile.cgpa if hasattr(profile, 'cgpa') and profile.cgpa else 7.5
    
    predictions = predict_career_path(model, vectorizer, label_encoder, skills_text, interests_text, cgpa)
    
    if predictions:
        top_pred = predictions[0]
        return jsonify({
            'predicted_career': top_pred['career'],
            'confidence': top_pred['score'],
            'skills_gap': ['Advanced Concept', 'Project Work'] # Mock gaps for now
        })
        
    return jsonify({
        'predicted_career': 'Software Engineer',
        'confidence': 0.0,
        'skills_gap': []
    })

@app.route('/api/learning-progress/<username>', methods=['GET'])
def get_learning_progress_alias(username):
    """Alias for /api/progress/<username>"""
    return get_progress(username)

# ================== AI CHATBOT (Blueprint) ==================
app.register_blueprint(chatbot_bp, url_prefix='/api/chatbot')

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

@app.route('/api/planner/generate', methods=['POST'])
def generate_study_plan():
    """Generate date-wise study plan and save to profile"""
    payload = request.json or {}
    username = payload.get('username', 'Guest')
    subject = payload.get('subject', 'Computer Science')
    current_level = payload.get('current_level', 'beginner')
    goals = payload.get('goals', [])
    hours_per_day = payload.get('hours_per_day', 3)
    start_date_str = payload.get('start_date', datetime.today().strftime('%Y-%m-%d'))
    
    # Let's target 7 days of dynamic planning
    days_count = 7
    topics = gemini_generate_study_plan_topics(subject, current_level, goals, days_count)
    
    user = User.query.filter_by(username=username).first()
    
    formatted_plan = {
        'total_study_hours': hours_per_day * days_count,
        'exam_readiness': 'Targeted',
        'schedule': [],
        'tips': [
            "Stick to the daily target and avoid cramming.",
            "Take 10-minute breaks every 50 minutes.",
            "Review previous day's topics before diving into the new one."
        ]
    }
    
    try:
        start_date = datetime.strptime(start_date_str, '%Y-%m-%d')
    except ValueError:
        start_date = datetime.today()
    
    for i in range(days_count):
        current_date = start_date + timedelta(days=i)
        day_name = current_date.strftime('%A, %b %d')
        
        formatted_day = {
            'day': day_name,
            'sessions': [{
                'time': f"{hours_per_day} Hours",
                'subject': subject,
                'topic': topics[i] if i < len(topics) else f"General Study: {subject}"
            }]
        }
        formatted_plan['schedule'].append(formatted_day)
    
    # Save to Profile if exists
    if user and hasattr(user, 'profile') and user.profile:
        user.profile.study_plan = formatted_plan
        db.session.commit()
        
    return jsonify(formatted_plan)

# ================== ADAPTIVE LEARNING ENDPOINTS ==================

@app.route('/api/learning/assessment/learning-style', methods=['POST'])
def assess_learning_style():
    """Assess and save student's learning style (VARK)"""
    payload = request.json or {}
    username = payload.get('username')
    responses = payload.get('responses', {})
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    # Calculate VARK scores
    vark_scores = {"visual": 0, "auditory": 0, "reading_writing": 0, "kinesthetic": 0}
    for style, score in responses.items():
        if style in vark_scores:
            vark_scores[style] = score
            
    # Normalize
    total = sum(vark_scores.values())
    if total > 0:
        vark_scores = {k: v/total for k,v in vark_scores.items()}
        
    # Save to DB
    if not user.profile:
        user.profile = StudentProfile(user_id=user.id)
        
    user.profile.learning_style = json.dumps(vark_scores)
    db.session.commit()
    
    return jsonify({
        'message': 'Learning style updated',
        'learning_style': vark_scores,
        'dominant_style': max(vark_scores, key=vark_scores.get)
    })

@app.route('/api/learning/difficulty/adjust', methods=['POST'])
def adjust_difficulty():
    """Adjust difficulty based on performance"""
    payload = request.json or {}
    username = payload.get('username')
    performance_score = payload.get('performance_score', 0.5)
    
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    if not user.profile:
        return jsonify({'error': 'Profile not found'}), 404
        
    manager = AdaptiveDifficultyManager()
    manager.current_difficulty_index = user.profile.difficulty_manager_state or 2
    
    new_difficulty = manager.adjust_difficulty(performance_score)
    
    user.profile.difficulty_manager_state = manager.current_difficulty_index
    user.profile.current_difficulty = new_difficulty
    user.profile.difficulty_level_name = manager.get_difficulty_level_name()
    db.session.commit()
    
    return jsonify({
        'message': 'Difficulty adjusted',
        'new_difficulty': new_difficulty,
        'level_name': user.profile.difficulty_level_name
    })

@app.route('/api/learning/analytics/record-activity', methods=['POST'])
def record_learning_activity():
    """Record student learning activity"""
    payload = request.json or {}
    username = payload.get('username')
    topic = payload.get('topic')
    duration = payload.get('duration_minutes', 0)
    completion = payload.get('completion_rate', 0)
    engagement = payload.get('engagement_score', 0)
    
    if not username or not topic:
        return jsonify({'error': 'Username and topic required'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    # Ensure analytics record exists
    if not user.analytics:
        user.analytics = LearningAnalytics(user_id=user.id)
        
    # Update History
    history = user.analytics.history or []
    history.append({
        "timestamp": datetime.now().isoformat(),
        "topic": topic,
        "duration_minutes": duration,
        "completion_rate": completion,
        "engagement_score": engagement
    })
    user.analytics.history = history
    
    # Update Progress (Simple Mock Logic for now)
    progress = user.analytics.progress or {}
    if topic not in progress:
        progress[topic] = 0
    progress[topic] = min(1.0, progress[topic] + (completion * 0.1))
    user.analytics.progress = progress
    
    db.session.commit()
    
    return jsonify({'message': 'Activity recorded'})

@app.route('/api/learning/analytics/record-assessment', methods=['POST'])
def record_assessment_result():
    """Record assessment results"""
    payload = request.json or {}
    username = payload.get('username')
    topic = payload.get('topic')
    score = payload.get('score', 0)
    max_score = payload.get('max_score', 100)
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404

    if not user.analytics:
        user.analytics = LearningAnalytics(user_id=user.id)
        
    history = user.analytics.history or []
    history.append({
        "timestamp": datetime.now().isoformat(),
        "type": "assessment",
        "topic": topic,
        "score": score,
        "max_score": max_score
    })
    user.analytics.history = history
    db.session.commit()
    
    return jsonify({'message': 'Assessment recorded'})

@app.route('/api/learning/analytics/<username>', methods=['GET'])
def get_comprehensive_analytics(username):
    """Get comprehensive learning analytics"""
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    analytics = user.analytics
    if not analytics:
        return jsonify({'message': 'No analytics data'})
        
    # Calculate derived stats
    history = analytics.history or []
    total_time = sum(h.get('duration_minutes', 0) for h in history)
    
    return jsonify({
        'username': username,
        'total_time_spent': total_time,
        'history_count': len(history),
        'progress': analytics.progress,
        'recent_activity': history[-5:] if history else []
    })

@app.route("/api/learning/content-recommendations", methods=["POST"])
def get_content_recommendations():
    """Get personalized content recommendations — powered by Gemini AI"""
    payload = request.json or {}
    username = payload.get('username')
    topic = payload.get('topic', 'General Learning')
    difficulty = payload.get('difficulty', 'beginner')

    if not username:
        return jsonify({'error': 'Username required'}), 400

    career = "Software Engineer"
    user = User.query.filter_by(username=username).first()
    if user and user.profile and user.profile.major:
        career = user.profile.major

    result = gemini_content_recommendations(
        topic=topic,
        difficulty=difficulty,
        career=career,
        username=username
    )
    # Flatten to a simple list for the adaptive learning dashboard
    flat_recs = []
    for cat, items in result.items():
        if isinstance(items, list):
            for item in items:
                flat_recs.append({**item, 'type': cat})
    return jsonify({'recommendations': flat_recs, 'detailed': result})

# ================== SPACED REPETITION ==================
@app.route('/api/learning/spaced-repetition/add-card', methods=['POST'])
def add_spaced_repetition_card():
    """Add card to spaced repetition schedule"""
    payload = request.json or {}
    username = payload.get('username')
    content = payload.get('content')
    topic = payload.get('topic')
    
    if not username or not content:
        return jsonify({'error': 'Username and content required'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    card = SpacedRepetitionCard(
        id=str(uuid.uuid4()),
        user_id=user.id,
        content=content,
        topic=topic,
        next_review=datetime.now()
    )
    
    db.session.add(card)
    db.session.commit()
    
    return jsonify({
        'message': 'Card added',
        'card_id': card.id,
        'content': content
    })

@app.route('/api/learning/spaced-repetition/<username>/cards-due', methods=['GET'])
def get_cards_due_for_review(username):
    """Get spaced repetition cards due for review"""
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    now = datetime.now()
    due_cards = SpacedRepetitionCard.query.filter(
        SpacedRepetitionCard.user_id == user.id,
        SpacedRepetitionCard.next_review <= now
    ).all()
    
    return jsonify({
        'cards_due': [c.to_dict() for c in due_cards],
        'total_due': len(due_cards)
    })

@app.route('/api/learning/spaced-repetition/<username>/cards/<card_id>/review', methods=['POST'])
def review_spaced_repetition_card(username, card_id):
    """Record spaced repetition card review"""
    payload = request.json or {}
    quality = payload.get('quality', 3) # 0-5
    
    if not 0 <= quality <= 5:
        return jsonify({'error': 'Quality must be 0-5'}), 400
        
    card = SpacedRepetitionCard.query.filter_by(id=card_id).first()
    if not card:
        return jsonify({'error': 'Card not found'}), 404
        
    # SM-2 Algorithm logic
    EF = card.ease_factor
    n = card.review_count
    
    EF_change = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
    new_EF = max(1.3, min(2.5, EF + EF_change))
    
    if quality < 3:
        interval = 1
    elif n == 0:
        interval = 1
    elif n == 1:
        interval = 3
    else:
        interval = card.interval * new_EF
        
    card.ease_factor = new_EF
    card.interval = interval
    card.next_review = datetime.now() + timedelta(days=interval)
    card.review_count += 1
    
    db.session.commit()
    
    return jsonify({
        'message': 'Card reviewed',
        'next_review': card.next_review.isoformat(),
        'interval': interval
    })

# ================== TEACHER DASHBOARD ==================
@app.route('/api/teacher/analytics', methods=['GET'])
def teacher_analytics():
    """Get comprehensive class-wide analytics for teachers"""
    # Real data from DB
    students = User.query.filter_by(role='student').all()
    total_students = len(students)
    
    # Calculate simple stats from Submissions if available
    submissions = Submission.query.all()
    graded_submissions = [s for s in submissions if s.grade is not None]
    
    class_average = 0
    if graded_submissions:
        class_average = sum(s.grade for s in graded_submissions) / len(graded_submissions)
        
    # Mock at-risk for now, or sophisticated logic
    at_risk_list = []
    
    analytics = {
        'class_average': round(class_average, 2),
        'total_students': total_students,
        'at_risk_students': len(at_risk_list),
        'avg_engagement': 84, # Placeholder
        'at_risk_list': at_risk_list,
        'topic_performance': [], # Placeholder
        'recent_activity': [], # Placeholder
        'engagement': {
            'active_today': 0,
            'avg_hours': 0,
            'assignment_rate': 0
        }
    }
    
    return jsonify(analytics)

# ================== ASSIGNMENT MANAGEMENT ==================
@app.route('/api/assignments/create', methods=['POST'])
def create_assignment():
    """Create a new assignment (Teacher only)"""
    payload = request.json or {}
    teacher_username = payload.get('teacher_username')
    title = payload.get('title')
    description = payload.get('description')
    subject = payload.get('subject')
    deadline_str = payload.get('deadline')
    max_points = payload.get('max_points', 100)
    
    teacher = User.query.filter_by(username=teacher_username).first()
    if not teacher or teacher.role not in ['teacher', 'mentor']:
        return jsonify({'error': 'Unauthorized'}), 401
        
    try:
        deadline = datetime.fromisoformat(deadline_str.replace('Z', '+00:00'))
    except (ValueError, TypeError):
         try:
             deadline = datetime.strptime(deadline_str, '%Y-%m-%d')
         except:
             return jsonify({'error': 'Invalid date format'}), 400
        
    assignment = Assignment(
        title=title,
        description=description,
        subject=subject,
        deadline=deadline,
        max_points=max_points,
        teacher_id=teacher.id
    )
    db.session.add(assignment)
    db.session.commit()
    
    return jsonify({'message': 'Assignment created', 'id': assignment.id})

@app.route('/api/assignments/teacher/<username>', methods=['GET'])
def get_teacher_assignments(username):
    """Get assignments created by a teacher"""
    teacher = User.query.filter_by(username=username).first()
    if not teacher:
        return jsonify({'error': 'Teacher not found'}), 404
        
    assignments = Assignment.query.filter_by(teacher_id=teacher.id).order_by(Assignment.created_at.desc()).all()
    return jsonify({'assignments': [a.to_dict() for a in assignments]})

@app.route('/api/assignments/<username>', methods=['GET'])
def get_assignments(username):
    """Get assignments for a student"""
    status_filter = request.args.get('status', 'all')
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    all_assignments = Assignment.query.order_by(Assignment.deadline).all()
    result = []
    
    for a in all_assignments:
        data = a.to_dict()
        submission = Submission.query.filter_by(assignment_id=a.id, student_id=user.id).first()
        
        status = 'pending'
        score = None
        feedback = None
        
        if submission:
            status = submission.status
            score = submission.grade
            feedback = submission.feedback
        elif a.deadline < datetime.utcnow():
            status = 'overdue'
            
        data['status'] = status
        data['score'] = score
        data['feedback'] = feedback
        
        if status_filter == 'all':
            result.append(data)
        elif status_filter == 'active' and status in ['pending', 'overdue']:
             result.append(data)
        elif status_filter == 'submitted' and status == 'submitted':
             result.append(data)
        elif status_filter == 'graded' and status == 'graded':
             result.append(data)

    return jsonify({'assignments': result})

@app.route('/api/assignments/submit', methods=['POST'])
def submit_assignment():
    """Submit an assignment"""
    # Handle multipart/form-data
    assignment_id = request.form.get('assignment_id')
    student_username = request.form.get('student_username')
    submission_text = request.form.get('submission_text')
    file = request.files.get('file')
    
    user = User.query.filter_by(username=student_username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    submission = Submission.query.filter_by(assignment_id=assignment_id, student_id=user.id).first()
    if not submission:
        submission = Submission(
            assignment_id=assignment_id,
            student_id=user.id
        )
        
    submission.content = submission_text
    if file:
        submission.content += f"\n[File attached: {file.filename}]"
        
    submission.status = 'submitted'
    submission.submitted_at = datetime.utcnow()
    
    db.session.add(submission)
    db.session.commit()
    
    return jsonify({
        'status': 'success',
        'message': 'Assignment submitted successfully!',
        'assignment_id': assignment_id,
        'submitted_at': submission.submitted_at.isoformat()
    })

@app.route('/api/assignments/<int:assignment_id>/submissions', methods=['GET'])
def get_assignment_submissions(assignment_id):
    """Get all submissions for an assignment"""
    submissions = Submission.query.filter_by(assignment_id=assignment_id).all()
    return jsonify({'submissions': [s.to_dict() for s in submissions]})

@app.route('/api/assignments/grade', methods=['POST'])
def grade_submission():
    """Grade a student submission"""
    payload = request.json or {}
    submission_id = payload.get('submission_id')
    grade = payload.get('grade')
    feedback = payload.get('feedback')
    
    submission = Submission.query.get(submission_id)
    if not submission:
        return jsonify({'error': 'Submission not found'}), 404
        
    submission.grade = float(grade)
    submission.feedback = feedback
    submission.status = 'graded'
    db.session.commit()
    
    return jsonify({'message': 'Submission graded'})

# ================== AI ESSAY EVALUATION ==================
@app.route('/api/essay/evaluate', methods=['POST'])
def evaluate_essay():
    """Evaluate student essay using Gemini AI"""
    payload = request.json or {}
    essay_text = payload.get('essay_text', '')
    username = payload.get('username', 'student')
    
    if not essay_text:
        return jsonify({'error': 'Essay text is required'}), 400
        
    evaluation = gemini_evaluate_essay(essay_text, username)
    return jsonify(evaluation)

# ================== ANNOUNCEMENTS ==================
@app.route('/api/announcements/create', methods=['POST'])
def create_announcement():
    """Create announcement (Teacher/Mentor only)"""
    payload = request.json or {}
    teacher_username = payload.get('teacher_username')
    title = payload.get('title')
    content = payload.get('content')
    
    if not title or not content:
        return jsonify({'error': 'Title and content are required'}), 400
    
    teacher = User.query.filter_by(username=teacher_username).first()
    if not teacher:
        return jsonify({'error': 'Teacher not found'}), 404
    
    if teacher.role not in ['teacher', 'mentor']:
        return jsonify({'error': 'Unauthorized: only teachers can post announcements'}), 403
        
    ann = Announcement(title=title, content=content, teacher_id=teacher.id)
    db.session.add(ann)
    db.session.commit()
    return jsonify({'message': 'Announcement posted', 'id': ann.id})

@app.route('/api/announcements', methods=['GET'])
def get_announcements():
    """Get all announcements"""
    anns = Announcement.query.order_by(Announcement.posted_at.desc()).all()
    return jsonify({'announcements': [a.to_dict() for a in anns]})

@app.route('/api/teacher/students', methods=['GET'])
def get_teacher_students():
    """Get list of students for teacher view"""
    students = User.query.filter_by(role='student').all()
    result = []
    for s in students:
        s_dict = s.to_dict()
        subs = Submission.query.filter_by(student_id=s.id).all()
        avg = 0
        if subs:
            graded = [sub for sub in subs if sub.grade is not None]
            if graded:
                avg = sum(g.grade for g in graded) / len(graded)
        s_dict['average_grade'] = round(avg, 1)
        s_dict['engagement'] = 85 
        result.append(s_dict)
    return jsonify(result)

# ================== ATTENDANCE ==================
@app.route('/api/class-attendance', methods=['GET'])
def get_daily_attendance():
    """Get attendance records for a date"""
    teacher_username = request.args.get('teacher_username')
    date_str = request.args.get('date')
    
    if not teacher_username or not date_str:
        return jsonify({'error': 'Missing parameters'}), 400
        
    try:
        date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'error': 'Invalid date format'}), 400
        
    records = Attendance.query.filter_by(date=date).all()
    attendance_map = {r.student_id: r.status for r in records}
    
    students = User.query.filter_by(role='student').all()
    result = []
    for s in students:
        result.append({
            'student_id': s.id,
            'student_name': s.username,
            'status': attendance_map.get(s.id, 'unmarked')
        })
        
    return jsonify({'attendance': result})

@app.route('/api/class-attendance', methods=['POST'])
def save_attendance():
    """Save attendance records"""
    payload = request.json or {}
    teacher_username = payload.get('teacher_username')
    date_str = payload.get('date')
    records = payload.get('records', [])
    
    teacher = User.query.filter_by(username=teacher_username).first()
    if not teacher or teacher.role not in ['teacher', 'mentor']:
        return jsonify({'error': 'Unauthorized'}), 401
        
    try:
        date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'error': 'Invalid date format'}), 400
    
    for rec in records:
        student_id = rec.get('student_id')
        status = rec.get('status')
        
        existing = Attendance.query.filter_by(date=date, student_id=student_id).first()
        if existing:
            existing.status = status
            existing.teacher_id = teacher.id
        else:
            new_rec = Attendance(
                date=date,
                student_id=student_id,
                status=status,
                teacher_id=teacher.id
            )
            db.session.add(new_rec)
            
    db.session.commit()
    return jsonify({'message': 'Attendance saved'})

# ================== MOCK TESTS & QUIZZES ==================
@app.route('/api/tests/available', methods=['GET'])
def get_available_tests():
    """Get available mock tests and quizzes"""
    tests = [
        {
            'id': 1,
            'title': 'Python Fundamentals - Mock Test',
            'subject': 'Python',
            'difficulty': 'Intermediate',
            'duration': 60,
            'questions': 30,
            'type': 'mock_test',
            'topics': ['Variables', 'Data Types', 'Control Flow', 'Functions']
        },
        {
            'id': 2,
            'title': 'Data Structures Practice Quiz',
            'subject': 'Computer Science',
            'difficulty': 'Advanced',
            'duration': 45,
            'questions': 20,
            'type': 'practice_quiz',
            'topics': ['Arrays', 'Linked Lists', 'Trees', 'Graphs']
        },
        {
            'id': 3,
            'title': 'Web Development Final Exam',
            'subject': 'Web Technologies',
            'difficulty': 'Intermediate',
            'duration': 90,
            'questions': 40,
            'type': 'final_exam',
            'topics': ['HTML', 'CSS', 'JavaScript', 'React']
        }
    ]
    return jsonify({'tests': tests})

@app.route('/api/tests/<int:test_id>/start', methods=['POST'])
def start_test(test_id):
    """Start a test session with Gemini-generated questions"""
    tests = get_available_tests().json['tests']
    test = next((t for t in tests if t['id'] == test_id), tests[0])

    subject = test.get('subject', 'Computer Science')
    difficulty = test.get('difficulty', 'Intermediate')
    topics = test.get('topics', [subject])
    question_count = min(test.get('questions', 10), 15)  # Cap to 15 to keep Gemini fast

    # Use first topic as the primary focus, or subject if no topics
    primary_topic = topics[0] if topics else subject

    # Generate questions using Gemini AI
    questions = gemini_generate_questions(
        topic=primary_topic,
        subject=subject,
        difficulty=difficulty,
        count=question_count
    )

    test_session = {
        'session_id': f'session_{test_id}_{datetime.now().timestamp()}',
        'test_id': test_id,
        'title': test.get('title', f'{subject} Test'),
        'subject': subject,
        'difficulty': difficulty,
        'start_time': datetime.now().isoformat(),
        'questions': questions,
        'ai_generated': True
    }
    return jsonify(test_session)

@app.route('/api/tests/<int:test_id>/submit', methods=['POST'])
def submit_test(test_id):
    """Submit a test and get results"""
    data = request.json
    answers = data.get('answers', [])
    
    # Mock evaluation
    total_questions = len(answers)
    correct_answers = random.randint(int(total_questions * 0.6), total_questions)
    score = (correct_answers / total_questions) * 100
    
    result = {
        'test_id': test_id,
        'score': round(score, 2),
        'correct_answers': correct_answers,
        'total_questions': total_questions,
        'pass_status': 'Pass' if score >= 60 else 'Fail',
        'feedback': 'Great job!' if score >= 80 else 'Keep practicing!',
        'time_taken': '45 minutes',
        'submitted_at': datetime.now().isoformat()
    }
    return jsonify(result)

# ================== GOAL SETTING & TRACKING ==================
@app.route('/api/goals/<username>', methods=['GET'])
def get_goals(username):
    """Get user's goals"""
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    goals = []
    if user.profile and user.profile.goals:
        goals = user.profile.goals
        
    return jsonify({'goals': goals})

@app.route('/api/goals/create', methods=['POST'])
def create_goal():
    """Create a new goal"""
    data = request.json
    username = data.get('username')
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
        
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    if not user.profile:
        user.profile = StudentProfile(user_id=user.id)
        
    goals = user.profile.goals or []
    
    new_goal = {
        'id': random.randint(100, 99999),
        'title': data.get('title'),
        'description': data.get('description'),
        'category': data.get('category'),
        'target_date': data.get('target_date'),
        'progress': 0,
        'status': 'not_started',
        'milestones': data.get('milestones', [])
    }
    
    goals.append(new_goal)
    user.profile.goals = goals
    db.session.commit()
    
    return jsonify({'message': 'Goal created successfully', 'goal': new_goal})

# ================== LEARNING STYLE DETECTION ==================
@app.route('/api/learning-style/detect', methods=['POST'])
def detect_learning_style():
    """Detect student's learning style (VARK)"""
    data = request.json
    responses = data.get('responses', [])
    
    # Simple scoring mechanism
    visual = sum(1 for r in responses if r.get('type') == 'visual')
    auditory = sum(1 for r in responses if r.get('type') == 'auditory')
    kinesthetic = sum(1 for r in responses if r.get('type') == 'kinesthetic')
    reading = sum(1 for r in responses if r.get('type') == 'reading')
    
    styles = [
        ('Visual', visual),
        ('Auditory', auditory),
        ('Kinesthetic', kinesthetic),
        ('Reading/Writing', reading)
    ]
    styles.sort(key=lambda x: x[1], reverse=True)
    
    result = {
        'primary_style': styles[0][0],
        'scores': {
            'visual': visual,
            'auditory': auditory,
            'kinesthetic': kinesthetic,
            'reading_writing': reading
        },
        'recommendations': [
            'Use diagrams and mind maps for study' if styles[0][0] == 'Visual' else
            'Listen to lectures and podcasts' if styles[0][0] == 'Auditory' else
            'Engage in hands-on practice' if styles[0][0] == 'Kinesthetic' else
            'Take detailed notes and read extensively'
        ]
    }
    return jsonify(result)

# ================== ATTENDANCE & ENGAGEMENT ==================
@app.route('/api/attendance/<username>', methods=['GET'])
def get_attendance(username):
    """Get student's attendance and engagement data"""
    attendance_data = {
        'overall_attendance': 87,
        'total_classes': 45,
        'attended': 39,
        'absent': 6,
        'engagement_score': 84,
        'average_session_duration': '2.5 hours',
        'weekly_stats': [
            {'week': 'Week 1', 'attendance': 90, 'engagement': 85},
            {'week': 'Week 2', 'attendance': 85, 'engagement': 82},
            {'week': 'Week 3', 'attendance': 88, 'engagement': 87},
            {'week': 'Week 4', 'attendance': 84, 'engagement': 80}
        ],
        'alerts': []
    }
    
    if attendance_data['overall_attendance'] < 80:
        attendance_data['alerts'].append('Low attendance detected!')
    
    return jsonify(attendance_data)

# ================== NOTIFICATIONS ==================
@app.route('/api/notifications/<username>', methods=['GET'])
def get_notifications(username):
    """Get user notifications"""
    notifications = [
        {
            'id': 1,
            'type': 'assignment',
            'title': 'New Assignment Posted',
            'message': 'Python Programming Assignment due in 3 days',
            'timestamp': '2 hours ago',
            'read': False,
            'priority': 'high'
        },
        {
            'id': 2,
            'type': 'quiz',
            'title': 'Quiz Invitation',
            'message': 'Data Structures quiz available now',
            'timestamp': '5 hours ago',
            'read': False,
            'priority': 'medium'
        },
        {
            'id': 3,
            'type': 'achievement',
            'title': 'Achievement Unlocked!',
            'message': 'You earned the "Python Master" badge',
            'timestamp': '1 day ago',
            'read': True,
            'priority': 'low'
        },
        {
            'id': 4,
            'type': 'deadline',
            'title': 'Deadline Reminder',
            'message': 'Assignment submission due tomorrow',
            'timestamp': '1 day ago',
            'read': False,
            'priority': 'high'
        }
    ]
    return jsonify({'notifications': notifications})

@app.route('/api/notifications/<int:notification_id>/mark-read', methods=['POST'])
def mark_notification_read(notification_id):
    """Mark a notification as read"""
    return jsonify({'status': 'success', 'message': 'Notification marked as read'})

# ================== PEER COLLABORATION ==================
@app.route('/api/collaboration/groups', methods=['GET'])
def get_study_groups():
    """Get available study groups"""
    groups = [
        {
            'id': 1,
            'name': 'Python Study Group',
            'subject': 'Programming',
            'members': 12,
            'active': True,
            'description': 'Group for learning Python together'
        },
        {
            'id': 2,
            'name': 'Algorithms Discussion',
            'subject': 'Computer Science',
            'members': 8,
            'active': True,
            'description': 'Discuss and solve algorithm problems'
        }
    ]
    return jsonify({'groups': groups})

# ================== CAREER PREDICTION (ML INTEGRATED) ==================
@app.route('/api/predict_profile', methods=['POST'])
def predict_profile():
    """Predict suitable careers based on profile using ML model"""
    payload = request.json or {}
    profile = payload.get('profile', {})
    
    skills = profile.get('skills', '')
    interests = profile.get('interests', '')
    cgpa = profile.get('cgpa', 7.5)
    
    # Use ML Utility for prediction
    predictions = predict_career_path(model, vectorizer, label_encoder, skills, interests, cgpa)
    
    if not predictions:
        # Fallback if model fails or not loaded
        print("Using fallback prediction logic")
        skills_lower = skills.lower()
        interests_lower = interests.lower()
        recommendations = []
        if 'python' in skills_lower or 'data' in interests_lower:
            recommendations.append({'career': 'Data Scientist', 'score': 0.85})
        if 'web' in skills_lower or 'developer' in skills_lower:
             recommendations.append({'career': 'Full Stack Developer', 'score': 0.80})
        if not recommendations:
             recommendations.append({'career': 'Software Engineer', 'score': 0.75})
        predictions = recommendations

    # Enhance with resources
    for pred in predictions:
        pred['resources'] = get_career_resources(pred['career'])
        
    return jsonify({'predictions': predictions})

if __name__ == '__main__':
    print("Academic Mentor API Server Starting...")
    print("Intelligent Learning Support System")
    print("Server running at: http://localhost:5000")
    app.run(debug=True, port=5000, use_reloader=True)
