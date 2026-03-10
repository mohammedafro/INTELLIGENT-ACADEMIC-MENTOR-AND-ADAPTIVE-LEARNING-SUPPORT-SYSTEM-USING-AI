import React, { useState, useEffect } from 'react';
import '../styles/Assignments.css'; // Reusing styles

const TeacherAnnouncements = ({ user }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [statusMsg, setStatusMsg] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        content: ''
    });

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/announcements');
            const data = await response.json();
            setAnnouncements(data.announcements || []);
        } catch (error) {
            console.error('Error fetching announcements:', error);
        }
        setLoading(false);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMsg(null);
        try {
            const response = await fetch('/api/announcements/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    teacher_username: user.username
                })
            });
            const data = await response.json();
            if (response.ok) {
                setStatusMsg({ type: 'success', text: '✅ Announcement posted successfully!' });
                setTimeout(() => {
                    setShowCreateModal(false);
                    setFormData({ title: '', content: '' });
                    setStatusMsg(null);
                    fetchAnnouncements();
                }, 1200);
            } else {
                setStatusMsg({ type: 'error', text: `❌ ${data.error || 'Failed to post announcement'}` });
            }
        } catch (error) {
            console.error('Error posting announcement:', error);
            setStatusMsg({ type: 'error', text: '❌ Network error. Please try again.' });
        }
        setSubmitting(false);
    };

    if (loading) return <div className="dashboard-loading"><div className="spinner"></div></div>;

    return (
        <div className="assignments-page">
            <div className="page-header">
                <h1>📢 Announcements</h1>
                <button className="btn-primary" onClick={() => { setShowCreateModal(true); setStatusMsg(null); }}>
                    + Post Announcement
                </button>
            </div>

            <div className="announcements-list">
                {announcements.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📢</div>
                        <h3>No announcements yet.</h3>
                        <p>Click "Post Announcement" to send a message to all students.</p>
                    </div>
                ) : (
                    announcements.map(ann => (
                        <div key={ann.id} className="notification-card">
                            <div className="notification-header">
                                <h3>{ann.title}</h3>
                                <span className="time">{new Date(ann.posted_at).toLocaleString()}</span>
                            </div>
                            <p>{ann.content}</p>
                            <small>👨‍🏫 Posted by: {ann.teacher_name}</small>
                        </div>
                    ))
                )}
            </div>

            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Post Announcement</h2>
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
                                <label>Title *</label>
                                <input
                                    className="field-input"
                                    placeholder="e.g. Exam Schedule Update"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Content *</label>
                                <textarea
                                    className="field-input"
                                    rows="5"
                                    placeholder="Write your announcement here..."
                                    value={formData.content}
                                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-submit" disabled={submitting}>
                                {submitting ? 'Posting...' : 'Post Announcement'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherAnnouncements;

