import mysql.connector

try:
    db = mysql.connector.connect(
        host="127.0.0.1",
        user="root",
        password="",
        database="smart_park"
    )
    cursor = db.cursor()
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    print("Tables in 'smart_park':")
    for table in tables:
        print(f"- {table[0]}")
    
    if ('users',) not in tables:
        print("Warning: 'users' table is missing!")
    if ('admins',) not in tables:
        print("Warning: 'admins' table is missing!")
        
    db.close()
except mysql.connector.Error as err:
    print(f"Error: {err}")
