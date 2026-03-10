from datetime import datetime
from extensions import db
import json

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='student')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    profile = db.relationship('StudentProfile', backref='user', uselist=False, cascade="all, delete-orphan")
    analytics = db.relationship('LearningAnalytics', backref='user', uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'profile': self.profile.to_dict() if self.profile else {}
        }

class StudentProfile(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    learning_style = db.Column(db.String(50), nullable=True)
    current_semester = db.Column(db.String(20), nullable=True)
    major = db.Column(db.String(100), nullable=True)
    
    # Storing lists as JSON strings
    _interests = db.Column('interests', db.Text, default='[]')
    _goals = db.Column('goals', db.Text, default='[]')
    _study_plan = db.Column('study_plan', db.Text, default='{}')
    difficulty_manager_state = db.Column(db.Integer, default=2) # 0-4 index
    current_difficulty = db.Column(db.Float, default=0.5)
    difficulty_level_name = db.Column(db.String(20), default='Intermediate')
    
    @property
    def interests(self):
        return json.loads(self._interests or '[]')
    
    @interests.setter
    def interests(self, value):
        self._interests = json.dumps(value)

    @property
    def goals(self):
        return json.loads(self._goals or '[]')
    
    @goals.setter
    def goals(self, value):
        self._goals = json.dumps(value)

    @property
    def study_plan(self):
        return json.loads(self._study_plan or '{}')

    @study_plan.setter
    def study_plan(self, value):
        self._study_plan = json.dumps(value)

    def to_dict(self):
        return {
            'learning_style': self.learning_style,
            'current_semester': self.current_semester,
            'major': self.major,
            'interests': self.interests,
            'goals': self.goals,
            'study_plan': self.study_plan,
            'current_difficulty': self.current_difficulty,
            'difficulty_level': self.difficulty_level_name
        }

class LearningAnalytics(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    # Storing complex structures as JSON
    _progress = db.Column('progress', db.Text, default='{}')
    _history = db.Column('history', db.Text, default='[]')
    
    @property
    def progress(self):
        return json.loads(self._progress or '{}')
    
    @progress.setter
    def progress(self, value):
        self._progress = json.dumps(value)

    @property
    def history(self):
        return json.loads(self._history or '[]')
    
    @history.setter
    def history(self, value):
        self._history = json.dumps(value)

    def to_dict(self):
        return {
            'progress': self.progress,
            'history': self.history
        }

class SpacedRepetitionCard(db.Model):
    id = db.Column(db.String(36), primary_key=True)  # UUID
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    topic = db.Column(db.String(100), nullable=False)
    interval = db.Column(db.Float, default=1.0)
    ease_factor = db.Column(db.Float, default=2.5)
    next_review = db.Column(db.DateTime, nullable=False)
    review_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'content': self.content,
            'topic': self.topic,
            'interval': self.interval,
            'ease_factor': self.ease_factor,
            'next_review': self.next_review.isoformat(),
            'review_count': self.review_count,
            'created_at': self.created_at.isoformat()
        }

class Assignment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    subject = db.Column(db.String(100), nullable=False)
    deadline = db.Column(db.DateTime, nullable=False)
    max_points = db.Column(db.Integer, default=100)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    teacher_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    submissions = db.relationship('Submission', backref='assignment', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'subject': self.subject,
            'deadline': self.deadline.isoformat(),
            'max_points': self.max_points,
            'teacher_id': self.teacher_id,
            'created_at': self.created_at.isoformat()
        }

class Submission(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    assignment_id = db.Column(db.Integer, db.ForeignKey('assignment.id'), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    content = db.Column(db.Text, nullable=True) # Text submission or file path
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    grade = db.Column(db.Float, nullable=True)
    feedback = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), default='pending') # pending, graded

    student = db.relationship('User', backref='submissions')

    def to_dict(self):
        return {
            'id': self.id,
            'assignment_id': self.assignment_id,
            'student_id': self.student_id,
            'student_name': self.student.username,
            'content': self.content,
            'submitted_at': self.submitted_at.isoformat(),
            'grade': self.grade,
            'feedback': self.feedback,
            'status': self.status
        }

class Announcement(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    posted_at = db.Column(db.DateTime, default=datetime.utcnow)
    teacher_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    teacher = db.relationship('User', backref='announcements')

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'posted_at': self.posted_at.isoformat(),
            'teacher_name': self.teacher.username
        }

class Attendance(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False, default=datetime.utcnow)
    student_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    status = db.Column(db.String(20), nullable=False) # 'present', 'absent', 'late', 'excused'
    teacher_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)

    student = db.relationship('User', foreign_keys=[student_id], backref='attendance_records')
    teacher = db.relationship('User', foreign_keys=[teacher_id])

    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat(),
            'student_id': self.student_id,
            'student_name': self.student.username,
            'status': self.status,
            'teacher_id': self.teacher_id
        }
