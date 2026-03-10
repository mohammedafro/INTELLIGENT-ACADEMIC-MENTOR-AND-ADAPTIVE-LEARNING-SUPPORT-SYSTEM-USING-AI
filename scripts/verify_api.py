import requests
try:
    response = requests.get('http://127.0.0.1:5000/api/ping', timeout=5)
    print(f"Status: {response.status_code}")
    print(f"Content: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
