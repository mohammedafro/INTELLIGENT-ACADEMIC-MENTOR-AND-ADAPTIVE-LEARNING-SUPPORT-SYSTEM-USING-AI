import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import '../styles/Navbar.css';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [learningDropdown, setLearningDropdown] = useState(false);
  const [academicDropdown, setAcademicDropdown] = useState(false);
  const [progressDropdown, setProgressDropdown] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('user');
    setIsProfileOpen(false);
    navigate('/login');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/dashboard" className="navbar-logo">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">Academic Mentor AI</span>
        </Link>

        {/* Hamburger Menu */}
        <div className={`hamburger ${isMenuOpen ? 'active' : ''}`} onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>

        {/* Nav Menu */}
        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          {user ? (
            <>
              <li className="nav-item">
                <Link to="/dashboard" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                  📊 {t('nav.dashboard')}
                </Link>
              </li>

              {/* Learning Dropdown */}
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle"
                  onClick={() => setLearningDropdown(!learningDropdown)}
                >
                  🎓 {t('nav.learning')} <span className={`dropdown-arrow ${learningDropdown ? 'open' : ''}`}>▼</span>
                </button>
                {learningDropdown && (
                  <div className="dropdown-menu">
                    <Link to="/learning-path" className="dropdown-item" onClick={() => { setLearningDropdown(false); setIsMenuOpen(false); }}>
                      🧠 {t('nav.learningPath')}
                    </Link>
                    <Link to="/assessment" className="dropdown-item" onClick={() => { setLearningDropdown(false); setIsMenuOpen(false); }}>
                      📝 {t('nav.skillAssessment')}
                    </Link>
                    <Link to="/learning-style" className="dropdown-item" onClick={() => { setLearningDropdown(false); setIsMenuOpen(false); }}>
                      🎨 {t('nav.learningStyle')}
                    </Link>
                    <Link to="/study-planner" className="dropdown-item" onClick={() => { setLearningDropdown(false); setIsMenuOpen(false); }}>
                      📅 {t('nav.studyPlanner')}
                    </Link>
                    <Link to="/chatbot" className="dropdown-item" onClick={() => { setLearningDropdown(false); setIsMenuOpen(false); }}>
                      💬 {t('nav.aiChatbot')}
                    </Link>
                  </div>
                )}
              </li>

              {/* Academic Work Dropdown */}
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle"
                  onClick={() => setAcademicDropdown(!academicDropdown)}
                >
                  📚 {t('nav.academic')} <span className={`dropdown-arrow ${academicDropdown ? 'open' : ''}`}>▼</span>
                </button>
                {academicDropdown && (
                  <div className="dropdown-menu">
                    <Link to="/assignments" className="dropdown-item" onClick={() => { setAcademicDropdown(false); setIsMenuOpen(false); }}>
                      📝 {t('nav.assignments')}
                    </Link>
                    <Link to="/announcements" className="dropdown-item" onClick={() => { setAcademicDropdown(false); setIsMenuOpen(false); }}>
                      📢 {t('nav.announcements')}
                    </Link>
                    <Link to="/mock-tests" className="dropdown-item" onClick={() => { setAcademicDropdown(false); setIsMenuOpen(false); }}>
                      ✍️ {t('nav.mockTests')}
                    </Link>
                    <Link to="/essay-evaluator" className="dropdown-item" onClick={() => { setAcademicDropdown(false); setIsMenuOpen(false); }}>
                      📄 {t('nav.essayEvaluator')}
                    </Link>
                    <Link to="/goals" className="dropdown-item" onClick={() => { setAcademicDropdown(false); setIsMenuOpen(false); }}>
                      🎯 {t('nav.goals')}
                    </Link>
                  </div>
                )}
              </li>

              {/* Progress & Collaboration Dropdown */}
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle"
                  onClick={() => setProgressDropdown(!progressDropdown)}
                >
                  📈 {t('nav.progress')} <span className={`dropdown-arrow ${progressDropdown ? 'open' : ''}`}>▼</span>
                </button>
                {progressDropdown && (
                  <div className="dropdown-menu">
                    <Link to="/achievements" className="dropdown-item" onClick={() => { setProgressDropdown(false); setIsMenuOpen(false); }}>
                      🏆 {t('nav.achievements')}
                    </Link>
                    <Link to="/attendance" className="dropdown-item" onClick={() => { setProgressDropdown(false); setIsMenuOpen(false); }}>
                      📊 {t('nav.attendance')}
                    </Link>
                    <Link to="/collaboration" className="dropdown-item" onClick={() => { setProgressDropdown(false); setIsMenuOpen(false); }}>
                      👥 {t('nav.collaboration')}
                    </Link>
                    <Link to="/notifications" className="dropdown-item" onClick={() => { setProgressDropdown(false); setIsMenuOpen(false); }}>
                      🔔 {t('nav.notifications')}
                    </Link>
                  </div>
                )}
              </li>

              {(user?.role === 'teacher' || user?.role === 'mentor') && (
                <li className="nav-item">
                  <Link to="/teacher-dashboard" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                    👨‍🏫 {t('nav.teacher')}
                  </Link>
                </li>
              )}
              <li className="nav-item profile-dropdown">
                <button
                  className="nav-link profile-btn"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  <span className="profile-avatar">{(user.username || user.name || user.email || '?').charAt(0).toUpperCase()}</span>
                  <span>{user.username || user.name || user.email}</span>
                  <span className={`dropdown-arrow ${isProfileOpen ? 'open' : ''}`}>▼</span>
                </button>
                {isProfileOpen && (
                  <div className="dropdown-menu active">
                    <Link to="/profile" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                      👤 {t('nav.myProfile')}
                    </Link>
                    <Link to="/settings" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                      ⚙️ {t('nav.settings')}
                    </Link>
                    <button onClick={handleLogout} className="dropdown-item logout">
                      🚪 {t('nav.logout')}
                    </button>
                  </div>
                )}
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link btn-login" onClick={() => setIsMenuOpen(false)}>
                  {t('nav.login')}
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/login" className="nav-link btn-signup" onClick={() => setIsMenuOpen(false)}>
                  {t('nav.signUp')}
                </Link>
              </li>
            </>
          )}
        </ul>
        <div className="navbar-lang-switcher">
          <LanguageSwitcher />
        </div>
      </div>
    </nav>
  );
}
