# pyre-ignore-all-errors
# type: ignore
# flake8: noqa
# pyright: ignore
# pylint: skip-file
"""
ai_services.py
Centralized Google Gemini AI helper functions for the Intelligent Academic Mentor backend.
All functions return structured Python dicts ready to be returned as JSON.
"""
import os
import json
import logging
import re
from typing import Dict, List, Any, Optional, cast
from dotenv import load_dotenv  # type: ignore

# Load explicitly from the backend directory to ensure the Gemini API key is found
env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env')
load_dotenv(dotenv_path=env_path)

logger = logging.getLogger(__name__)

# ─── Gemini Setup ────────────────────────────────────────────────────────────
try:
    import google.generativeai as genai  # type: ignore
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    if GEMINI_API_KEY:
        genai.configure(api_key=GEMINI_API_KEY)
        _gemini_model = genai.GenerativeModel("gemini-2.5-flash")
        logger.info("[ai_services] Gemini configured OK")
    else:
        _gemini_model = None
        logger.warning("[ai_services] GEMINI_API_KEY not set")
except Exception as e:
    _gemini_model = None
    logger.error(f"[ai_services] Gemini init failed: {e}")


def _call_gemini(prompt: str) -> Optional[str]:
    """Low-level Gemini call. Returns text or None on failure."""
    if not _gemini_model:
        return None
    try:
        response = _gemini_model.generate_content(prompt)
        return response.text if response and response.text else None
    except Exception as e:
        logger.error(f"[ai_services] Gemini call failed: {e}")
        return None


def _parse_json_from_text(text: str) -> Optional[Any]:
    """Extract the first JSON object/array from a Gemini text response."""
    try:
        # Try direct parse first
        return json.loads(text)
    except Exception:
        pass
    # Try to extract JSON block from markdown
    match = re.search(r"```(?:json)?\s*([\s\S]+?)```", text)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            pass
    # Try to find raw JSON object
    match = re.search(r"(\{[\s\S]+\}|\[[\s\S]+\])", text)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            pass
    return None


# ─── 1. Essay Evaluation ─────────────────────────────────────────────────────

def gemini_evaluate_essay(essay_text: str, username: str = "student") -> Dict[str, Any]:
    """
    Use Gemini to evaluate an essay and return structured scores + feedback.
    Returns a dict with: overall_score, grammar_score, coherence_score,
    vocabulary_score, feedback {strengths, improvements}, suggestions.
    """
    prompt = f"""
You are an expert academic writing evaluator. Evaluate the following essay written by a student named {username}.

Essay:
\"\"\"{essay_text}\"\"\"

Return a JSON object with exactly this structure (no extra keys):
{{
  "overall_score": <integer 0-100>,
  "grammar_score": <integer 0-100>,
  "coherence_score": <integer 0-100>,
  "vocabulary_score": <integer 0-100>,
  "feedback": {{
    "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
    "improvements": ["<area 1>", "<area 2>", "<area 3>"]
  }},
  "suggestions": ["<actionable suggestion 1>", "<actionable suggestion 2>", "<actionable suggestion 3>"]
}}

Be specific and helpful. Scores must reflect genuine quality. Respond ONLY with the JSON object.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, dict):
            # Ensure required keys exist
            parsed.setdefault("overall_score", 70)
            parsed.setdefault("grammar_score", 70)
            parsed.setdefault("coherence_score", 70)
            parsed.setdefault("vocabulary_score", 70)
            parsed.setdefault("feedback", {"strengths": ["Good effort"], "improvements": ["Needs work"]})
            parsed.setdefault("suggestions", ["Review your writing."])
            return parsed

    # Fallback if Gemini fails
    word_count = len(essay_text.split())
    base = min(85, max(30, word_count // 3))
    return {
        "overall_score": base,
        "grammar_score": base + 3,
        "coherence_score": base - 2,
        "vocabulary_score": base + 5,
        "feedback": {
            "strengths": ["Clear main idea", "Adequate length", "Topic engagement"],
            "improvements": ["Add more supporting evidence", "Vary sentence structure", "Strengthen conclusion"]
        },
        "suggestions": [
            "Use specific examples to support your arguments.",
            "Break long paragraphs into shorter, focused ones.",
            "Restate your thesis more clearly in the conclusion."
        ]
    }


# ─── 2. Knowledge Gap Analysis ───────────────────────────────────────────────

def gemini_knowledge_gap_analysis(
    username: str,
    major: str = "Computer Science",
    learning_stage: str = "beginner",
    quiz_history: Optional[List[Dict]] = None
) -> Dict[str, Any]:
    """
    Use Gemini to generate a personalized knowledge gap analysis.
    """
    history_summary = "No prior quiz history available."
    if quiz_history:
        topics_attempted = list({h.get("topic", "") for h in quiz_history if h.get("topic")})
        avg_score = sum(h.get("score", 0) for h in quiz_history) / len(quiz_history)
        history_summary = f"Topics attempted: {', '.join(topics_attempted[:8])}. Average score: {avg_score:.1f}%."

    prompt = f"""
