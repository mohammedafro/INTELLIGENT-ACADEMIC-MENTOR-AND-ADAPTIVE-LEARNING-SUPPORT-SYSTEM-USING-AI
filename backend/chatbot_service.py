from flask import Blueprint, request, jsonify
from datetime import datetime
import json
import os
import random
import logging
from typing import Dict, List, Any, Optional, Union, cast
from ai_services import _call_gemini

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# We use centralized Gemini API via ai_services

chatbot_bp = Blueprint('chatbot', __name__, url_prefix='/api/chatbot')

# ============ INTENT-BASED RESPONSE LIBRARY ============
INTENT_RESPONSES = {
    'career_guidance': {
        'keywords': ["career", "job", "role", "work", "profession", "future", "opportunity"],
        'templates': [
            "Based on your skills ({skills}) and interests ({interests}), **{career}** is a strong match. Your problem-solving skills are a major asset here.",
            "Your predicted career path is **{career}** with {confidence}% confidence. To get there, focusing on your current learning path is crucial.",
            "Specialized roles in **{career}** are in high demand, especially for candidates with {skills} skills. You're on the right track!"
        ],
        'resources': [
            {'type': 'article', 'title': 'The Future of Tech Careers 2025', 'link': 'https://www.coursera.org/articles/best-tech-jobs'},
            {'type': 'tool', 'title': 'LinkedIn Career Explorer', 'link': 'https://github.com/linkedin/career-explorer'}
        ],
        'follow_ups': ["What specific aspects of {career} interest you?", "Want to know more about this field?"]
    },
    'skill_improvement': {
        'keywords': ["skill", "learn", "study", "improve", "practice", "master", "develop", "weakness"],
        'templates': [
            "To reach the next level, I recommend mastering **{next_topic}**. It's often a differentiator for top candidates.",
            "Consistent practice is the secret. Try spending 30 minutes daily on challenges related to **{next_topic}**.",
            "Your {stage} level is perfect for learning {next_topic}. Breaking it down into small projects makes it much easier!"
        ],
        'resources': [
            {'type': 'course', 'title': 'Full Stack Developer Roadmap', 'link': 'https://roadmap.sh/'},
            {'type': 'practice', 'title': 'HackerRank Skills', 'link': 'https://www.hackerrank.com/domains'}
        ],
        'follow_ups': ["Would you like resources for this?", "Want a study plan?"]
    },
    'learning_progress': {
        'keywords': ["progress", "accuracy", "performance", "quiz", "assessment", "score"],
        'templates': [
            "Your current accuracy is {accuracy}%. You've completed {completed} topics and you're at the {stage} level. Keep this momentum!",
            "Great progress! You have {accuracy}% accuracy across your modules. Your performance shows strength in your core areas.",
            "You're at a {stage} level. Look at how far you've come since you started! Ready for the next challenge?"
        ],
        'resources': [
            {'type': 'dashboard', 'title': 'Your Progress Dashboard', 'link': '#'},
            {'type': 'challenge', 'title': 'Next Level Challenge', 'link': '#'}
        ],
        'follow_ups': ["Want tips to improve?", "Ready for the next level?"]
    },
    'motivation': {
        'keywords': ["tired", "give up", "hard", "difficult", "stuck", "motivate", "help"],
        'templates': [
            "Remember why you started! Every expert was once a beginner. Your {accuracy}% accuracy shows you CAN do this.",
            "It's okay to feel stuck. That just means you're learning something new. You've already mastered {completed} topics—keep going!",
            "Progress is not always linear. Look at your {stage} level progress—you're making real strides toward becoming a {career}."
        ],
        'resources': [
            {'type': 'video', 'title': 'Growth Mindset', 'link': 'https://www.ted.com/talks/carol_dweck_the_power_of_believing_that_you_can_improve'},
            {'type': 'music', 'title': 'Lofi Coding Radio', 'link': 'https://www.youtube.com/watch?v=jfKfPfyJRdk'}
        ],
        'follow_ups': ["Want a confidence boost?", "Let's tackle this together!"]
    },
    'projects': {
        'keywords': ["project", "build", "portfolio", "idea", "app", "website", "create"],
        'templates': [
            "Building projects is the best way to learn! For your goal in {career}, try building a **Task Manager App** or a **Weather Dashboard**.",
            "For your portfolio, try building a **Full-Stack Application**. It demonstrates database design, authentication, and UI skills.",
            "Start with a **Personal Blog** or a **Specialized Tool** in {career}. It's a great way to showcase your {skills} skills."
        ],
        'resources': [
            {'type': 'repo', 'title': 'Project Ideas Collection', 'link': 'https://github.com/florinpop17/app-ideas'},
            {'type': 'tool', 'title': 'GitHub Pages', 'link': 'https://pages.github.com/'}
        ],
        'follow_ups': ["Need more project ideas?", "Want to know which tech stack to use?"]
    },
    'interview_prep': {
        'keywords': ["interview", "job", "hiring", "question", "prepare", "test", "coding round"],
        'templates': [
            "Tech interviews for **{career}** usually cover Algorithms, System Design, and Behavioral skills. Start practicing one coding problem a day.",
            "Don't forget the **STAR Method** for behavioral questions. It keeps your answers structured and professional.",
            "Mock interviews are crucial. Try explaining your code out loud as you write it—communication is as important as the solution."
        ],
        'resources': [
            {'type': 'practice', 'title': 'LeetCode Top Interview Questions', 'link': 'https://leetcode.com/explore/interview/card/top-interview-questions-easy/'},
            {'type': 'tool', 'title': 'Pramp (Mock Interviews)', 'link': 'https://www.pramp.com/'}
        ],
        'follow_ups': ["Want common interview questions?", "Need tips for your technical round?"]
    },
    'general': {
        'keywords': [],
        'templates': [
            "That's a great question! I'm here to help you progress toward **{career}** by optimizing your {stage} level learning.",
            "I'm listening. Are you looking for resources, advice, or just a quick explanation for your {career} path?"
        ],
        'resources': [
            {'type': 'guide', 'title': 'Effective Learning Strategies', 'link': 'https://www.coursera.org/articles/study-habits'},
            {'type': 'tool', 'title': 'Pomodoro Timer', 'link': 'https://pomofocus.io/'}
        ],
        'follow_ups': ["Any other questions?", "How can I help further?"]
    }
}

