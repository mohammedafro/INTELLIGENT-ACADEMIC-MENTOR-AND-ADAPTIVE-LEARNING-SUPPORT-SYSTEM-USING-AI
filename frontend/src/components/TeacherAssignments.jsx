import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Assignments.css'; // Reusing existing styles or create new

const TeacherAssignments = ({ user }) => {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        subject: '',
        deadline: '',
        max_points: 100
    });
    const [submitting, setSubmitting] = useState(false);
    const [statusMsg, setStatusMsg] = useState(null);

    useEffect(() => {
        fetchAssignments();
    }, [user]);

    const fetchAssignments = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/assignments/teacher/${user.username}`);
            const data = await response.json();
            setAssignments(data.assignments || []);
        } catch (error) {
            console.error('Error fetching assignments:', error);
        }
        setLoading(false);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMsg(null);
        try {
            const response = await fetch('/api/assignments/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    teacher_username: user.username
                })
            });
            const data = await response.json();
            if (response.ok) {
                setStatusMsg({ type: 'success', text: '✅ Assignment created successfully!' });
                setTimeout(() => {
                    setShowCreateModal(false);
                    setFormData({ title: '', description: '', subject: '', deadline: '', max_points: 100 });
                    setStatusMsg(null);
                    fetchAssignments();
                }, 1200);
            } else {
                setStatusMsg({ type: 'error', text: `❌ ${data.error || 'Failed to create assignment'}` });
            }
        } catch (error) {
            console.error('Error creating assignment:', error);
            setStatusMsg({ type: 'error', text: '❌ Network error. Please try again.' });
        }
        setSubmitting(false);
    };

    if (loading) return <div className="dashboard-loading"><div className="spinner"></div></div>;

    return (
        <div className="assignments-page">
            <div className="page-header">
                <h1>📚 Teacher Assignments</h1>
                <button className="btn-primary" onClick={() => { setShowCreateModal(true); setStatusMsg(null); }}>
                    + Create New Assignment
                </button>
            </div>

            <div className="assignments-grid">
                {assignments.length === 0 ? (
                    <div className="empty-state">
                        <h3>No assignments created yet.</h3>
                    </div>
                ) : (
                    assignments.map(assignment => (
                        <div key={assignment.id} className="assignment-card">
                            <div className="assignment-header-row">
                                <h3 className="assignment-title">{assignment.title}</h3>
                                <span className="badge-pending">{assignment.subject}</span>
                            </div>
                            <p>{assignment.description}</p>
                            <div className="assignment-meta">
                                <span>📅 Due: {new Date(assignment.deadline).toLocaleDateString()}</span>
                                <span>🏆 {assignment.max_points} pts</span>
                            </div>
                            <div className="assignment-actions">
                                <Link to={`/teacher/assignments/${assignment.id}/grade`} className="btn-outline">
                                    View Submissions
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Create Assignment</h2>
                            <button className="close-btn" onClick={() => { setShowCreateModal(false); setStatusMsg(null); }}>×</button>
                        </div>

                        {statusMsg && (
                            <div style={{
                                padding: '10px 14px',
                                borderRadius: '8px',
                                marginBottom: '12px',
                                background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
                                color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
                                fontWeight: '500'
                            }}>
                                {statusMsg.text}
                            </div>
                        )}

                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    className="field-input"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    className="field-input"
                                    rows="3"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Subject</label>
                                <input
                                    className="field-input"
                                    value={formData.subject}
                                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Deadline</label>
                                <input
                                    type="date"
                                    className="field-input"
                                    value={formData.deadline}
                                    onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Max Points</label>
                                <input
                                    type="number"
                                    className="field-input"
                                    value={formData.max_points}
                                    onChange={e => setFormData({ ...formData, max_points: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-submit" disabled={submitting}>
                                {submitting ? 'Creating...' : 'Create Assignment'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherAssignments;
