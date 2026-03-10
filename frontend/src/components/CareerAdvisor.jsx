import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CareerPathwayCard from './CareerPathwayCard';
import '../styles/CareerAdvisor.css';

export default function CareerAdvisor() {
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const payload = {
      profile: {
        skills,
        interests,
        cgpa: cgpa ? Number(cgpa) : null
      }
    };
    try {
      console.log('Sending payload:', payload);
      const res = await fetch('/api/predict_profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      console.log('Response status:', res.status);
      const data = await res.json();
      console.log('Response data:', data);

      if (!res.ok) {
        throw new Error(data.error || 'Request failed');
      }
      setResults(data.predictions || []);
    } catch (err) {
      console.error('Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const navigate = useNavigate();

  function handleExplore(careerTitle) {
    navigate('/learning-path', { state: { career: careerTitle } });
  }

  return (
    <div className="career-advisor">
      <form onSubmit={handleSubmit} className="advisor-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="skills">Your Skills</label>
            <input
              id="skills"
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g., Python, JavaScript, SQL"
              className="form-input"
            />
            <small>Separate multiple skills with commas</small>
          </div>

          <div className="form-group">
            <label htmlFor="interests">Your Interests</label>
            <input
              id="interests"
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g., Web Development, AI, Data Analysis"
              className="form-input"
            />
            <small>What interests you most?</small>
          </div>

          <div className="form-group">
            <label htmlFor="cgpa">CGPA / GPA</label>
            <input
              id="cgpa"
              type="number"
              value={cgpa}
              onChange={(e) => setCgpa(e.target.value)}
              placeholder="e.g., 3.5"
              step="0.01"
              min="0"
              max="4"
              className="form-input"
            />
            <small>Out of 4.0</small>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <>
                <span className="spinner"></span> Analyzing...
              </>
            ) : (
              '🚀 Get Career Recommendations'
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
      )}

      {results && results.length === 0 && (
        <div className="alert alert-warning">
          <strong>No strong matches found.</strong> Try adjusting your skills or interests.
        </div>
      )}

      {results && results.length > 0 && (
        <div className="results-section">
          <h3>🎯 Your Top Career Matches</h3>
          <div className="results-container">
            {results.map((r, idx) => (
              <div key={idx} className="result-item">
                <div className="result-header">
                  <div>
                    <h4>{r.career}</h4>
                    <div className="match-score">
                      <div className="score-bar">
                        <div
                          className="score-fill"
                          style={{ width: `${(r.score || 0) * 100}%` }}
                        ></div>
                      </div>
                      <span className="score-text">
                        {Math.round((r.score || 0) * 100)}% Match
                      </span>
                    </div>
                  </div>
                </div>
                <CareerPathwayCard
                  title={r.career}
                  skills={[]}
                  resources={r.resources || []}
                  onExplore={() => handleExplore(r.career)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
