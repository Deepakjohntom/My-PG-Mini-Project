import requests
import json

url = "http://127.0.0.1:8000/login"
payload = {
    "email": "deepak@gmail.com",
    "password": "test" # I don't know the real password, but this will test if it reaches the checkpw logic
}

try:
    print(f"Testing login for {payload['email']}...")
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")
