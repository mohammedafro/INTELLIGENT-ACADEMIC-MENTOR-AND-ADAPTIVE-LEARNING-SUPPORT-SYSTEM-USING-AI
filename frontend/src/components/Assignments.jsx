import React, { useState, useEffect } from 'react';
import '../styles/Assignments.css';

const Assignments = ({ user }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, [activeTab]);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/assignments/${user?.username}?status=${activeTab}`);
      const data = await response.json();
      setAssignments(data.assignments || []);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    }
    setLoading(false);
  };

  const handleSubmit = async (assignmentId) => {
    const formData = new FormData();
    formData.append('assignment_id', assignmentId);
    formData.append('student_username', user?.username);
    formData.append('submission_text', submissionText);
    if (submissionFile) {
      formData.append('file', submissionFile);
    }

    try {
      const response = await fetch('/api/assignments/submit', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      alert(data.message || 'Assignment submitted successfully!');
      setSelectedAssignment(null);
      setSubmissionText('');
      setSubmissionFile(null);
      fetchAssignments();
    } catch (error) {
      console.error('Error submitting assignment:', error);
      alert('Failed to submit assignment');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'pending': { text: 'Pending', class: 'badge-pending' },
      'submitted': { text: 'Submitted', class: 'badge-submitted' },
      'graded': { text: 'Graded', class: 'badge-graded' },
      'overdue': { text: 'Overdue', class: 'badge-overdue' }
    };
    const badge = badges[status] || badges['pending'];
    return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
  };

  const getDaysRemaining = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading assignments...</p>
      </div>
    );
  }

  return (
    <div className="assignments-page">
      <div className="page-header">
        <h1>📝 Assignment Management</h1>
        <p className="subtitle">Track, submit, and manage your assignments</p>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button 
          className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active ({assignments.filter(a => a.status === 'pending').length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'submitted' ? 'active' : ''}`}
          onClick={() => setActiveTab('submitted')}
        >
          Submitted ({assignments.filter(a => a.status === 'submitted').length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'graded' ? 'active' : ''}`}
          onClick={() => setActiveTab('graded')}
        >
          Graded ({assignments.filter(a => a.status === 'graded').length})
        </button>
      </div>

      {/* Assignments Grid */}
      <div className="assignments-grid">
        {assignments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No assignments in this category</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          assignments.map((assignment) => (
            <div key={assignment.id} className="assignment-card">
              <div className="assignment-header-row">
                <h3 className="assignment-title">{assignment.title}</h3>
                {getStatusBadge(assignment.status)}
              </div>

              <div className="assignment-meta">
                <span className="meta-item">
                  <strong>Subject:</strong> {assignment.subject}
                </span>
                <span className="meta-item">
                  <strong>Type:</strong> {assignment.type}
                </span>
                <span className="meta-item">
                  <strong>Points:</strong> {assignment.max_points}
                </span>
              </div>

              <p className="assignment-description">{assignment.description}</p>

              {/* Deadline Info */}
              <div className="deadline-section">
                <div className="deadline-info">
                  <span className="deadline-icon">📅</span>
                  <span className="deadline-text">
                    Due: {assignment.deadline}
                  </span>
                  {assignment.status === 'pending' && (
                    <span className={`days-remaining ${getDaysRemaining(assignment.deadline) <= 2 ? 'urgent' : ''}`}>
                      {getDaysRemaining(assignment.deadline)} days left
                    </span>
                  )}
                </div>
              </div>

              {/* Grade Display (if graded) */}
              {assignment.status === 'graded' && (
                <div className="grade-display">
                  <div className="grade-circle">
                    <span className="grade-score">{assignment.score}</span>
                    <span className="grade-max">/{assignment.max_points}</span>
                  </div>
                  <div className="feedback-section">
                    <strong>Feedback:</strong>
                    <p>{assignment.feedback}</p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="assignment-actions">
                {['pending', 'overdue'].includes(assignment.status) && (
                  <button 
                    className="btn-primary"
                    onClick={() => setSelectedAssignment(assignment)}
                  >
                    Submit Assignment
                  </button>
                )}
                {assignment.status === 'submitted' && (
                  <button className="btn-secondary" disabled>
                    ⏳ Awaiting Grade
                  </button>
                )}
                {/* <button className="btn-outline">View Details</button> */}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Submission Modal */}
      {selectedAssignment && (
        <div className="modal-overlay" onClick={() => setSelectedAssignment(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submit: {selectedAssignment.title}</h2>
              <button className="close-btn" onClick={() => setSelectedAssignment(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Submission Text</label>
                <textarea
                  className="form-textarea"
                  rows="8"
                  placeholder="Enter your answer or solution here..."
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Attach File (Optional)</label>
                <input
                  type="file"
                  className="form-file-input"
                  onChange={(e) => setSubmissionFile(e.target.files[0])}
                />
                {submissionFile && (
                  <div className="file-preview">
                    📎 {submissionFile.name}
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button 
                  className="btn-cancel"
                  onClick={() => setSelectedAssignment(null)}
                >
                  Cancel
                </button>
                <button 
                  className="btn-submit"
                  onClick={() => handleSubmit(selectedAssignment.id)}
                  disabled={!submissionText.trim()}
                >
                  Submit Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;
