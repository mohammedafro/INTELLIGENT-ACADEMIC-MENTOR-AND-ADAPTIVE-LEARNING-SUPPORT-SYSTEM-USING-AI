import json
import os
import traceback
from datetime import datetime
from pathlib import Path
from app import app, db
from db_models import User, StudentProfile, LearningAnalytics

BACKEND_DIR = Path(__file__).resolve().parent
USERS_JSON_PATH = BACKEND_DIR / 'data' / 'users.json'

def migrate_users():
    try:
        print("Starting migration process...")
        if not USERS_JSON_PATH.exists():
            print("No users.json found. Skipping migration.")
            return

        print(f"Reading data from {USERS_JSON_PATH}...")
        
        try:
            with open(USERS_JSON_PATH, 'r', encoding='utf-8') as f:
                users_data = json.load(f)
        except Exception as e:
            print(f"Error reading JSON: {e}")
            return

        print("Initializing database...")
        with app.app_context():
            # Create tables if they don't exist
            db.create_all()
            print("Database tables ensured.")
            
            count = 0
            success_count = 0
            fail_count = 0
            
            for username, data in users_data.items():
                try:
                    # Check if user exists
                    existing = User.query.filter_by(username=username).first()
                    
                    # Handle missing fields
                    user_username = data.get('username') or username
                    
                    if existing:
                        print(f"User {user_username} already exists. Skipping.")
                        continue
                        
                    print(f"Migrating user: {username}")
                    
                    user_email = data.get('email')
                    if not user_email:
                        # User key might be the email
                        if '@' in username:
                            user_email = username
                            # If username was used as key/email, we might need a username.
                            # Use name if available, or part of email
                            if user_username == user_email:
                                 user_username = data.get('name', user_email.split('@')[0])
                        else:
                             user_email = f"{user_username}@example.com"

                    # Parse date safely
                    created_at = None
                    if data.get('created_at'):
                        try:
                            created_at = datetime.fromisoformat(data.get('created_at'))
                        except:
                            created_at = datetime.utcnow()

                    # Create User
                    new_user = User(
                        username=user_username,
                        email=user_email,
                        password_hash=data.get('password_hash', 'invalid_hash'),
                        role=data.get('role', 'student'),
                        created_at=created_at
                    )
                    
                    # Create Profile
                    profile_data = data.get('profile', {})
                    new_profile = StudentProfile(
                        user=new_user,
                        learning_style=profile_data.get('learning_style'),
                        current_semester=profile_data.get('current_semester'),
                        major=profile_data.get('major')
                    )
                    # Set properties directly
                    new_profile.interests = profile_data.get('interests', [])
                    new_profile.goals = profile_data.get('goals', [])
                    
                    # Create Analytics
                    analytics_data = data.get('progress', {})
                    new_analytics = LearningAnalytics(
                        user=new_user
                    )
                    new_analytics.progress = analytics_data
                    
                    db.session.add(new_user)
                    db.session.add(new_profile)
                    db.session.add(new_analytics)
                    count += 1
                    
                    # Commit every 10 users to check for errors early? or batch.
                    # Let's batch commit at end, but if error, rollback.
                except Exception as e:
                    print(f"FAILED to process user {username}: {e}")
                    fail_count += 1

            try:
                db.session.commit()
                print(f"Successfully committed {count} users to database.")
            except Exception as e:
                db.session.rollback()
                print(f"CRITICAL: Failed to commit transaction: {e}")
                traceback.print_exc()

    except Exception as ie:
        traceback.print_exc()
        print(f"Global Migration Failure: {ie}")

if __name__ == '__main__':
    migrate_users()
