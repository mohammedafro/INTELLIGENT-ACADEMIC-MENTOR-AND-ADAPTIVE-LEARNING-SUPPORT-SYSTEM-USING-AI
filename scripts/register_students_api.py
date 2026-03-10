import requests
import json

BASE_URL = 'http://localhost:5000/api/auth/register'

students = [
    {'username': 'Alice Student', 'email': 'alice@test.com', 'password': 'password123', 'role': 'student'},
    {'username': 'Bob Student', 'email': 'bob@test.com', 'password': 'password123', 'role': 'student'},
    {'username': 'Charlie Student', 'email': 'charlie@test.com', 'password': 'password123', 'role': 'student'}
]

for s in students:
    try:
        response = requests.post(BASE_URL, json=s)
        if response.status_code in [200, 201]:
            print(f"Successfully registered: {s['username']}")
        else:
            print(f"Failed to register {s['username']}: {response.text}")
    except Exception as e:
        print(f"Error registering {s['username']}: {e}")
