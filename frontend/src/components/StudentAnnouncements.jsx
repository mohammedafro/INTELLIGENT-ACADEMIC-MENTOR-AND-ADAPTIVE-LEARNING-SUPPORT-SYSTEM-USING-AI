import React, { useState, useEffect } from 'react';
import '../styles/Notifications.css';
import '../styles/Assignments.css';

const StudentAnnouncements = ({ user }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/announcements');
            if (!response.ok) throw new Error('Failed to load announcements');
            const data = await response.json();
            setAnnouncements(data.announcements || []);
        } catch (err) {
            console.error('Error fetching announcements:', err);
            setError('Could not load announcements. Please try again later.');
        }
        setLoading(false);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading announcements...</p>
            </div>
        );
    }

    return (
        <div className="notifications-page">
            <div className="page-header">
                <div>
                    <h1>📢 Announcements</h1>
                    <p className="subtitle">Messages from your teachers</p>
                </div>
                <div className="unread-badge">
                    {announcements.length} Total
                </div>
            </div>

            {error && (
                <div style={{
                    background: '#fee2e2',
                    color: '#991b1b',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    marginBottom: '16px'
                }}>
                    ⚠️ {error}
                </div>
            )}

            <div className="notifications-list">
                {announcements.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📢</div>
                        <h3>No announcements yet</h3>
                        <p>Your teachers haven't posted anything yet. Check back later!</p>
                    </div>
                ) : (
                    announcements.map((ann) => (
                        <div key={ann.id} className="notification-card unread priority-medium"
                            style={{ cursor: 'default' }}>
                            <div className="notification-icon">📢</div>
                            <div className="notification-content">
                                <div className="notification-header">
                                    <h3 className="notification-title">{ann.title}</h3>
                                </div>
                                <p className="notification-message">{ann.content}</p>
                                <div className="notification-footer">
                                    <span className="notification-time">
                                        🕐 {formatDate(ann.posted_at)}
                                    </span>
                                    <span className="notification-priority medium">
                                        👨‍🏫 {ann.teacher_name}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default StudentAnnouncements;
