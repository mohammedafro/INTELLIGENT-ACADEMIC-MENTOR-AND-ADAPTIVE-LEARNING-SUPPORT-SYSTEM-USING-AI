import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import '../styles/StudyPlanner.css';

export default function StudyPlanner() {
  const { t } = useTranslation();
  const [studyPlan, setStudyPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    hours_per_day: 3,
    start_date: new Date().toISOString().split('T')[0],
    exam_date: '',
    subjects: 'Python, Data Structures, Algorithms'
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const generatePlan = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          hours_per_day: parseFloat(formData.hours_per_day),
          start_date: formData.start_date,
          exam_date: formData.exam_date,
          subjects: formData.subjects.split(',').map(s => s.trim())
        })
      });
      const data = await response.json();
      setStudyPlan(data);
    } catch (error) {
      console.error('Error generating study plan:', error);
    }
    setLoading(false);
  };

  return (
    <div className="planner-container">
      <div className="page-header">
        <h1>📅 {t('studyPlanner.title')}</h1>
        <p>{t('studyPlanner.generatePlan')}</p>
      </div>

      <div className="planner-form">
        <div className="form-group">
          <label>{t('studyPlanner.dailyHours')}</label>
          <input
            type="number"
            min="1"
            max="12"
            value={formData.hours_per_day}
            onChange={(e) => setFormData({...formData, hours_per_day: e.target.value})}
          />
        </div>

        <div className="form-group">
          <label>{t('studyPlanner.startDate')}</label>
          <input
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData({...formData, start_date: e.target.value})}
          />
        </div>

        <div className="form-group">
          <label>{t('studyPlanner.goals')} (Optional)</label>
          <input
            type="date"
            value={formData.exam_date}
            onChange={(e) => setFormData({...formData, exam_date: e.target.value})}
          />
        </div>

        <div className="form-group">
          <label>{t('studyPlanner.subject')} (comma-separated)</label>
          <input
            type="text"
            value={formData.subjects}
            onChange={(e) => setFormData({...formData, subjects: e.target.value})}
            placeholder="Python, Data Structures, Algorithms"
          />
        </div>

        <button
          className="btn-generate-plan"
          onClick={generatePlan}
          disabled={loading}
        >
          {loading ? t('studyPlanner.generating') : `✨ ${t('studyPlanner.generatePlan')}`}
        </button>
      </div>

      {studyPlan && (
        <div className="study-plan-result">
          <div className="plan-overview">
            <h2>📊 {t('studyPlanner.yourPlan')}</h2>
            <div className="plan-stats">
              <div className="stat">
                <span className="stat-value">{studyPlan.total_study_hours}h</span>
                <span className="stat-label">{t('dashboard.studyHours')}/Week</span>
              </div>
              <div className="stat">
                <span className="stat-value">{studyPlan.exam_readiness}</span>
                <span className="stat-label">Exam Readiness</span>
              </div>
            </div>
          </div>

          <div className="schedule-container">
            {studyPlan.schedule?.map((day, idx) => (
              <div key={idx} className="day-card">
                <h3>{day.day}</h3>
                <div className="sessions">
                  {day.sessions?.map((session, i) => (
                    <div key={i} className="session">
                      <span className="session-time">⏰ {session.time}</span>
                      <span className="session-subject">📚 {session.subject}</span>
                      <span className="session-topic">{session.topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="study-tips">
            <h3>💡 Study Tips</h3>
            <ul>
              {studyPlan.tips?.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

