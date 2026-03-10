import sqlite3
import datetime

DB_PATH = 'instance/skillfusion.db' 

# PBKDF2 SHA256 matches werkzeug default (simplified, hopefully compatible enough or just unusable login which is fine for attendance view)
# Actually, I should use werkzeug to generate hash if possible, but I want to avoid imports from app if they cause issues.
# I'll try to import JUST werkzeug.
from werkzeug.security import generate_password_hash

try:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    students = [
        ('Student One', 'student1@test.com', 'student'),
        ('Student Two', 'student2@test.com', 'student'),
        ('Student Three', 'student3@test.com', 'student')
    ]
    
    password_hash = generate_password_hash('password123')
    created_at = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    for name, email, role in students:
        # Check if exists
        cursor.execute("SELECT id FROM user WHERE username = ?", (name,))
        if cursor.fetchone():
            print(f"User {name} already exists.")
            continue
            
        cursor.execute("""
            INSERT INTO user (username, email, password_hash, role, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (name, email, password_hash, role, created_at))
        
        user_id = cursor.lastrowid
        print(f"Inserted {name} with ID {user_id}")
        
        # Skip Profile and Analytics for now to avoid schema mismatch
        # The app handles missing profile gracefully in to_dict()
        # And get_daily_attendance only needs user table.

    conn.commit()
    print("Students inserted successfully.")
    conn.close()

except Exception as e:
    print(f"Error: {e}")
