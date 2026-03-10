import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/LearningPath.css';

export default function LearningPath() {
  const [learningPath, setLearningPath] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    subject: 'Python Programming',
    current_level: 'beginner',
    goals: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const location = useLocation();

  useEffect(() => {
    if (location.state && location.state.career) {
      setFormData(prev => ({
        ...prev,
        subject: location.state.career,
        goals: `Become a ${location.state.career}`
      }));
    }
  }, [location.state]);

  const generateLearningPath = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/learning-path/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          subject: formData.subject,
          current_level: formData.current_level,
          goals: formData.goals.split(',').map(g => g.trim()).filter(g => g)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate path');
      }

      setLearningPath(data);
    } catch (error) {
      console.error('Error generating learning path:', error);
      alert(`Error: ${error.message}. Please try logging in again.`);
    }
    setLoading(false);
  };

  return (
    <div className="learning-path-container">
      <div className="page-header">
        <h1>🧠 AI-Powered Learning Path Generator</h1>
        <p>Get a personalized learning roadmap tailored to your goals</p>
      </div>

      <div className="learning-path-form">
        <div className="form-group">
          <label>Subject</label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="e.g., Python Programming, Data Science"
          />
        </div>

        <div className="form-group">
          <label>Current Level</label>
          <select
            value={formData.current_level}
            onChange={(e) => setFormData({ ...formData, current_level: e.target.value })}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div className="form-group">
          <label>Your Goals (comma-separated)</label>
          <input
            type="text"
            value={formData.goals}
            onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
            placeholder="e.g., Master Python, Build Projects, Get Job"
          />
        </div>

        <button
          className="btn-generate"
          onClick={generateLearningPath}
          disabled={loading}
        >
          {loading ? 'Generating...' : '✨ Generate My Learning Path'}
        </button>
      </div>

      {learningPath && (
        <div className="learning-path-result">
          <div className="path-header">
            <h2>📚 Your Personalized Learning Path</h2>
            <div className="path-info">
              <span>📖 {learningPath.subject}</span>
              <span>⏱️ {learningPath.estimated_duration}</span>
              <span>📊 {learningPath.level}</span>
            </div>
          </div>

          <div className="modules-container">
            {learningPath.modules?.map((module, idx) => (
              <div key={idx} className={`module-card ${module.status}`}>
                <div className="module-header">
                  <h3>
                    <span className="module-number">{module.id}</span>
                    {module.title}
                  </h3>
                  <span className={`difficulty-badge ${module.difficulty}`}>
                    {module.difficulty}
                  </span>
                </div>
                <div className="module-topics">
                  {module.topics?.map((topic, i) => (
                    <span key={i} className="topic-tag">✓ {topic}</span>
                  ))}
                </div>
                <div className="module-footer">
                  <span>⏰ {module.duration}</span>
                  <span className={`status-badge ${module.status}`}>
                    {module.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="resources-section">
            <h3>📚 Recommended Resources</h3>
            <div className="resources-grid">
              {learningPath.recommended_resources?.map((resource, idx) => (
                <div key={idx} className="resource-card">
                  <span className="resource-type">{resource.type}</span>
                  <h4>{resource.title}</h4>
                  <a href={resource.link} target="_blank" rel="noopener noreferrer">
                    View Resource →
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
