# pyre-ignore-all-errors
# pylint: skip-file
"""
Adaptive Learning Engine
Provides personalized learning plans and content recommendations based on
student learning speed, style, and performance patterns.
"""

import json
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
from enum import Enum
import math


class LearningStyle(Enum):
    """VARK Learning Styles"""
    VISUAL = "visual"
    AUDITORY = "auditory"
    READING_WRITING = "reading_writing"
    KINESTHETIC = "kinesthetic"


class LearningSpeed(Enum):
    """Student learning speed classification"""
    SLOW = "slow"
    MODERATE = "moderate"
    FAST = "fast"


class ProficiencyLevel(Enum):
    """Student proficiency levels"""
    BEGINNER = 1
    INTERMEDIATE = 2
    ADVANCED = 3
    EXPERT = 4


class LearningAnalytics:
    """Tracks student learning patterns and performance"""

    def __init__(self):
        self.learning_history: List[Dict] = []
        self.assessment_scores: List[Dict] = []
        self.topic_mastery: Dict[str, float] = {}
        self.time_spent: Dict[str, int] = {}
        self.learning_style_scores: Dict[str, int] = {}
        self.daily_active_hours: List[float] = []

    def record_activity(
        self,
        topic: str,
        duration_minutes: int,
        completion_rate: float,
        engagement_score: float,
    ):
        """Record learning activity"""
        activity = {
            "timestamp": datetime.now().isoformat(),
            "topic": topic,
            "duration_minutes": duration_minutes,
            "completion_rate": completion_rate,
            "engagement_score": engagement_score,
        }
        self.learning_history.append(activity)

        # Update topic mastery (exponential moving average)
        current_mastery = self.topic_mastery.get(topic, 0)
        alpha = 0.3  # Smoothing factor
        new_mastery = alpha * completion_rate + (1 - alpha) * current_mastery
        self.topic_mastery[topic] = new_mastery

        # Track time spent
        if topic not in self.time_spent:
            self.time_spent[topic] = 0
        self.time_spent[topic] += duration_minutes

    def record_assessment(self, topic: str, score: float, max_score: float):
        """Record assessment results"""
        assessment = {
            "timestamp": datetime.now().isoformat(),
            "topic": topic,
            "score": score,
            "max_score": max_score,
            "percentage": (score / max_score * 100) if max_score > 0 else 0,
        }
        self.assessment_scores.append(assessment)

    def get_learning_speed(self) -> LearningSpeed:
        """Determine student learning speed based on activity history"""
        if not self.learning_history:
            return LearningSpeed.MODERATE

        # Calculate average completion rate and engagement
        avg_completion = sum(
            a["completion_rate"] for a in self.learning_history[-20:]
        ) / min(20, len(self.learning_history))
        avg_engagement = sum(a["engagement_score"] for a in self.learning_history[-20:]) / min(
            20, len(self.learning_history)
        )

        combined_score = (avg_completion * 0.6) + (avg_engagement * 0.4)

        if combined_score >= 0.75:
            return LearningSpeed.FAST
        elif combined_score >= 0.5:
            return LearningSpeed.MODERATE
        else:
            return LearningSpeed.SLOW

    def get_learning_style_profile(self) -> Dict[str, float]:
        """Analyze learning style preferences from activity patterns"""
        if not self.learning_style_scores:
            return {
                "visual": 0.25,
                "auditory": 0.25,
                "reading_writing": 0.25,
                "kinesthetic": 0.25,
            }

        total = sum(self.learning_style_scores.values())
        if total == 0:
            return {
                "visual": 0.25,
                "auditory": 0.25,
                "reading_writing": 0.25,
                "kinesthetic": 0.25,
            }

        return {style: score / total for style, score in self.learning_style_scores.items()}

    def get_weak_topics(self, threshold: float = 0.6) -> List[str]:
        """Identify topics where student is struggling"""
        return [topic for topic, mastery in self.topic_mastery.items() if mastery < threshold]

    def get_strong_topics(self, threshold: float = 0.8) -> List[str]:
        """Identify topics where student excels"""
        return [topic for topic, mastery in self.topic_mastery.items() if mastery >= threshold]

    def to_dict(self) -> Dict:
        """Export analytics as dictionary"""
        return {
            "learning_history": self.learning_history,
            "assessment_scores": self.assessment_scores,
            "topic_mastery": self.topic_mastery,
            "time_spent": self.time_spent,
            "learning_style_scores": self.learning_style_scores,
            "learning_speed": self.get_learning_speed().value,
            "learning_style": self.get_learning_style_profile(),
            "weak_topics": self.get_weak_topics(),
            "strong_topics": self.get_strong_topics(),
        }


