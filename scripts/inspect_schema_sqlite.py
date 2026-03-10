import sqlite3

DB_PATH = 'backend/instance/skillfusion.db' 

try:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("PRAGMA table_info(student_profile)")
    columns = cursor.fetchall()
    print("Columns in student_profile:")
    for col in columns:
        print(col)
    conn.close()
except Exception as e:
    print(f"Error: {e}")
