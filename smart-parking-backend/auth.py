from fastapi import APIRouter, HTTPException
import mysql.connector
from database import get_db
import bcrypt

router = APIRouter()

# USER SIGNUP
@router.post("/signup")
def signup(data: dict):
    db = get_db()
    cursor = db.cursor()

    hashed = bcrypt.hashpw(
        data["password"].encode(),
        bcrypt.gensalt()
    ).decode()

    role = data.get("role", "user")

    try:
        if role == "admin":
            cursor.execute(
                "INSERT INTO admins (email, password) VALUES (%s,%s)",
                (data["email"], hashed)
            )
        else:
            # Default to user
            name = data.get("name", "User")
            cursor.execute(
                "INSERT INTO users (name, email, password) VALUES (%s,%s,%s)",
                (name, data["email"], hashed)
            )
        
        db.commit()
        return {"success": True, "role": role, "user": {"email": data["email"]}}
    except mysql.connector.Error as e:
        if e.errno == 1062:
            raise HTTPException(400, "Email already registered. Please login.")
        print(f"Database error: {e}")
        raise HTTPException(400, f"Database error: {str(e)}")
    except Exception as e:
        print(f"Signup error: {e}")
        raise HTTPException(400, f"Signup failed: {str(e)}")
    finally:
        cursor.close()
        db.close()


# LOGIN (USER OR ADMIN)
@router.post("/login")
def login(data: dict):
    db = get_db()
    cursor = db.cursor(dictionary=True)

    try:
        # check admin
        cursor.execute(
            "SELECT * FROM admins WHERE email=%s",
            (data["email"],)
        )
        admin = cursor.fetchone()

        if admin and bcrypt.checkpw(
            data["password"].encode(),
            admin["password"].encode()
        ):
            return {"role": "admin"}

        # check user
        cursor.execute(
            "SELECT * FROM users WHERE email=%s",
            (data["email"],)
        )
        user = cursor.fetchone()

        if user and bcrypt.checkpw(
            data["password"].encode(),
            user["password"].encode()
        ):
            return {"role": "user", "user": user}

        raise HTTPException(401, "Invalid credentials")
    finally:
        cursor.close()
        db.close()