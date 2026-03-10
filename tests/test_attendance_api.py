import requests
import urllib.parse

base_url = "http://localhost:5000/api/class-attendance"
teacher = "Guruprasanth J"
date = "2026-02-20"

params = {
    'teacher_username': teacher,
    'date': date
}

try:
    print(f"Fetching attendance for {teacher} on {date}...")
    response = requests.get(base_url, params=params)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        students = data.get('attendance', [])
        print(f"Found {len(students)} students.")
        for s in students:
            print(s)
    else:
        print(f"Error: {response.text}")

    print("\nProbing /api/ping...") 
    # Assuming there is a ping or just try root
    try:
        resp = requests.get("http://localhost:5000/api/tests/available") # Existing endpoint
        print(f"Tests Endpoint Status: {resp.status_code}")
    except:
        pass
        
    print("\nProbing /api/attendance/testuser...")
    print("\nTexting POST /api/class-attendance...")
    payload = {
        'teacher_username': teacher,
        'date': date,
        'records': [
            {'student_id': 7, 'status': 'present'},
            {'student_id': 8, 'status': 'absent'}
        ]
    }
    resp = requests.post(base_url, json=payload)
    print(f"Save Status: {resp.status_code}")
    print(f"Response: {resp.text}")

except Exception as e:
    print(f"Exception: {e}")
