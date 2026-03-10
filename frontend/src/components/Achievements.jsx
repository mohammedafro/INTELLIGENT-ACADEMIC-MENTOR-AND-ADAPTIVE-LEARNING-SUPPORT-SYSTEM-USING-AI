import React, { useState, useEffect } from 'react';
import '../styles/Achievements.css';

export default function Achievements() {
  const [achievements, setAchievements] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const response = await fetch(`/api/gamification/${user.username}/achievements`);
      const data = await response.json();
      setAchievements(data);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="loading">Loading achievements...</div>;
  }

  return (
    <div className="achievements-container">
      <div className="page-header">
        <h1>🏆 Achievements & Gamification</h1>
        <p>Track your progress and earn rewards</p>
      </div>

      <div className="level-section">
        <div className="level-card">
          <h2>Level {achievements?.level}</h2>
          <div className="xp-bar">
            <div 
              className="xp-fill" 
              style={{ width: `${(achievements?.total_xp / achievements?.next_level_xp) * 100}%` }}
            ></div>
          </div>
          <p>{achievements?.total_xp} / {achievements?.next_level_xp} XP</p>
        </div>

        <div className="leaderboard-card">
          <h3>🏅 Leaderboard Rank</h3>
          <div className="rank-display">#{achievements?.leaderboard_rank}</div>
        </div>
      </div>

      <div className="badges-section">
        <h2>🎖️ Badges</h2>
        <div className="badges-grid">
          {achievements?.badges?.map((badge, idx) => (
            <div key={idx} className={`badge-card ${badge.earned ? 'earned' : 'locked'}`}>
              <div className="badge-icon">{badge.icon}</div>
              <h3>{badge.name}</h3>
              <span className="badge-status">
                {badge.earned ? '✓ Earned' : '🔒 Locked'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="points-breakdown">
        <h2>📊 Points Breakdown</h2>
        <div className="points-grid">
          {Object.entries(achievements?.points_breakdown || {}).map(([key, value]) => (
            <div key={key} className="point-item">
              <span className="point-label">{key.replace(/_/g, ' ')}</span>
              <span className="point-value">{value} XP</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
