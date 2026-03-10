from app import app, db, User, StudentProfile, LearningAnalytics
from werkzeug.security import generate_password_hash

def create_student(username, email):
    with app.app_context():
        if User.query.filter_by(username=username).first():
            print(f"User {username} already exists.")
            return

        user = User(
            username=username,
            email=email,
            password_hash=generate_password_hash('password123'),
            role='student'
        )
        profile = StudentProfile(user=user)
        analytics = LearningAnalytics(user=user)
        
        db.session.add(user)
        db.session.add(profile)
        db.session.add(analytics)
        db.session.commit()
        print(f"Created student: {username}")

if __name__ == '__main__':
    create_student('Alice Smith', 'alice@example.com')
    create_student('Bob Jones', 'bob@example.com')
    create_student('Charlie Brown', 'charlie@example.com')
