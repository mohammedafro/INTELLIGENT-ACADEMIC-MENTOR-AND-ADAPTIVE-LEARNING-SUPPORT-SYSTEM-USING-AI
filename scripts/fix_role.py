import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

from app import app, db, User

with app.app_context():
    # Update 'Guruprasanth J' to teacher
    user = User.query.filter_by(username='Guruprasanth J').first()
    if user:
        user.role = 'teacher'
        db.session.commit()
        print(f"Updated {user.username} to role: {user.role}")
    else:
        print("User 'Guruprasanth J' not found")
        
    # Also update 'testuser' to teacher for testing
    test_user = User.query.filter_by(username='testuser').first()
    if test_user:
        test_user.role = 'teacher'
        db.session.commit()
        print(f"Updated {test_user.username} to role: {test_user.role}")
