import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

from app import app, db, User

with app.app_context():
    students = User.query.filter_by(role='student').all()
    print(f"Total students: {len(students)}")
    for s in students:
        print(f"Student: {s.username}")