class StudyPlanGenerator:
    """Generates personalized study plans based on learning profile"""

    def __init__(self):
        self.difficulty_levels = {
            ProficiencyLevel.BEGINNER: 0.3,
            ProficiencyLevel.INTERMEDIATE: 0.5,
            ProficiencyLevel.ADVANCED: 0.7,
            ProficiencyLevel.EXPERT: 0.9,
        }

    def generate_study_plan(
        self,
        student_name: str,
        learning_goals: List[str],
        current_level: ProficiencyLevel,
        target_level: ProficiencyLevel,
        weeks_available: int,
        analytics: LearningAnalytics,
    ) -> Dict:
        """Generate comprehensive personalized study plan"""

        learning_speed = analytics.get_learning_speed()
        learning_style = analytics.get_learning_style_profile()
        weak_topics = analytics.get_weak_topics()

        # Calculate daily study time based on learning speed and availability
        days_available = weeks_available * 7
        daily_minutes = self._calculate_daily_study_time(learning_speed, weeks_available)

        # Create study schedule
        schedule = self._create_weekly_schedule(
            learning_goals, daily_minutes, learning_speed, weak_topics
        )

        # Generate milestones
        milestones = self._generate_milestones(
            learning_goals, weeks_available, current_level, target_level
        )

        return {
            "student_name": student_name,
            "created_at": datetime.now().isoformat(),
            "duration_weeks": weeks_available,
            "current_level": current_level.name,
            "target_level": target_level.name,
            "learning_speed": learning_speed.value,
            "learning_style": learning_style,
            "daily_study_minutes": daily_minutes,
            "weekly_schedule": schedule,
            "milestones": milestones,
            "focus_areas": weak_topics,
            "goals": learning_goals,
        }

    def _calculate_daily_study_time(
        self, learning_speed: LearningSpeed, weeks_available: int
    ) -> int:
        """Calculate optimal daily study time"""
        base_minutes = {
            LearningSpeed.SLOW: 120,
            LearningSpeed.MODERATE: 90,
            LearningSpeed.FAST: 60,
        }
        return base_minutes.get(learning_speed, 90)

    def _create_weekly_schedule(
        self,
        learning_goals: List[str],
        daily_minutes: int,
        learning_speed: LearningSpeed,
        weak_topics: List[str],
    ) -> List[Dict]:
        """Create weekly study schedule with adaptive pacing"""
        schedule = []
        topics = learning_goals + weak_topics

        for week in range(1, 5):  # 4-week example
            week_plan = {
                "week": week,
                "daily_sessions": [],
                "total_minutes": daily_minutes * 5,
                "rest_days": [5, 6],  # Saturday, Sunday
            }

            # Distribute topics across the week
            for day in range(1, 6):
                session = {
                    "day": day,
                    "focus_topic": topics[(week + day) % len(topics)] if topics else "Review",
                    "duration_minutes": daily_minutes,
                    "activities": self._get_adaptive_activities(
                        learning_speed, day, week
                    ),
                }
                week_plan["daily_sessions"].append(session)

            schedule.append(week_plan)

        return schedule

    def _get_adaptive_activities(self, learning_speed: LearningSpeed, day: int, week: int) -> List[Dict]:
        """Get adaptive learning activities based on speed and progress"""
        activities = []

        if learning_speed == LearningSpeed.SLOW:
            activities = [
                {"type": "concept_review", "duration": 20},
                {"type": "guided_example", "duration": 30},
                {"type": "practice_problem", "duration": 20},
                {"type": "recap_summary", "duration": 10},
            ]
        elif learning_speed == LearningSpeed.MODERATE:
            activities = [
                {"type": "concept_introduction", "duration": 15},
                {"type": "example_walkthrough", "duration": 20},
                {"type": "guided_practice", "duration": 30},
                {"type": "independent_practice", "duration": 15},
                {"type": "self_assessment", "duration": 10},
            ]
        else:  # FAST
            activities = [
                {"type": "concept_overview", "duration": 10},
                {"type": "complex_examples", "duration": 20},
                {"type": "challenge_problems", "duration": 40},
                {"type": "self_assessment", "duration": 10},
                {"type": "extension_topics", "duration": 10},
            ]

        return activities

    def _generate_milestones(
        self,
        learning_goals: List[str],
        weeks_available: int,
        current_level: ProficiencyLevel,
        target_level: ProficiencyLevel,
    ) -> List[Dict]:
        """Generate learning milestones"""
        milestones = []
        milestone_interval = weeks_available // 3 if weeks_available > 0 else 1

        for i in range(1, 4):
            week = i * milestone_interval
            level_progression = current_level.value + (  # type: ignore
                (target_level.value - current_level.value) * i / 3.0  # type: ignore
            )

            milestones.append(
                {
                    "milestone": i,
                    "week": week,
                    "description": f"Reach intermediate proficiency in {learning_goals[0] if learning_goals else 'core topics'}",
                    "expected_level": min(int(level_progression), target_level.value),
                    "tasks": [
                        f"Complete {i} modules",
                        f"Pass {i} quizzes with 80%+ score",
                        f"Complete practical project {i}",
                    ],
                }
            )

        return milestones


