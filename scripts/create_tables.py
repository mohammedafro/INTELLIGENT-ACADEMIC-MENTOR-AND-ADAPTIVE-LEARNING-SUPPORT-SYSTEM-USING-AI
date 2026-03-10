import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

from app import app, db, Attendance

with app.app_context():
    db.create_all()
    print("Database tables created.")
