import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

from app import app, db, User
from sqlalchemy import inspect

with app.app_context():
    inspector = inspect(db.engine)
    columns = [c['name'] for c in inspector.get_columns('user')]
    print(f"User columns: {columns}")
    
    if 'role' not in columns:
        print("CRITICAL: 'role' column missing in User table!")
        # We might need to migrate manually
    
    users = User.query.all()
    with open('users.txt', 'w', encoding='utf-8') as f:
        f.write(f"User columns: {columns}\n")
        f.write(f"Total users: {len(users)}\n")
        for u in users:
            # Handle case where role might not exist on the object if mapping is wrong
            role = getattr(u, 'role', 'N/A')
            f.write(f"ID: {u.id}, Username: '{u.username}', Role: '{role}', Email: '{u.email}'\n")

    print("Inspection complete. See users.txt")
