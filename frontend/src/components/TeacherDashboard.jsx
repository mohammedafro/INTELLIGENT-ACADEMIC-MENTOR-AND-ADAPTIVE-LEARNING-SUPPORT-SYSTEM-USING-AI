import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/TeacherDashboard.css';

const TeacherDashboard = ({ user }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherAnalytics();
  }, []);

  const fetchTeacherAnalytics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/teacher/analytics');
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching teacher analytics:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading teacher dashboard...</p>
      </div>
    );
  }

  return (
    <div className="teacher-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Teacher Dashboard 👨‍🏫</h1>
        <p className="subtitle">Comprehensive class analytics and management</p>
      </div>

      {/* Key Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card students">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <div className="metric-value">{analytics?.total_students || 0}</div>
            <Link to="/teacher/students" className="metric-label" style={{ textDecoration: 'none', color: 'inherit' }}>Total Students</Link>
          </div>
        </div>

        <div className="metric-card average">
          <div className="metric-icon">📊</div>
          <div className="metric-content">
            <div className="metric-value">{analytics?.class_average || 0}%</div>
            <div className="metric-label">Class Average</div>
          </div>
        </div>

        <div className="metric-card engagement">
          <div className="metric-icon">⚡</div>
          <div className="metric-content">
            <div className="metric-value">{analytics?.avg_engagement || 0}%</div>
            <div className="metric-label">Engagement Rate</div>
          </div>
        </div>

        <div className="metric-card at-risk">
          <div className="metric-icon">⚠️</div>
          <div className="metric-content">
            <div className="metric-value">{analytics?.at_risk_students || 0}</div>
            <div className="metric-label">At-Risk Students</div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="teacher-main-grid">
        {/* Left Column */}
        <div className="teacher-left-column">
          {/* At-Risk Students Alert */}
          <div className="dashboard-card alert-card">
            <div className="card-header">
              <h2>⚠️ At-Risk Students</h2>
              <span className="urgent-badge">Needs Attention</span>
            </div>
            <div className="at-risk-list">
              {analytics?.at_risk_list?.map((student, idx) => (
                <div key={idx} className="at-risk-student">
                  <div className="student-info">
                    <div className="student-name">{student.name}</div>
                    <div className="risk-factors">
                      {student.risk_factors.map((factor, i) => (
                        <span key={i} className="risk-tag">{factor}</span>
                      ))}
                    </div>
                  </div>
                  <div className="student-score-warning">{student.current_score}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Class Performance by Topic */}
          <div className="dashboard-card performance-card">
            <div className="card-header">
              <h2>📚 Topic-wise Performance</h2>
            </div>
            <div className="topics-performance">
              {analytics?.topic_performance?.map((topic, idx) => (
                <div key={idx} className="topic-performance-item">
                  <div className="topic-header-row">
                    <span className="topic-name">{topic.topic}</span>
                    <span className={`topic-score ${topic.avg_score < 60 ? 'low' : topic.avg_score < 80 ? 'medium' : 'high'}`}>
                      {topic.avg_score}%
                    </span>
                  </div>
                  <div className="progress-bar-modern">
                    <div
                      className={`progress-fill-modern ${topic.avg_score < 60 ? 'weak' : 'strong'}`}
                      style={{ width: `${topic.avg_score}%` }}
                    ></div>
                  </div>
                  <div className="topic-stats-row">
                    <span>👥 {topic.students_attempted} attempted</span>
                    <span>⚠️ {topic.struggling_students} struggling</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="teacher-right-column">
          {/* Recent Activity Feed */}
          <div className="dashboard-card activity-feed-card">
            <div className="card-header">
              <h2>📋 Recent Activity</h2>
            </div>
            <div className="activity-feed">
              {analytics?.recent_activity?.map((activity, idx) => (
                <div key={idx} className="activity-feed-item">
                  <div className="activity-icon">{activity.type === 'submission' ? '📝' : activity.type === 'quiz' ? '✅' : '💬'}</div>
                  <div className="activity-details">
                    <div className="activity-title">{activity.student_name}</div>
                    <div className="activity-description">{activity.description}</div>
                    <div className="activity-time">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Engagement Chart */}
          <div className="dashboard-card engagement-card">
            <div className="card-header">
              <h2>📈 Engagement Trends</h2>
            </div>
            <div className="engagement-stats">
              <div className="engagement-item">
                <div className="engagement-label">Active Today</div>
                <div className="engagement-value">{analytics?.engagement?.active_today || 0}</div>
              </div>
              <div className="engagement-item">
                <div className="engagement-label">Avg. Study Hours/Week</div>
                <div className="engagement-value">{analytics?.engagement?.avg_hours || 0}h</div>
              </div>
              <div className="engagement-item">
                <div className="engagement-label">Assignment Completion</div>
                <div className="engagement-value">{analytics?.engagement?.assignment_rate || 0}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h2 className="section-title">⚡ Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/teacher/announcements" className="action-card">
            <div className="action-icon">📢</div>
            <h3>Post Announcement</h3>
            <p>Send message to all students</p>
          </Link>

          <Link to="/teacher/assignments" className="action-card">
            <div className="action-icon">📝</div>
            <h3>Create Assignment</h3>
            <p>New assignment or quiz</p>
          </Link>

          <Link to="/teacher/resources" className="action-card">
            <div className="action-icon">📚</div>
            <h3>Upload Resources</h3>
            <p>Share study materials</p>
          </Link>

          <Link to="/teacher/assignments" className="action-card">
            <div className="action-icon">🎯</div>
            <h3>Grade Management</h3>
            <p>View and update grades</p>
          </Link>

          <Link to="/teacher/attendance" className="action-card">
            <div className="action-icon">✅</div>
            <h3>Track Attendance</h3>
            <p>Monitor student presence</p>
          </Link>

          <Link to="/teacher/reports" className="action-card">
            <div className="action-icon">📊</div>
            <h3>Generate Reports</h3>
            <p>Custom analytics reports</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
