import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import CareerPathwayCard from './CareerPathwayCard';
import CareerAdvisor from './CareerAdvisor';
import '../styles/ImprovedDashboard.css';

export default function Dashboard() {
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [careerProgress, setCareerProgress] = useState(0);
  const [skillsProgress, setSkillsProgress] = useState(0);
  const [learningProgress, setLearningProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    setTimeout(() => {
      setCareerProgress(68);
      setSkillsProgress(82);
      setLearningProgress(45);
      setIsLoading(false);
    }, 500);
  }, []);

  const ProgressBar = ({ percentage, color = '#667eea' }) => (
    <div className="progress-container">
      <div className="progress-bar-bg">
        <div
          className="progress-bar-fill"
          style={{
            width: `${percentage}%`,
            background: color,
            transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
        ></div>
      </div>
      <span className="progress-percentage">{percentage}%</span>
    </div>
  );

  return (
    <div className="improved-dashboard">
      {/* Hero Section */}
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1>{t('dashboard.welcome')}, <span className="user-name">{user.name || user.username || 'Learner'}</span>! 👋</h1>
          <p>{t('dashboard.overallProgress')} — {t('common.loading', { defaultValue: "Let's make progress together!" })}</p>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <span className="stat-icon">🎯</span>
            <div>
              <p className="stat-value">9+</p>
              <p className="stat-label">{t('dashboard.studyHours', { defaultValue: 'Career Paths' })}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">📊</span>
            <div>
              <p className="stat-value">1000+</p>
              <p className="stat-label">{t('common.viewAll', { defaultValue: 'Resources' })}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="dashboard-main">
        {/* Quick Stats Cards Section */}
        <section className="quick-stats-section">
          <h2 className="section-title">{t('dashboard.overallProgress')}</h2>
          <div className="cards-grid cards-3col">
            {/* Career Prediction Card */}
            <div className="dashboard-card career-card">
              <div className="card-header">
                <div className="card-icon-wrapper career-icon">
                  <span className="card-icon">🎯</span>
                </div>
                <div>
                  <h3>Career Prediction</h3>
                  <p className="card-subtitle">Your AI-recommended path</p>
                </div>
              </div>
              <div className="card-content">
                {isLoading ? (
                  <div className="skeleton-text"></div>
                ) : (
                  <>
                    <div className="prediction-result">
                      <p className="predicted-career">Data Scientist</p>
                      <p className="confidence">Confidence: 78%</p>
                    </div>
                    <ProgressBar percentage={careerProgress} color="#667eea" />
                  </>
                )}
              </div>
              <a href="/career-advisor" className="card-action">View Details →</a>
            </div>

            {/* Skill Assessment Card */}
            <div className="dashboard-card skill-card">
              <div className="card-header">
                <div className="card-icon-wrapper skill-icon">
                  <span className="card-icon">💻</span>
                </div>
                <div>
                  <h3>Skill Assessment</h3>
                  <p className="card-subtitle">Current skill level</p>
                </div>
              </div>
              <div className="card-content">
                {isLoading ? (
                  <div className="skeleton-text"></div>
                ) : (
                  <>
                    <div className="skill-level">
                      <p className="level-name">Advanced</p>
                      <p className="level-desc">7 of 10 skills mastered</p>
                    </div>
                    <ProgressBar percentage={skillsProgress} color="#10b981" />
                  </>
                )}
              </div>
              <a href="/skill-assessment" className="card-action">Take Assessment →</a>
            </div>

            {/* Learning Path Card */}
            <div className="dashboard-card learning-card">
              <div className="card-header">
                <div className="card-icon-wrapper learning-icon">
                  <span className="card-icon">📚</span>
                </div>
                <div>
                  <h3>Learning Path</h3>
                  <p className="card-subtitle">Personalized roadmap</p>
                </div>
              </div>
              <div className="card-content">
                {isLoading ? (
                  <div className="skeleton-text"></div>
                ) : (
                  <>
                    <div className="learning-stats">
                      <p className="completed">5 of 12 completed</p>
                      <p className="next-topic">Next: Advanced Python</p>
                    </div>
                    <ProgressBar percentage={learningProgress} color="#f59e0b" />
                  </>
                )}
              </div>
              <a href="/learning-path" className="card-action">Continue Learning →</a>
            </div>
          </div>
        </section>

        {/* Career Advisor Section */}
        <section className="advisor-section">
          <div className="section-header">
            <div className="section-title-wrapper">
              <h2 className="section-title">🤖 Career Advisor</h2>
              <p className="section-subtitle">Get personalized recommendations based on your profile</p>
            </div>
          </div>
          <CareerAdvisor />
        </section>

        {/* Sample Pathways Section */}
        <section className="pathways-section">
          <div className="section-header">
            <div className="section-title-wrapper">
              <h2 className="section-title">📚 Explore Career Pathways</h2>
              <p className="section-subtitle">Popular paths with curated learning resources</p>
            </div>
          </div>
          <div className="cards-grid cards-3col">
            <CareerPathwayCard 
              title="Data Science" 
              icon="📊"
              skills={["Python", "SQL", "Statistics", "Machine Learning"]} 
              resources={[
                { title: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
                { title: 'DataCamp', url: 'https://www.datacamp.com' }
              ]} 
            />
            <CareerPathwayCard 
              title="Software Engineering" 
              icon="💻"
              skills={["JavaScript", "Python", "System Design", "Git"]} 
              resources={[
                { title: 'LeetCode', url: 'https://www.leetcode.com' },
                { title: 'GitHub', url: 'https://www.github.com' }
              ]} 
            />
            <CareerPathwayCard 
              title="Web Development" 
              icon="🌐"
              skills={["React", "Node.js", "CSS", "Database Design"]} 
              resources={[
                { title: 'FreeCodeCamp', url: 'https://www.freecodecamp.org' },
                { title: 'MDN Web Docs', url: 'https://developer.mozilla.org' }
              ]} 
            />
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section">
          <h2 className="section-title">✨ Why Choose SkillFusion?</h2>
          <div className="cards-grid cards-4col">
            <div className="feature-card">
              <span className="feature-icon">🎓</span>
              <h4>Personalized</h4>
              <p>Tailored recommendations based on your unique profile</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">📈</span>
              <h4>Data-Driven</h4>
              <p>1,195+ real student profiles analyzed</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🚀</span>
              <h4>Real-Time</h4>
              <p>Market-aligned recommendations</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🎯</span>
              <h4>Goal-Oriented</h4>
              <p>Clear pathways and milestones</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
