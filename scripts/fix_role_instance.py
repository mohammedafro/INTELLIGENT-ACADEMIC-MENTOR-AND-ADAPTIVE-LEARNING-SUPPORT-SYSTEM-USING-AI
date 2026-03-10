import sqlite3

DB_PATH = 'instance/skillfusion.db' 

try:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    username = "Guruprasanth J"
    cursor.execute("UPDATE user SET role = 'teacher' WHERE username = ?", (username,))
    
    if cursor.rowcount == 0:
        print(f"User {username} not found.")
    else:
        print(f"Updated role for {username} to 'teacher'.")
        
    conn.commit()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
