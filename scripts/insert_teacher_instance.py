import sqlite3
import datetime
from werkzeug.security import generate_password_hash

DB_PATH = 'instance/skillfusion.db' 

try:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    username = "Guruprasanth J"
    email = "gurugpzone@gmail.com"
    role = "teacher"
    password_hash = generate_password_hash('password123')
    created_at = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    cursor.execute("SELECT id FROM user WHERE username = ?", (username,))
    if cursor.fetchone():
        print(f"User {username} already exists.")
    else:
        cursor.execute("""
            INSERT INTO user (username, email, password_hash, role, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (username, email, password_hash, role, created_at))
        print(f"Inserted teacher {username}.")
        
    conn.commit()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
