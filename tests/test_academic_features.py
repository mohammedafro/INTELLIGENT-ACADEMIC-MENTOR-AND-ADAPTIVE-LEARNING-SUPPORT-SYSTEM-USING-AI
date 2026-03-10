"""
Test all Academic Mentor AI Features
Tests 15+ intelligent learning support features
"""
import requests
import json

BASE_URL = "http://localhost:5000"

def print_result(title, status_code, response):
    """Print formatted test results"""
    status = "✅" if 200 <= status_code < 300 else "❌"
    print(f"\n{status} {title}")
    print(f"   Status: {status_code}")
    print(f"   Response: {json.dumps(response, indent=2)[:200]}...")

def test_academic_features():
    """Test all academic mentor features"""
    
    print("🎓 TESTING INTELLIGENT ACADEMIC MENTOR SYSTEM")
    print("=" * 60)
    
    # 1. Health Check
    print("\n1️⃣ Testing API Health Check...")
    try:
        response = requests.get(f"{BASE_URL}/api/ping")
        print_result("API Health Check", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Health Check Failed: {e}")
    
    # 2. User Registration
    print("\n2️⃣ Testing User Registration (Username-based)...")
    try:
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": "testStudent",
            "email": "test@student.com",
            "password": "test123",
            "role": "student"
        })
        print_result("User Registration", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Registration Failed: {e}")
    
    # 3. User Login
    print("\n3️⃣ Testing User Login...")
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "testStudent",
            "password": "test123"
        })
        print_result("User Login", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Login Failed: {e}")
    
    # 4. Personalized Learning Path Generation
    print("\n4️⃣ Testing AI Learning Path Generation...")
    try:
        response = requests.post(f"{BASE_URL}/api/learning-path/generate", json={
            "username": "testStudent",
            "subject": "Python Programming",
            "current_level": "beginner",
            "goals": ["Master Python", "Build Projects"]
        })
        print_result("Learning Path Generation", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Learning Path Failed: {e}")
    
    # 5. Adaptive Assessment
    print("\n5️⃣ Testing Adaptive Assessment System...")
    try:
        # Start assessment
        response = requests.post(f"{BASE_URL}/api/assessment/start", json={
            "username": "testStudent",
            "topic": "Python Basics"
        })
        result = response.json()
        print_result("Start Adaptive Assessment", response.status_code, result)
        
        if 'session_id' in result:
            # Submit an answer
            response2 = requests.post(f"{BASE_URL}/api/assessment/submit-answer", json={
                "session_id": result['session_id'],
                "question_id": result['question']['id'],
                "selected_answer": 1
            })
            print_result("Submit Answer (Adaptive)", response2.status_code, response2.json())
    except Exception as e:
        print(f"❌ Adaptive Assessment Failed: {e}")
    
    # 6. Knowledge Gap Analysis
    print("\n6️⃣ Testing Knowledge Gap Analysis...")
    try:
        response = requests.get(f"{BASE_URL}/api/analysis/knowledge-gaps/testStudent")
        print_result("Knowledge Gap Analysis", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Knowledge Gap Analysis Failed: {e}")
    
    # 7. Performance Prediction
    print("\n7️⃣ Testing Performance Prediction (ML Model)...")
    try:
        response = requests.post(f"{BASE_URL}/api/predict/performance", json={
            "username": "testStudent",
            "study_hours": 25,
            "attendance": 85,
            "quiz_average": 75
        })
        print_result("Performance Prediction", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Performance Prediction Failed: {e}")
    
    # 8. Content Recommendations
    print("\n8️⃣ Testing AI Content Recommendations...")
    try:
        response = requests.get(f"{BASE_URL}/api/recommendations/testStudent?topic=Python&difficulty=beginner")
        print_result("Content Recommendations", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Content Recommendations Failed: {e}")
    
    # 9. Progress Tracking
    print("\n9️⃣ Testing Progress Tracking...")
    try:
        response = requests.get(f"{BASE_URL}/api/progress/testStudent")
        print_result("Progress Tracking", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Progress Tracking Failed: {e}")
    
    # 10. AI Chatbot
    print("\n🔟 Testing AI Chatbot (Doubt Resolution)...")
    try:
        response = requests.post(f"{BASE_URL}/api/chatbot/ask", json={
            "question": "What is Python?",
            "context": "general"
        })
        print_result("AI Chatbot", response.status_code, response.json())
    except Exception as e:
        print(f"❌ AI Chatbot Failed: {e}")
    
    # 11. Gamification Features
    print("\n1️⃣1️⃣ Testing Gamification (Achievements & Badges)...")
    try:
        response = requests.get(f"{BASE_URL}/api/gamification/testStudent/achievements")
        print_result("Gamification System", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Gamification Failed: {e}")
    
    # 12. Study Planner
    print("\n1️⃣2️⃣ Testing AI Study Planner...")
    try:
        response = requests.post(f"{BASE_URL}/api/planner/generate", json={
            "username": "testStudent",
            "hours_per_day": 3,
            "exam_date": "2025-02-15",
            "subjects": ["Python", "Data Structures"]
        })
        print_result("AI Study Planner", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Study Planner Failed: {e}")
    
    # 13. Teacher Analytics
    print("\n1️⃣3️⃣ Testing Teacher Dashboard Analytics...")
    try:
        response = requests.get(f"{BASE_URL}/api/teacher/analytics")
        print_result("Teacher Analytics", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Teacher Analytics Failed: {e}")
    
    # 14. Student Profile
    print("\n1️⃣4️⃣ Testing Student Profile Management...")
    try:
        response = requests.get(f"{BASE_URL}/api/profile/testStudent")
        print_result("Get Student Profile", response.status_code, response.json())
    except Exception as e:
        print(f"❌ Profile Management Failed: {e}")
    
    print("\n" + "=" * 60)
    print("🎉 ACADEMIC MENTOR FEATURE TESTING COMPLETE!")
    print("=" * 60)

if __name__ == "__main__":
    print("\n⏳ Waiting 5 seconds for backend to fully start...")
    import time
    time.sleep(5)
    test_academic_features()
