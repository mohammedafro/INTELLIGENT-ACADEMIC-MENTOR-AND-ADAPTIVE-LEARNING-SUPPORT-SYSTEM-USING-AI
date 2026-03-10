import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import '../styles/Goals.css';

const Goals = ({ user }) => {
  const { t } = useTranslation();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'Academic',
    target_date: ''
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/goals/${user?.username || 'student'}`);
      const data = await response.json();
      setGoals(data.goals || []);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
    setLoading(false);
  };

  const handleCreateGoal = async () => {
    try {
      const response = await fetch('/api/goals/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newGoal, username: user?.username || 'student' })
      });
      const data = await response.json();
      if (data.status === 'success') {
        alert(t('common.success'));
        setShowCreateModal(false);
        setNewGoal({ title: '', description: '', category: 'Academic', target_date: '' });
        fetchGoals();
      }
    } catch (error) {
      console.error('Error creating goal:', error);
    }
  };

  const getStatusColor = (status) => {
    return status === 'completed' ? 'status-completed' :
           status === 'in_progress' ? 'status-progress' : 'status-pending';
  };

  const getStatusLabel = (status) => {
    if (status === 'completed') return t('goals.completed');
    if (status === 'in_progress') return t('goals.inProgress');
    return t('goals.notStarted');
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="goals-page">
      <div className="page-header">
        <div>
          <h1>🎯 {t('goals.title')}</h1>
          <p className="subtitle">Set SMART goals and track your progress</p>
        </div>
        <button className="btn-create-goal" onClick={() => setShowCreateModal(true)}>
          + {t('goals.addGoal')}
        </button>
      </div>

      <div className="goals-grid">
        {goals.map((goal) => (
          <div key={goal.id} className="goal-card">
            <div className="goal-header">
              <h3 className="goal-title">{goal.title}</h3>
              <span className={`goal-status ${getStatusColor(goal.status)}`}>
                {getStatusLabel(goal.status)}
              </span>
            </div>

            <p className="goal-description">{goal.description}</p>

            <div className="goal-meta">
              <span className="goal-category">{goal.category}</span>
              <span className="goal-deadline">📅 {goal.target_date}</span>
            </div>

            <div className="progress-section">
              <div className="progress-header">
                <span>{t('dashboard.overallProgress')}</span>
                <span className="progress-percentage">{goal.progress}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${goal.progress}%` }}
                ></div>
              </div>
            </div>

            {goal.milestones && (
              <div className="milestones-section">
                <strong>Milestones:</strong>
                <div className="milestones-list">
                  {goal.milestones.map((milestone, idx) => (
                    <div key={idx} className="milestone-item">
                      <input
                        type="checkbox"
                        checked={milestone.completed}
                        readOnly
                      />
                      <span className={milestone.completed ? 'completed' : ''}>
                        {milestone.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="goal-actions">
              <button className="btn-update">{t('goals.edit')}</button>
              <button className="btn-view-details">{t('assignments.viewDetails')}</button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🎯 {t('goals.addGoal')}</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>{t('goals.goalTitle')} *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="E.g., Master Python Programming"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>{t('common.edit', { defaultValue: 'Description' })}</label>
                <textarea
                  className="form-textarea"
                  rows="4"
                  placeholder="Describe your goal in detail..."
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{t('goals.category')}</label>
                  <select
                    className="form-select"
                    value={newGoal.category}
                    onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                  >
                    <option value="Academic">Academic</option>
                    <option value="Performance">Performance</option>
                    <option value="Personal">Personal</option>
                    <option value="Skill">Skill Development</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>{t('goals.targetDate')} *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newGoal.target_date}
                    onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setShowCreateModal(false)}>
                  {t('common.cancel')}
                </button>
                <button
                  className="btn-submit"
                  onClick={handleCreateGoal}
                  disabled={!newGoal.title || !newGoal.target_date}
                >
                  {t('goals.addGoal')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