You are an AI academic mentor performing a knowledge gap analysis for a student.

Student Profile:
- Name: {username}
- Major/Field: {major}
- Current Level: {learning_stage}
- Learning History: {history_summary}

Generate a comprehensive, personalized knowledge gap analysis. Return ONLY a JSON object:
{{
  "weak_topics": [
    {{
      "topic": "<topic name>",
      "confidence": <integer 0-100>,
      "attempts": <integer>,
      "success_rate": <integer 0-100>,
      "recommendation": "<specific actionable recommendation>"
    }}
  ],
  "strong_topics": [
    {{
      "topic": "<topic name>",
      "confidence": <integer 70-100>,
      "attempts": <integer>,
      "success_rate": <integer 70-100>
    }}
  ],
  "overall_performance": {{
    "average_score": <integer>,
    "topics_mastered": <integer>,
    "topics_in_progress": <integer>,
    "topics_not_started": <integer>
  }},
  "priority_focus": "<one sentence on what to focus on next>"
}}

Include 2-3 weak topics and 2 strong topics relevant to the student's major and level. Be specific and realistic.
Respond ONLY with the JSON object.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, dict) and "weak_topics" in parsed:
            return parsed

    # Fallback
    return {
        "weak_topics": [
            {"topic": "Data Structures", "confidence": 45, "attempts": 8, "success_rate": 50,
             "recommendation": f"Review linked lists, trees and practice on LeetCode - key for {major} students."},
            {"topic": "Algorithms", "confidence": 55, "attempts": 10, "success_rate": 58,
             "recommendation": "Practice dynamic programming and sorting algorithms with timed challenges."}
        ],
        "strong_topics": [
            {"topic": "Programming Basics", "confidence": 88, "attempts": 15, "success_rate": 90},
            {"topic": "Problem Decomposition", "confidence": 80, "attempts": 12, "success_rate": 83}
        ],
        "overall_performance": {
            "average_score": 68, "topics_mastered": 6, "topics_in_progress": 4, "topics_not_started": 14
        },
        "priority_focus": f"As a {learning_stage} in {major}, focus on strengthening data structures fundamentals before moving to advanced algorithms."
    }


# ─── 3. Performance Prediction ───────────────────────────────────────────────

def gemini_predict_performance(
    username: str,
    study_hours: float,
    attendance: float,
    quiz_avg: float,
    major: str = "Computer Science",
    goals: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Use Gemini to generate a rich, narrative performance prediction.
    """
    goal_text = ", ".join(goals) if goals else "achieve academic excellence"

    prompt = f"""
You are an AI academic performance predictor. Analyze this student's data and predict their exam performance.

Student: {username}
Major: {major}
Study Hours per Week: {study_hours}
Attendance (%): {attendance}
Average Quiz Score (%): {quiz_avg}
Goals: {goal_text}

Provide a detailed, data-driven prediction. Return ONLY a JSON object:
{{
  "predicted_exam_score": <float 0-100, based on the data>,
  "confidence": <integer 70-95>,
  "risk_level": "<low | medium | high>",
  "score_breakdown": {{
    "study_contribution": <float>,
    "attendance_contribution": <float>,
    "quiz_contribution": <float>
  }},
  "recommendations": ["<specific rec 1>", "<specific rec 2>", "<specific rec 3>"],
  "insights": {{
    "study_hours_impact": "<brief analysis>",
    "attendance_impact": "<brief analysis>",
    "practice_impact": "<brief analysis>"
  }},
  "motivational_message": "<a one-sentence motivational message personalized to this student>"
}}

Be accurate: a student with low study hours, poor attendance and low quiz scores should get a lower prediction.
Respond ONLY with the JSON object.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, dict) and "predicted_exam_score" in parsed:
            return parsed

    # Fallback with simple formula
    predicted = min(100, max(0, (study_hours * 0.3) + (attendance * 0.3) + (quiz_avg * 0.4)))
    return {
        "predicted_exam_score": round(predicted, 2),
        "confidence": 82,
        "risk_level": "low" if predicted >= 70 else "medium" if predicted >= 50 else "high",
        "score_breakdown": {
            "study_contribution": round(study_hours * 0.3, 1),
            "attendance_contribution": round(attendance * 0.3, 1),
            "quiz_contribution": round(quiz_avg * 0.4, 1)
        },
        "recommendations": [
            f"{'Increase study hours to at least 25/week' if study_hours < 25 else 'Maintain your study routine — it is working well!'}",
            "Review knowledge gaps identified in your analysis report before the exam.",
            "Take 2-3 full-length mock tests to simulate exam conditions."
        ],
        "insights": {
            "study_hours_impact": "moderate" if study_hours >= 15 else "needs improvement",
            "attendance_impact": "excellent" if attendance >= 85 else "good" if attendance >= 75 else "concerning",
            "practice_impact": "strong" if quiz_avg >= 75 else "needs improvement"
        },
        "motivational_message": f"You're making progress, {username}! Keep up the consistency and you'll hit your target."
    }


