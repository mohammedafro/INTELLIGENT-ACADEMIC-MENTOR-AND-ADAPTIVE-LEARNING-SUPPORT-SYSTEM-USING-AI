import React from 'react';
import '../styles/CareerPathwayCard.css';

export default function CareerPathwayCard({
  title = 'Sample Career',
  skills = ['Skill A', 'Skill B'],
  resources = [],
  onExplore
}) {
  return (
    <div className="career-pathway-card">
      <div className="card-header">
        <h3>{title}</h3>
      </div>

      {skills && skills.length > 0 && (
        <div className="skills-section">
          <h4>📚 Key Skills</h4>
          <div className="skills-list">
            {skills.map((s, i) => (
              <span key={i} className="skill-badge">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {resources && resources.length > 0 && (
        <div className="resources-section">
          <h4>📖 Learning Resources</h4>
          <div className="resources-list">
            {resources.map((r, i) => (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="resource-link"
              >
                <span className="resource-icon">→</span>
                <span className="resource-text">{r.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="card-footer">
        <button className="btn-explore" onClick={onExplore}>Explore This Path</button>
      </div>
    </div>
  );
}
