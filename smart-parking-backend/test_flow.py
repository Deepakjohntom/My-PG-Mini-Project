import requests
import json

base_url = "http://127.0.0.1:8000"

# Signup a test user
signup_payload = {
    "email": "testagent@example.com",
    "password": "password123",
    "role": "user",
    "name": "Test Agent"
}

try:
    print(f"Testing signup for {signup_payload['email']}...")
    signup_res = requests.post(f"{base_url}/signup", json=signup_payload)
    print(f"Signup Status: {signup_res.status_code}")
    print(f"Signup Response: {signup_res.text}")

    if signup_res.status_code == 200 or "already registered" in signup_res.text:
        # Login with the test user
        login_payload = {
            "email": "testagent@example.com",
            "password": "password123"
        }
        print(f"\nTesting login for {login_payload['email']}...")
        login_res = requests.post(f"{base_url}/login", json=login_payload)
        print(f"Login Status: {login_res.status_code}")
        print(f"Login Response: {login_res.text}")
except Exception as e:
    print(f"Error: {e}")