# ─── 4. Content Recommendations ──────────────────────────────────────────────

def gemini_content_recommendations(
    topic: str,
    difficulty: str = "beginner",
    career: str = "Software Engineer",
    username: str = "student"
) -> Dict[str, Any]:
    """
    Use Gemini to generate topic-specific, level-appropriate learning resources.
    """
    prompt = f"""
You are an expert learning content curator. Generate personalized learning resources for:

Student: {username}
Topic: {topic}
Difficulty Level: {difficulty}
Career Goal: {career}

Return ONLY a JSON object with real, specific resource recommendations:
{{
  "videos": [
    {{"title": "<specific video title>", "source": "<YouTube/Coursera/Udemy/etc>", "duration": "<duration>", "rating": <float 4.0-5.0>, "url": "<realistic URL>"}},
    {{"title": "<video 2>", "source": "<source>", "duration": "<duration>", "rating": <rating>, "url": "<url>"}}
  ],
  "articles": [
    {{"title": "<specific article title>", "source": "<Medium/Dev.to/Real Python/etc>", "read_time": "<X min>", "url": "<realistic URL>"}},
    {{"title": "<article 2>", "source": "<source>", "read_time": "<X min>", "url": "<url>"}}
  ],
  "practice": [
    {{"title": "<practice resource>", "source": "<LeetCode/HackerRank/etc>", "problems": <integer>, "url": "<url>"}},
    {{"title": "<practice 2>", "source": "<source>", "problems": <integer>, "url": "<url>"}}
  ],
  "books": [
    {{"title": "<book title>", "author": "<real author name>", "pages": <integer>}},
    {{"title": "<book 2>", "author": "<author>", "pages": <integer>}}
  ],
  "ai_insight": "<one paragraph explaining why these resources are specifically recommended for this student's career goal>"
}}

Use REAL, well-known resources. Tailor specifically to '{topic}' at '{difficulty}' level for someone aiming to be a '{career}'.
Respond ONLY with the JSON object.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, dict) and "videos" in parsed:
            return parsed

    # Fallback
    return {
        "videos": [
            {"title": f"{topic} Complete Tutorial for {difficulty.title()} Learners", "source": "YouTube", "duration": "4h", "rating": 4.8, "url": "https://youtube.com"},
            {"title": f"Master {topic} — Full Course", "source": "Coursera", "duration": "6h", "rating": 4.7, "url": "https://coursera.org"}
        ],
        "articles": [
            {"title": f"The Complete Guide to {topic}", "source": "Real Python", "read_time": "12 min", "url": "https://realpython.com"},
            {"title": f"{topic} Best Practices", "source": "Medium", "read_time": "8 min", "url": "https://medium.com"}
        ],
        "practice": [
            {"title": f"{topic} Challenges", "source": "LeetCode", "problems": 50, "url": "https://leetcode.com"},
            {"title": f"Interactive {topic} Exercises", "source": "HackerRank", "problems": 30, "url": "https://hackerrank.com"}
        ],
        "books": [
            {"title": f"Learning {topic}", "author": "O'Reilly Media", "pages": 380},
            {"title": f"{topic} in Practice", "author": "Manning Publications", "pages": 450}
        ],
        "ai_insight": f"These resources are curated for a {difficulty}-level learner aiming to become a {career}. Start with the video tutorials to build a solid foundation in {topic}, then reinforce your understanding with hands-on practice."
    }


# ─── 5. AI-Generated Mock Test Questions ─────────────────────────────────────

def gemini_generate_questions(
    topic: str,
    subject: str = "Computer Science",
    difficulty: str = "Intermediate",
    count: int = 10
) -> List[Dict[str, Any]]:
    """
    Use Gemini to generate count MCQs for the given topic.
    Each question has: id, question, options (list of 4), correct_answer (index 0-3), explanation.
    """
    prompt = f"""
You are an expert exam question generator. Create {count} multiple-choice questions for:

Subject: {subject}
Topic: {topic}
Difficulty: {difficulty}

Each question must test real understanding, not just memorization.

