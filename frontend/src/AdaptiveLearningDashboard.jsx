import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdaptiveLearningDashboard.css';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

export const AdaptiveLearningDashboard = ({ email }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [studyPlan, setStudyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showStudyPlanForm, setShowStudyPlanForm] = useState(false);
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [email]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashRes, planRes] = await Promise.all([
        axios.get(`${API_BASE}/learning/dashboard/${email}`),
        axios.get(`${API_BASE}/learning/study-plan/${email}`).catch(() => null),
      ]);

      setDashboardData(dashRes.data);
      if (planRes) setStudyPlan(planRes.data.study_plan);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordActivity = async (topic, duration, completion, engagement) => {
    try {
      await axios.post(`${API_BASE}/learning/analytics/record-activity`, {
        email,
        topic,
        duration_minutes: duration,
        completion_rate: completion,
        engagement_score: engagement,
      });
      fetchDashboardData();
    } catch (err) {
      setError('Failed to record activity');
    }
  };

  const handleRecordAssessment = async (topic, score, maxScore) => {
    try {
      await axios.post(`${API_BASE}/learning/analytics/record-assessment`, {
        email,
        topic,
        score,
        max_score: maxScore,
      });
      fetchDashboardData();
    } catch (err) {
      setError('Failed to record assessment');
    }
  };

  const handleGenerateStudyPlan = async (formData) => {
    try {
      const response = await axios.post(`${API_BASE}/learning/study-plan/generate`, {
        email,
        learning_goals: formData.goals,
        current_level: formData.currentLevel,
        target_level: formData.targetLevel,
        weeks_available: formData.weeksAvailable,
      });
      setStudyPlan(response.data.study_plan);
      setShowStudyPlanForm(false);
      fetchDashboardData();
    } catch (err) {
      setError('Failed to generate study plan');
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!dashboardData) return <div className="error">No data available</div>;

  return (
    <div className="adaptive-learning-dashboard">
      <header className="dashboard-header">
        <h1>🎓 Adaptive Learning Dashboard</h1>
        <p className="student-info">Welcome, {dashboardData.student_name || 'Student'}</p>
      </header>

      <nav className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'study-plan' ? 'active' : ''}`}
          onClick={() => setActiveTab('study-plan')}
        >
          📋 Study Plan
        </button>
        <button
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📈 Analytics
        </button>
        <button
          className={`tab-btn ${activeTab === 'recommendations' ? 'active' : ''}`}
          onClick={() => setActiveTab('recommendations')}
        >
          ⭐ Resources
        </button>
        <button
          className={`tab-btn ${activeTab === 'spaced-repetition' ? 'active' : ''}`}
          onClick={() => setActiveTab('spaced-repetition')}
        >
          🔄 Flashcards
        </button>
      </nav>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <OverviewTab 
            data={dashboardData} 
            onGeneratePlan={() => setShowStudyPlanForm(true)}
          />
        )}

        {activeTab === 'study-plan' && (
          <StudyPlanTab 
            plan={studyPlan} 
            onGeneratePlan={() => setShowStudyPlanForm(true)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab 
            data={dashboardData}
            onRecordActivity={handleRecordActivity}
            onRecordAssessment={handleRecordAssessment}
          />
        )}

        {activeTab === 'recommendations' && (
          <RecommendationsTab email={email} />
        )}

        {activeTab === 'spaced-repetition' && (
          <SpacedRepetitionTab email={email} />
        )}
      </div>

      {showStudyPlanForm && (
        <StudyPlanFormModal 
          onSubmit={handleGenerateStudyPlan}
          onClose={() => setShowStudyPlanForm(false)}
        />
      )}
    </div>
  );
};

const OverviewTab = ({ data, onGeneratePlan }) => (
  <div className="overview-tab">
    <div className="stats-grid">
      <StatCard
        title="Learning Speed"
        value={data.learning_speed || 'Moderate'}
        icon="⚡"
        color="#ff9800"
      />
      <StatCard
        title="Difficulty Level"
        value={data.difficulty_level || 'Moderate'}
        icon="📊"
        color="#2196f3"
      />
      <StatCard
        title="Total Study Time"
        value={`${Math.round(data.total_study_time_minutes / 60)}h`}
        icon="⏱️"
        color="#4caf50"
      />
      <StatCard
        title="Completion Rate"
        value={`${Math.round(data.average_completion_rate * 100)}%`}
        icon="✅"
        color="#9c27b0"
      />
    </div>

    <div className="learning-style-section">
      <h3>🎨 Your Learning Style (VARK)</h3>
      <div className="learning-style-bars">
        {Object.entries(data.learning_style || {}).map(([style, score]) => (
          <div key={style} className="style-bar">
            <label>{style.charAt(0).toUpperCase() + style.slice(1)}</label>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${Math.round(score * 100)}%` }}
              />
            </div>
            <span>{Math.round(score * 100)}%</span>
          </div>
        ))}
      </div>
    </div>

    <div className="action-buttons">
      <button className="btn btn-primary" onClick={onGeneratePlan}>
        📋 Generate Study Plan
      </button>
    </div>
  </div>
);