# ============ KNOWLEDGE BASE ============
KNOWLEDGE_BASE = {
    'python': {
        'definition': 'A high-level, interpreted programming language known for its simplicity and readability.',
        'relevance': 'Essential for Backend, Data Science, and AI roles.'
    },
    'data structures': {
        'definition': 'Ways to organize and store data efficiently, like arrays, linked lists, and trees.',
        'relevance': 'The backbone of efficient software and a key interview topic.'
    },
    'machine learning': {
        'definition': 'A branch of AI that allows systems to learn and improve from experience without being explicitly programmed.',
        'relevance': 'Core for Data Science and modern intelligent applications.'
    }
}

# ============ HELPER FUNCTIONS ============
def extract_user_context(context_data: Any) -> Dict[str, Any]:
    """Extract and structure user context with validation"""
    if isinstance(context_data, str):
        try:
            context_data = json.loads(context_data)
        except json.JSONDecodeError:
            logger.warning("Failed to decode context_data string as JSON.")
            context_data = {}
            
    if not isinstance(context_data, dict):
        context_data = {}

    return {
        'skills': list(context_data.get('skills', [])),
        'interests': list(context_data.get('interests', [])),
        'career_prediction': str(context_data.get('careerPrediction', 'Software Engineering')),
        'confidence_score': float(f"{float(context_data.get('confidenceScore', 0.85)) * 100:.1f}"),
        'learning_stage': str(context_data.get('learningStage', 'beginner')).lower(),
        'completed_topics': list(context_data.get('completedTopics', [])),
        'avg_accuracy': float(context_data.get('avgAccuracy', 0.0))
    }

def get_skill_recommendations(learning_stage: str, completed_topics: List[str], accuracy: float) -> List[str]:
    """Get next skill recommendations based on progress"""
    recommendations = {
        'beginner': ['Python Basics', 'Data Structures', 'Git Fundamentals'],
        'intermediate': ['Advanced OOP', 'Database Design', 'API Development'],
        'advanced': ['System Design', 'ML Implementation', 'Performance Optimization']
    }
    
    rec_list = recommendations.get(learning_stage, recommendations['beginner'])
    next_skills = [s for s in rec_list if s not in completed_topics]
    return next_skills if next_skills else rec_list

def format_response(template: str, **kwargs: Any) -> str:
    """Format template with context variables and fallback for missing keys"""
    try:
        return template.format(**kwargs)
    except KeyError as e:
        missing_key = str(e.args[0])
        logger.warning(f"Missing key '{missing_key}' in response template.")
        return template.replace('{' + missing_key + '}', 'relevant area')
    except Exception as e:
        logger.error(f"Error formatting response: {e}")
        return "I'm here to help with your learning journey."

