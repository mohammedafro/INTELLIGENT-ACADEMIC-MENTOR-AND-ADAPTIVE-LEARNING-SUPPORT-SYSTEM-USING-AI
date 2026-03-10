import requests
def test_ping():
    # run backend before testing
    r = requests.get('http://localhost:5000/api/ping')
    assert r.status_code == 200