const StudyPlanTab = ({ plan, onGeneratePlan }) => {
  if (!plan) {
    return (
      <div className="empty-state">
        <p>No study plan yet. Create one to get started!</p>
        <button className="btn btn-primary" onClick={onGeneratePlan}>
          📋 Generate Study Plan
        </button>
      </div>
    );
  }

  return (
    <div className="study-plan-tab">
      <div className="plan-header">
        <h2>{plan.student_name}'s Personalized Study Plan</h2>
        <p className="plan-meta">
          Duration: {plan.duration_weeks} weeks | 
          Level: {plan.current_level} → {plan.target_level} |
          Daily Study: {plan.daily_study_minutes} minutes
        </p>
      </div>

      <div className="milestones-section">
        <h3>🎯 Milestones</h3>
        <div className="milestones-list">
          {(plan.milestones || []).map((milestone, idx) => (
            <div key={idx} className="milestone-card">
              <div className="milestone-number">{milestone.milestone}</div>
              <div className="milestone-content">
                <h4>Week {milestone.week}</h4>
                <p>{milestone.description}</p>
                <div className="milestone-tasks">
                  {(milestone.tasks || []).map((task, tidx) => (
                    <div key={tidx} className="task-item">✓ {task}</div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="weekly-schedule-section">
        <h3>📅 Weekly Schedule</h3>
        {(plan.weekly_schedule || []).slice(0, 2).map((week, widx) => (
          <div key={widx} className="week-card">
            <h4>Week {week.week}</h4>
            <div className="daily-sessions">
              {(week.daily_sessions || []).map((session, didx) => (
                <div key={didx} className="session-card">
                  <strong>Day {session.day}</strong>
                  <p>Topic: {session.focus_topic}</p>
                  <p>Duration: {session.duration_minutes}min</p>
                  <div className="activities">
                    {(session.activities || []).map((act, aidx) => (
                      <span key={aidx} className="activity-badge">
                        {act.type}: {act.duration}m
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="focus-areas">
        <h3>🎯 Focus Areas (Topics to Improve)</h3>
        <div className="topic-list">
          {(plan.focus_areas || []).map((topic, idx) => (
            <span key={idx} className="topic-badge">{topic}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

const AnalyticsTab = ({ data, onRecordActivity, onRecordAssessment }) => {
  const [recordForm, setRecordForm] = useState({
    topic: '',
    duration: 45,
    completion: 0.8,
    engagement: 0.8,
  });

  const [assessmentForm, setAssessmentForm] = useState({
    topic: '',
    score: 0,
    maxScore: 100,
  });

  return (
    <div className="analytics-tab">
      <div className="analytics-grid">
        <div className="analytics-section">
          <h3>📊 Topic Mastery</h3>
          {Object.keys(data.topic_mastery || {}).length > 0 ? (
            <div className="mastery-bars">
              {Object.entries(data.topic_mastery).map(([topic, mastery]) => (
                <div key={topic} className="mastery-item">
                  <label>{topic}</label>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${Math.round(mastery * 100)}%` }}
                    />
                  </div>
                  <span>{Math.round(mastery * 100)}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No data yet. Start learning to build your mastery profile!</p>
          )}
        </div>

        <div className="analytics-section">
          <h3>⏱️ Time Spent Per Topic</h3>
          {Object.keys(data.time_spent_per_topic || {}).length > 0 ? (
            <div className="time-list">
              {Object.entries(data.time_spent_per_topic).map(([topic, time]) => (
                <div key={topic} className="time-item">
                  <span>{topic}</span>
                  <span className="time-value">{Math.round(time / 60)}h {time % 60}m</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No learning activities recorded yet.</p>
          )}
        </div>
      </div>

      <div className="record-section">
        <h3>📝 Record Learning Activity</h3>
        <div className="form-group">
          <input
            type="text"
            placeholder="Topic"
            value={recordForm.topic}
            onChange={(e) => setRecordForm({ ...recordForm, topic: e.target.value })}
          />
          <input
            type="number"
            placeholder="Duration (minutes)"
            min="1"
            value={recordForm.duration}
            onChange={(e) => setRecordForm({ ...recordForm, duration: parseInt(e.target.value) })}
          />
          <div className="slider-group">
            <label>Completion Rate: {Math.round(recordForm.completion * 100)}%</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={recordForm.completion}
              onChange={(e) => setRecordForm({ ...recordForm, completion: parseFloat(e.target.value) })}
            />
          </div>
          <div className="slider-group">
            <label>Engagement: {Math.round(recordForm.engagement * 100)}%</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={recordForm.engagement}
              onChange={(e) => setRecordForm({ ...recordForm, engagement: parseFloat(e.target.value) })}
            />
          </div>
          <button 
            className="btn btn-success"
            onClick={() => onRecordActivity(
              recordForm.topic,
              recordForm.duration,
              recordForm.completion,
              recordForm.engagement
            )}
          >
            ✓ Record Activity
          </button>
        </div>
      </div>

      <div className="recent-assessments">
        <h3>📋 Recent Assessments</h3>
        {(data.recent_assessments || []).length > 0 ? (
          <table className="assessments-table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recent_assessments.map((assessment, idx) => (
                <tr key={idx}>
                  <td>{assessment.topic}</td>
                  <td>{assessment.score}/{assessment.max_score}</td>
                  <td>{Math.round(assessment.percentage)}%</td>
                  <td>{new Date(assessment.timestamp).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No assessments recorded yet.</p>
        )}
      </div>
    </div>
  );
};

const RecommendationsTab = ({ email }) => {
  const [topic, setTopic] = useState('Python Basics');
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/learning/content-recommendations`,
        {
          email,
          topic,
          max_recommendations: 5,
        }
      );
      setRecommendations(response.data);
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recommendations-tab">
      <div className="search-section">
        <h3>🔍 Find Learning Resources</h3>
        <div className="search-form">
          <input
            type="text"
            placeholder="Enter topic (e.g., Python Basics, Web Development)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <button className="btn btn-primary" onClick={fetchRecommendations} disabled={loading}>
            {loading ? 'Loading...' : 'Search Resources'}
          </button>
        </div>
      </div>

      {recommendations && (
        <div className="recommendations-list">
          <h3>📚 Recommended Resources for "{topic}"</h3>
          {recommendations.recommendations.map((item, idx) => (
            <div key={idx} className="recommendation-card">
              <div className="resource-header">
                <h4>{item.title}</h4>
                <span className={`type-badge ${item.type}`}>{item.type}</span>
              </div>
              <p className="resource-meta">
                ⏱️ {item.duration_minutes}min | 
                📊 Difficulty: {(item.difficulty * 100).toFixed(0)}%
              </p>
              <div className="style-match">
                <strong>Learning Style Match:</strong>
                {Object.entries(item.style_weights || {}).map(([style, weight]) => (
                  <span key={style} className="match-item">
                    {style}: {(weight * 100).toFixed(0)}%
                  </span>
                ))}
              </div>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn btn-link">
                📖 Open Resource
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SpacedRepetitionTab = ({ email }) => {
  const [cards, setCards] = useState([]);
  const [newCard, setNewCard] = useState({ content: '', topic: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCardsDue();
  }, [email]);

  const fetchCardsDue = async () => {
    try {
      const response = await axios.get(
        `${API_BASE}/learning/spaced-repetition/${email}/cards-due`
      );
      setCards(response.data.cards_due || []);
    } catch (err) {
      console.error('Failed to fetch cards:', err);
    }
  };

  const addCard = async () => {
    if (!newCard.content || !newCard.topic) return;
    try {
      await axios.post(
        `${API_BASE}/learning/spaced-repetition/add-card`,
        {
          email,
          content: newCard.content,
          topic: newCard.topic,
        }
      );
      setNewCard({ content: '', topic: '' });
      fetchCardsDue();
    } catch (err) {
      console.error('Failed to add card:', err);
    }
  };

  const reviewCard = async (cardId, quality) => {
    try {
      await axios.post(
        `${API_BASE}/learning/spaced-repetition/${email}/cards/${cardId}/review`,
        { quality }
      );
      fetchCardsDue();
    } catch (err) {
      console.error('Failed to review card:', err);
    }
  };

  return (
    <div className="spaced-repetition-tab">
      <div className="add-card-section">
        <h3>📝 Add Flashcard</h3>
        <div className="form-group">
          <input
            type="text"
            placeholder="Topic"
            value={newCard.topic}
            onChange={(e) => setNewCard({ ...newCard, topic: e.target.value })}
          />
          <textarea
            placeholder="Card content (question or concept)"
            value={newCard.content}
            onChange={(e) => setNewCard({ ...newCard, content: e.target.value })}
            rows="3"
          />
          <button className="btn btn-success" onClick={addCard}>
            ➕ Add Card
          </button>
        </div>
      </div>

      <div className="cards-due-section">
        <h3>🔄 Cards Due for Review</h3>
        {cards.length > 0 ? (
          <div className="cards-grid">
            {cards.map((card) => (
              <div key={card.card_id} className="flashcard">
                <div className="card-content">{card.content}</div>
                <div className="card-topic">📚 {card.topic}</div>
                <div className="card-actions">
                  {[1, 2, 3, 4, 5].map((quality) => (
                    <button
                      key={quality}
                      className={`quality-btn q${quality}`}
                      onClick={() => reviewCard(card.card_id, quality)}
                      title={['Again', 'Hard', 'Good', 'Very Good', 'Easy'][quality - 1]}
                    >
                      {quality}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No cards due for review today! Great job!</p>
        )}
      </div>
    </div>
  );
};

const StudyPlanFormModal = ({ onSubmit, onClose }) => {
  const [form, setForm] = useState({
    goals: [''],
    currentLevel: 'BEGINNER',
    targetLevel: 'INTERMEDIATE',
    weeksAvailable: 8,
  });

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Create Personalized Study Plan</h2>
        
        <div className="form-group">
          <label>Learning Goals (add comma-separated)</label>
          <textarea
            placeholder="e.g., Master Python, Learn Web Development, Master Data Science"
            defaultValue={form.goals.join(', ')}
            onChange={(e) => setForm({
              ...form,
              goals: e.target.value.split(',').map(g => g.trim()).filter(Boolean)
            })}
            rows="3"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Current Level</label>
            <select
              value={form.currentLevel}
              onChange={(e) => setForm({ ...form, currentLevel: e.target.value })}
            >
              <option>BEGINNER</option>
              <option>INTERMEDIATE</option>
              <option>ADVANCED</option>
              <option>EXPERT</option>
            </select>
          </div>

          <div className="form-group">
            <label>Target Level</label>
            <select
              value={form.targetLevel}
              onChange={(e) => setForm({ ...form, targetLevel: e.target.value })}
            >
              <option>BEGINNER</option>
              <option>INTERMEDIATE</option>
              <option>ADVANCED</option>
              <option>EXPERT</option>
            </select>
          </div>

          <div className="form-group">
            <label>Weeks Available</label>
            <input
              type="number"
              min="1"
              max="52"
              value={form.weeksAvailable}
              onChange={(e) => setForm({ ...form, weeksAvailable: parseInt(e.target.value) })}
            />
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-primary" onClick={() => onSubmit(form)}>
            📋 Generate Plan
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            ❌ Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className="stat-card" style={{ borderColor: color }}>
    <div className="stat-icon" style={{ color }}>{icon}</div>
    <div className="stat-content">
      <p className="stat-label">{title}</p>
      <p className="stat-value">{value}</p>
    </div>
  </div>
);

export default AdaptiveLearningDashboard;
