import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/MyProfile.css';

export default function MyProfile() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
    skills: '',
    education: '',
    experience: '',
    avatar: '👤'
  });

  const [formData, setFormData] = useState(profile);

  useEffect(() => {
    // Load profile from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const savedProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    setProfile({
      fullName: savedProfile.fullName || user.name || 'User',
      email: savedProfile.email || user.email || '',
      phone: savedProfile.phone || '',
      location: savedProfile.location || '',
      bio: savedProfile.bio || '',
      skills: savedProfile.skills || '',
      education: savedProfile.education || '',
      experience: savedProfile.experience || '',
      avatar: savedProfile.avatar || '👤'
    });
    
    setFormData({
      fullName: savedProfile.fullName || user.name || 'User',
      email: savedProfile.email || user.email || '',
      phone: savedProfile.phone || '',
      location: savedProfile.location || '',
      bio: savedProfile.bio || '',
      skills: savedProfile.skills || '',
      education: savedProfile.education || '',
      experience: savedProfile.experience || '',
      avatar: savedProfile.avatar || '👤'
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    setProfile(formData);
    localStorage.setItem('userProfile', JSON.stringify(formData));
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('userProfile');
    navigate('/login');
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-cover"></div>
        <div className="profile-avatar-section">
          <div className="profile-avatar">{profile.avatar}</div>
          <h1 className="profile-name">{profile.fullName}</h1>
          <p className="profile-email">{profile.email}</p>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <div className="profile-card">
            <div className="card-header">
              <h3>Quick Info</h3>
              {!isEditing && (
                <button className="btn-edit" onClick={() => setIsEditing(true)}>
                  ✎ Edit
                </button>
              )}
            </div>
            <div className="quick-info">
              <div className="info-item">
                <span className="info-label">📱 Phone</span>
                <span className="info-value">{profile.phone || 'Not provided'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">📍 Location</span>
                <span className="info-value">{profile.location || 'Not provided'}</span>
              </div>
            </div>
          </div>

          <div className="profile-card">
            <h3>Actions</h3>
            <button className="btn-action" onClick={() => navigate('/dashboard')}>
              ← Back to Dashboard
            </button>
            <button className="btn-logout" onClick={handleLogout}>
              🚪 Logout
            </button>
          </div>
        </div>

        <div className="profile-main">
          {!isEditing ? (
            <>
              <div className="profile-card">
                <h3>About Me</h3>
                <p className="bio-text">{profile.bio || 'No bio added yet'}</p>
              </div>

              <div className="profile-card">
                <h3>Skills</h3>
                <div className="skills-container">
                  {profile.skills ? (
                    profile.skills.split(',').map((skill, idx) => (
                      <span key={idx} className="skill-tag">{skill.trim()}</span>
                    ))
                  ) : (
                    <p className="no-data">No skills added yet</p>
                  )}
                </div>
              </div>

              <div className="profile-card">
                <h3>Education</h3>
                <p className="education-text">{profile.education || 'No education details added'}</p>
              </div>

              <div className="profile-card">
                <h3>Experience</h3>
                <p className="experience-text">{profile.experience || 'No experience details added'}</p>
              </div>
            </>
          ) : (
            <div className="edit-form">
              <h2>Edit Your Profile</h2>
              
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  disabled
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Your phone number"
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="City, Country"
                />
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Tell us about yourself"
                  rows="4"
                />
              </div>

              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <textarea
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="e.g., JavaScript, React, Python, Data Analysis"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Education</label>
                <textarea
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Your educational background"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Experience</label>
                <textarea
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Your professional experience"
                  rows="3"
                />
              </div>

              <div className="form-buttons">
                <button className="btn-save" onClick={handleSave}>
                  ✓ Save Changes
                </button>
                <button className="btn-cancel" onClick={handleCancel}>
                  ✕ Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
