import mysql.connector
import sys

try:
    db = mysql.connector.connect(
        host="127.0.0.1",
        user="root",
        password="",
        database="smart_park"
    )
    print("Database connection successful!")
    db.close()
except mysql.connector.Error as err:
    print(f"Error: {err}")
    sys.exit(1)