class AdaptiveDifficultyManager:
    """Manages adaptive difficulty adjustments based on performance"""

    def __init__(self):
        self.difficulty_scale = [0.3, 0.5, 0.7, 0.85, 1.0]  # Difficulty levels
        self.current_difficulty_index = 2

    def adjust_difficulty(self, performance_score: float) -> float:
        """Adjust difficulty based on student performance"""
        # performance_score: 0-1, where 0.7-0.8 is optimal (Vygotsky's Zone of Proximal Development)
        optimal_range = (0.7, 0.8)

        if performance_score < optimal_range[0]:
            # Too hard, decrease difficulty
            self.current_difficulty_index = max(0, self.current_difficulty_index - 1)
        elif performance_score > optimal_range[1]:
            # Too easy, increase difficulty
            self.current_difficulty_index = min(
                len(self.difficulty_scale) - 1, self.current_difficulty_index + 1
            )

        return self.difficulty_scale[self.current_difficulty_index]

    def get_current_difficulty(self) -> float:
        """Get current difficulty multiplier"""
        return self.difficulty_scale[self.current_difficulty_index]

    def get_difficulty_level_name(self) -> str:
        """Get human-readable difficulty level"""
        levels = ["Beginner", "Easy", "Moderate", "Hard", "Expert"]
        return levels[min(self.current_difficulty_index, len(levels) - 1)]