def build_personalized_response(intent_id: str, context: Dict[str, Any]) -> str:
    """Build context-aware response based on intent"""
    intent_data = INTENT_RESPONSES.get(intent_id, INTENT_RESPONSES['general'])
    templates = intent_data.get('templates', INTENT_RESPONSES['general']['templates'])
    
    next_topics = get_skill_recommendations(
        context['learning_stage'],
        context['completed_topics'],
        context['avg_accuracy']
    )
    
    response_vars = {
        'skills': ', '.join(context['skills'][:2]) if context['skills'] else 'technical',
        'interests': ', '.join(context['interests'][:2]) if context['interests'] else 'tech',
        'career': context['career_prediction'],
        'confidence': context['confidence_score'],
        'stage': context['learning_stage'],
        'accuracy': context['avg_accuracy'],
        'completed': len(context['completed_topics']),
        'next_topic': next_topics[0] if next_topics else 'Advanced Concepts'
    }
    
    template = str(random.choice(templates))
    return format_response(template, **response_vars)

# ============ MAIN CHATBOT ENDPOINT ============
@chatbot_bp.route('/ask', methods=['POST'])
def ask():
    """Enhanced chatbot endpoint with intent recognition and context awareness"""
    payload = request.json or {}
    question = str(payload.get('question', '')).strip().lower()
    provided_intent = payload.get('intent', 'general')
    context_data = payload.get('context', {})
    
    if not question:
        return jsonify({
            'response': "Hi! I'm your AI academic mentor. How can I help you today?",
            'intent': 'greeting',
            'suggested_resources': [],
            'related_topics': ['Getting Started', 'Career Planning'],
            'timestamp': datetime.now().isoformat()
        }), 200

    if len(question) > 500:
        return jsonify({
            'error': "Question is too long. Please keep it under 500 characters.",
            'timestamp': datetime.now().isoformat()
        }), 400

    # Extract context
    context = extract_user_context(context_data)
    
    # 1. Intent Recognition
    matched_intent = provided_intent
    if matched_intent == 'general' or not matched_intent:
        max_score = 0
        for i_id, i_data in INTENT_RESPONSES.items():
            keywords = cast(List[str], i_data.get('keywords', []))
            score = sum(1 for kw in keywords if kw in question)
            if score > max_score:
                max_score = score
                matched_intent = i_id

    # 2. Knowledge Base Lookup
    knowledge_answer = None
    for key, data in KNOWLEDGE_BASE.items():
        if key in question:
            knowledge_answer = f"**{key.title()}** is defined as {data['definition']} {data['relevance']}"
            break

    # 3. Response Generation (Try Gemini first, fallback to library)
    gemini_response = None
    if not knowledge_answer:
        # Construct a prompt with context
        prompt = f"""
        You are SkillFusion AI, an intelligent academic mentor. 
        User Context:
        - Learning Stage: {context['learning_stage']}
        - Career Goal: {context['career_prediction']}
        - Skills: {', '.join(context['skills']) if context['skills'] else 'None listed'}
        - Completed Topics: {', '.join(context['completed_topics']) if context['completed_topics'] else 'None yet'}
        
        Question: {question}
        
        Provide a helpful, professional, and encouraging mentor response. 
        Keep it concise and relevant to their career goals.
        """
        gemini_response = _call_gemini(prompt)

    if knowledge_answer and random.random() > 0.3: # Mix knowledge with personalized advice
        response_text = knowledge_answer
        intent_id = 'knowledge_inquiry'
    elif gemini_response:
        response_text = gemini_response
        intent_id = matched_intent
    else:
        response_text = build_personalized_response(matched_intent, context)
        intent_id = matched_intent

    # 4. Resources and Topics
    intent_data = INTENT_RESPONSES.get(intent_id, INTENT_RESPONSES['general'])
    resources = intent_data.get('resources', [])
    related_topics = [kw.title() for kw in intent_data.get('keywords', [])[:3]]
    if not related_topics:
        related_topics = ['Career Guidance', 'Learning Plans']

    return jsonify({
        'response': response_text,
        'intent': intent_id,
        'suggested_resources': resources,
        'related_topics': related_topics,
        'context_relevance': True,
        'timestamp': datetime.now().isoformat()
    })



# ============ CONVERSATION HISTORY ENDPOINT ============
@chatbot_bp.route('/history/<username>', methods=['GET'])
def get_conversation_history(username):
    """Retrieve saved conversation history"""
    # TODO: Fetch from database instead of localStorage
    return jsonify({
        'status': 'success',
        'message': 'Conversation history feature enabled on frontend (stored in localStorage)'
    })

@chatbot_bp.route('/clear/<username>', methods=['POST'])
def clear_history(username):
    """Clear conversation history"""
    # TODO: Delete from database
    return jsonify({
        'status': 'success',
        'message': 'Conversation history cleared (call from frontend)'
    })
