import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / 'backend'
sys.path.insert(0, str(backend_dir))

from app import app, db, User, StudentProfile, LearningAnalytics
from werkzeug.security import generate_password_hash

def create_student(username, email):
    with app.app_context():
        user = User.query.filter_by(username=username).first()
        if user:
            print(f"User {username} already exists (role={user.role}).")
            return

        new_user = User(
            username=username,
            email=email,
            password_hash=generate_password_hash('password123'),
            role='student'
        )
        db.session.add(new_user)
        db.session.commit()
        
        # Create profile and analytics
        profile = StudentProfile(user_id=new_user.id)
        analytics = LearningAnalytics(user_id=new_user.id)
        
        db.session.add(profile)
        db.session.add(analytics)
        db.session.commit()
        print(f"Created student: {username}")

if __name__ == '__main__':
    create_student('Alice Smith', 'alice@example.com')
    create_student('Bob Jones', 'bob@example.com')
    create_student('Charlie Brown', 'charlie@example.com')