class SpacedRepetitionScheduler:
    """Implements spaced repetition for optimal memory retention"""

    # SM-2 algorithm parameters
    INITIAL_INTERVAL = 1  # days
    INTERVAL_MULTIPLIER = 2.5
    EASE_FACTOR_MIN = 1.3
    EASE_FACTOR_MAX = 2.5

    def __init__(self):
        self.cards: Dict[str, Dict] = {}

    def add_card(self, card_id: str, content: str):
        """Add a new card to spaced repetition schedule"""
        self.cards[card_id] = {
            "content": content,
            "interval": self.INITIAL_INTERVAL,
            "ease_factor": 2.5,
            "next_review": datetime.now(),
            "review_count": 0,
            "created_at": datetime.now().isoformat(),
        }

    def get_cards_due_for_review(self) -> List[Tuple[str, str]]:
        """Get cards that are due for review"""
        now = datetime.now()
        due_cards = []
        for card_id, card in self.cards.items():
            if card["next_review"] <= now:
                due_cards.append((card_id, card["content"]))
        return due_cards

    def update_card_review(self, card_id: str, quality: int):
        """
        Update card after review (SM-2 algorithm)
        quality: 0-5 (0=complete blackout, 5=perfect recall)
        """
        if card_id not in self.cards:
            return

        card = self.cards[card_id]

        # Update ease factor
        EF_change = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
        card["ease_factor"] = max(
            self.EASE_FACTOR_MIN,
            min(self.EASE_FACTOR_MAX, card["ease_factor"] + EF_change),
        )

        # Update interval
        if quality < 3:
            card["interval"] = self.INITIAL_INTERVAL
        elif card["review_count"] == 0:
            card["interval"] = self.INITIAL_INTERVAL
        elif card["review_count"] == 1:
            card["interval"] = 3
        else:
            card_interval = float(card["interval"])  # type: ignore
            card_ease_factor = float(card["ease_factor"])  # type: ignore
            card["interval"] = card_interval * card_ease_factor

        # Update next review time
        interval_days = float(card["interval"])  # type: ignore
        card["next_review"] = datetime.now() + timedelta(days=interval_days)
        review_count = int(card["review_count"])  # type: ignore
        card["review_count"] = review_count + 1

    def get_daily_review_load(self) -> int:
        """Estimate cards due for review today"""
        today = datetime.now().date()
        return sum(1 for card in self.cards.values() if card.get("next_review") and card["next_review"].date() <= today)  # type: ignore

    def to_dict(self) -> Dict:
        """Export scheduler state"""
        return {
            "total_cards": len(self.cards),
            "daily_review_load": self.get_daily_review_load(),
            "cards": {
                cid: {
                    "content": c["content"],
                    "interval": c["interval"],
                    "ease_factor": c["ease_factor"],
                    "next_review": c["next_review"].isoformat(),
                    "review_count": c["review_count"],
                }
                for cid, c in self.cards.items()
            },
        }


class ContentRecommender:
    """Recommends learning content based on student profile and learning style"""

    def __init__(self):
        self.content_library: Dict[str, List[Dict]] = {}

    def add_content(self, topic: str, content_items: List[Dict]):
        """Add content items to library"""
        if topic not in self.content_library:
            self.content_library[topic] = []
        self.content_library[topic].extend(content_items)

    def recommend_content(
        self,
        topic: str,
        learning_style: Dict[str, float],
        current_difficulty: float,
        max_recommendations: int = 5,
    ) -> List[Dict]:
        """Recommend content based on learning style and difficulty"""
        if topic not in self.content_library:
            return []

        content_items = self.content_library[topic]
        scored_items: List[Tuple[float, Dict]] = []

        for item in content_items:
            # Calculate match score based on learning style
            style_score = sum(
                learning_style.get(style, 0) * item.get("style_weights", {}).get(style, 0)
                for style in ["visual", "auditory", "reading_writing", "kinesthetic"]
            )

            # Calculate difficulty match (should be close to student's current difficulty)
            item_difficulty = item.get("difficulty", 0.5)
            difficulty_diff = abs(item_difficulty - current_difficulty)
            difficulty_score = 1 - difficulty_diff  # Lower diff = higher score

            # Combined score
            total_score = float((style_score * 0.6) + (difficulty_score * 0.4))
            scored_items.append((total_score, item))  # type: ignore

        # Sort by score and return top recommendations
        scored_items.sort(key=lambda x: x[0], reverse=True)
        return [item for _, item in scored_items[:max_recommendations]]  # type: ignore

    def get_content_variety(self, topic: str) -> Dict[str, int]:
        """Analyze content variety for a topic"""
        if topic not in self.content_library:
            return {}

        content_types = {}
        for item in self.content_library[topic]:
            ctype = item.get("type", "unknown")
            content_types[ctype] = content_types.get(ctype, 0) + 1

        return content_types