Return ONLY a JSON array:
[
  {{
    "id": 1,
    "question": "<clear, specific question>",
    "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
    "correct_answer": <0-based index of correct option, 0=A, 1=B, 2=C, 3=D>,
    "explanation": "<brief explanation of why the answer is correct>",
    "type": "mcq"
  }},
  ...
]

Make questions progressively more challenging. Ensure all options are plausible. 
Respond ONLY with the JSON array.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, list) and len(parsed) > 0:
            parsed_list = cast(List[Dict[str, Any]], parsed)
            # Re-index and ensure structure
            result = []
            for i, q in enumerate(parsed_list, start=1):
                if i > count:
                    break
                result.append({
                    "id": i,
                    "question": q.get("question", f"Question {i} about {topic}"),
                    "options": q.get("options", ["Option A", "Option B", "Option C", "Option D"]),
                    "correct_answer": q.get("correct_answer", 0),
                    "explanation": q.get("explanation", ""),
                    "type": "mcq"
                })
            return result

    # Fallback: generate basic questions
    fallback_questions = []
    base_q = [
        f"What is the primary purpose of {topic}?",
        f"Which of the following best describes {topic}?",
        f"In the context of {subject}, {topic} is most closely related to:",
        f"What is a key advantage of using {topic}?",
        f"Which scenario would most benefit from {topic}?"
    ]
    for i in range(1, count + 1):
        q_text = base_q[(i - 1) % len(base_q)]
        fallback_questions.append({
            "id": i,
            "question": q_text,
            "options": [
                f"Core functionality and implementation",
                f"Peripheral support features only",
                f"Legacy compatibility layer",
                f"External API integration"
            ],
            "correct_answer": 0,
            "explanation": f"The primary purpose relates to core functionality.",
            "type": "mcq"
        })
    return fallback_questions

def gemini_generate_learning_path(
    subject: str,
    level: str,
    goals: List[str]
) -> List[Dict[str, Any]]:
    """
    Generate 4 weeks of distinct topics for a learning path using Gemini.
    """
    goals_str = ", ".join(goals) if goals else "General mastery"
    prompt = f"""
You are an expert curriculum designer. Create a 4-week learning path for:
Subject: {subject}
Level: {level}
Goals: {goals_str}

Ensure each week covers uniquely progressive topics from fundamentals to advanced concepts.
Return ONLY a JSON array of 4 objects (one for each week):
[
  {{
    "week": 1,
    "title": "Week 1: <Main Theme>",
    "topics": ["Subtopic 1", "Subtopic 2", "Subtopic 3", "Subtopic 4", "Subtopic 5"]
  }},
  ...
]
Respond ONLY with the functional JSON array.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, list) and len(parsed) == 4:
            return cast(List[Dict[str, Any]], parsed)
            
    # Fallback
    return [
       {"week": 1, "title": f"Week 1: Fundamentals of {subject}", "topics": ["Intro", "Setup", "Basics", "Core concepts", "Review"]},
       {"week": 2, "title": f"Week 2: Deep Dive into {subject}", "topics": ["Intermediate topics", "Applications", "Tools", "Practice", "Review"]},
       {"week": 3, "title": f"Week 3: Advanced {subject}", "topics": ["Complex systems", "Architecture", "Best practices", "Optimization", "Review"]},
       {"week": 4, "title": f"Week 4: Mastery & Projects", "topics": ["Capstone project", "Real-world usage", "Troubleshooting", "Portfolio", "Final Review"]}
    ]

def gemini_generate_study_plan_topics(
    subject: str,
    level: str,
    goals: List[str],
    days_count: int
) -> List[str]:
    """
    Generate a distinct list of daily topics for a study planner using Gemini.
    """
    goals_str = ", ".join(goals) if goals else "General mastery"
    prompt = f"""
You are an expert tutor. Create a list of {days_count} unique daily study topics for:
Subject: {subject}
Level: {level}
Goals: {goals_str}

Make the topics logical and progressive over {days_count} days. 
Return ONLY a JSON array of strings:
[
  "Day 1: Topic",
  "Day 2: Topic",
  ...
]
Respond ONLY with the JSON array.
"""
    raw = _call_gemini(prompt)
    if raw:
        parsed = _parse_json_from_text(raw)
        if parsed and isinstance(parsed, list) and len(parsed) > 0:
            parsed_list = cast(List[str], parsed)
            # Ensure we return at least days_count items even if we have to loop 
            result = parsed_list.copy()
            while len(result) < days_count:
                result.extend(parsed_list)
            return [result[i] for i in range(days_count)]
            
    # Fallback
    return [f"General Study of {subject} - Day {i+1}" for i in range(days_count)]
