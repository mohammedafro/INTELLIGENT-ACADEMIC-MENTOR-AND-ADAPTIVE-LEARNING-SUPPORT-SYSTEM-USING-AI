import requests
import json

BASE_URL = "http://localhost:5000"

# Test registration
print("Testing registration...")
register_data = {
    "username": "student1",
    "email": "student@test.com",
    "password": "test123",
    "role": "student"
}

try:
    response = requests.post(f"{BASE_URL}/api/auth/register", json=register_data)
    print(f"Registration Status: {response.status_code}")
    print(f"Registration Response: {response.json()}")
    print()
except Exception as e:
    print(f"Registration Error: {e}")
    print()

# Test login
print("Testing login...")
login_data = {
    "username": "student1",
    "password": "test123"
}

try:
    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    print(f"Login Status: {response.status_code}")
    print(f"Login Response: {response.json()}")
except Exception as e:
    print(f"Login Error: {e}")
