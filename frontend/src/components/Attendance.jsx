import React, { useState, useEffect } from 'react';
import '../styles/Attendance.css';

const Attendance = ({ user }) => {
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/attendance/${user?.username || 'student'}`);
      const data = await response.json();
      setAttendanceData(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="dashboard-loading"><div className="spinner"></div><p>Loading attendance...</p></div>;
  }

  return (
    <div className="attendance-page">
      <div className="page-header">
        <h1>📊 Attendance & Engagement Tracking</h1>
        <p className="subtitle">Monitor your class participation and engagement</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-value">{attendanceData?.overall_attendance}%</div>
            <div className="stat-label">Overall Attendance</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <div className="stat-value">{attendanceData?.attended}/{attendanceData?.total_classes}</div>
            <div className="stat-label">Classes Attended</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div className="stat-content">
            <div className="stat-value">{attendanceData?.engagement_score}%</div>
            <div className="stat-label">Engagement Score</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-content">
            <div className="stat-value">{attendanceData?.average_session_duration}</div>
            <div className="stat-label">Avg. Session Time</div>
          </div>
        </div>
      </div>

      <div className="weekly-stats-card">
        <h2>Weekly Attendance Trends</h2>
        <div className="weeks-list">
          {attendanceData?.weekly_stats?.map((week, idx) => (
            <div key={idx} className="week-item">
              <div className="week-header">
                <span className="week-name">{week.week}</span>
                <div className="week-values">
                  <span className="attendance-value">{week.attendance}%</span>
                  <span className="engagement-value">{week.engagement}%</span>
                </div>
              </div>
              <div className="progress-bars">
                <div className="bar-group">
                  <span className="bar-label">Attendance</span>
                  <div className="progress-bar">
                    <div className="progress-fill attendance-fill" style={{width: `${week.attendance}%`}}></div>
                  </div>
                </div>
                <div className="bar-group">
                  <span className="bar-label">Engagement</span>
                  <div className="progress-bar">
                    <div className="progress-fill engagement-fill" style={{width: `${week.engagement}%`}}></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {attendanceData?.alerts && attendanceData.alerts.length > 0 && (
        <div className="alerts-section">
          <h2>⚠️ Attendance Alerts</h2>
          {attendanceData.alerts.map((alert, idx) => (
            <div key={idx} className="alert-card">
              <div className="alert-icon">⚠️</div>
              <p>{alert}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Attendance;
