import React, { useState, useEffect } from 'react';
import '../styles/PeerCollaboration.css';

const PeerCollaboration = ({ user }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/collaboration/groups');
      const data = await response.json();
      setGroups(data.groups || []);
    } catch (error) {
      console.error('Error fetching groups:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="dashboard-loading"><div className="spinner"></div><p>Loading study groups...</p></div>;
  }

  return (
    <div className="collaboration-page">
      <div className="page-header">
        <div>
          <h1>👥 Peer Collaboration Hub</h1>
          <p className="subtitle">Join study groups and collaborate with peers</p>
        </div>
        <button className="btn-create-group">+ Create Study Group</button>
      </div>

      <div className="groups-grid">
        {groups.map((group) => (
          <div key={group.id} className="group-card">
            <div className="group-header">
              <div className="group-icon">👥</div>
              <div className={`status-indicator ${group.active ? 'active' : 'inactive'}`}>
                {group.active ? 'Active' : 'Inactive'}
              </div>
            </div>
            <h3 className="group-name">{group.name}</h3>
            <p className="group-subject">📚 {group.subject}</p>
            <p className="group-description">{group.description}</p>
            <div className="group-footer">
              <span className="members-count">{group.members} members</span>
              <button className="btn-join">Join Group</button>
            </div>
          </div>
        ))}
      </div>

      <div className="features-section">
        <h2>Collaboration Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Discussion Forums</h3>
            <p>Engage in topic-based discussions</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📁</div>
            <h3>Resource Sharing</h3>
            <p>Share study materials and notes</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">❓</div>
            <h3>Doubt Solving</h3>
            <p>Get help from peers quickly</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Collaborative Notes</h3>
            <p>Create and edit notes together</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PeerCollaboration;
