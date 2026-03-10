import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../styles/ImprovedLogin.css';

/**
 * Improved Login & Authentication Page
 * Features:
 * ✅ Centered, floating login card with soft shadow
 * ✅ Icon-based input fields for visual clarity
 * ✅ Better visual hierarchy and typography
 * ✅ Smooth animations and micro-interactions
 * ✅ Responsive design (mobile-first)
 * ✅ Password strength indicator
 * ✅ Remember me & forgot password (skeleton)
 */

export default function ImprovedLogin() {
  const { t } = useTranslation();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  // ============ VALIDATION ============
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const getPasswordStrength = (pwd) => {
    if (pwd.length < 6) return { level: 'weak', color: '#ff4444', text: 'Weak' };
    if (pwd.length < 10) return { level: 'fair', color: '#ffaa00', text: 'Fair' };
    if (pwd.match(/[0-9]/) && pwd.match(/[A-Z]/) && pwd.match(/[^a-zA-Z0-9]/)) {
      return { level: 'strong', color: '#44aa44', text: 'Strong' };
    }
    return { level: 'good', color: '#44aa44', text: 'Good' };
  };

  // ============ FORM SUBMISSION ============
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (isSignUp) {
      if (!email) {
        setError('Email is required for sign up');
        return;
      }
      if (!validateEmail(email)) {
        setError('Please enter a valid email address');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = isSignUp 
        ? '/api/auth/register' 
        : '/api/auth/login';
      
      const payload = isSignUp 
        ? { username, email, password, role } 
        : { username, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      
      if (response.ok) {
        const user = data.user || { username, email, role: role || 'student' };
        localStorage.setItem('user', JSON.stringify(user));
        // Notify App.jsx to re-read user (same-tab storage events don't fire automatically)
        window.dispatchEvent(new Event('storage'));
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }
        navigate('/dashboard');
      } else {
        setError(data.error || (isSignUp 
          ? 'Sign up failed. This username might already exist.' 
          : 'Login failed. Check your credentials.'));
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Is the backend running at ?');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = isSignUp ? getPasswordStrength(password) : null;

  // ============ RENDER ============
  return (
    <div className="improved-login-container">
      {/* Animated background */}
      <div className="auth-background">
        <div className="auth-blob auth-blob-1"></div>
        <div className="auth-blob auth-blob-2"></div>
        <div className="auth-blob auth-blob-3"></div>
      </div>

      {/* Main content */}
      <div className="auth-content">
        {/* Login Card */}
        <div className="auth-card">
          {/* Header */}
          <div className="auth-header">
            <div className="auth-logo">
              <span className="logo-icon">🎓</span>
            </div>
            <h1>SkillFusion</h1>
            <p className="auth-tagline">
              {isSignUp ? t('login.createAccount') : t('login.title')}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            {/* Error Message */}
            {error && (
              <div className="error-alert">
                <span className="error-icon">⚠️</span>
                <span className="error-text">{error}</span>
              </div>
            )}

            {/* Username Field */}
            <div className="form-field">
              <label>{t('login.username')}</label>
              <div className="input-wrapper">
                <span className="field-icon">👤</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="johndoe"
                  className="field-input"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Email Field (Sign Up Only) */}
            {isSignUp && (
              <div className="form-field">
                <label>{t('login.email')}</label>
                <div className="input-wrapper">
                  <span className="field-icon">📧</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field-input"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Role Field (Sign Up Only) */}
            {isSignUp && (
              <div className="form-field">
                <label>{t('login.role')}</label>
                <div className="input-wrapper">
                  <span className="field-icon">🎯</span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="field-input field-select"
                    disabled={loading}
                  >
                    <option value="student">{t('login.student')}</option>
                    <option value="teacher">{t('login.teacher')}</option>
                    <option value="mentor">Mentor</option>
                  </select>
                </div>
              </div>
            )}

            {/* Password Field */}
            <div className="form-field">
              <label>{t('login.password')}</label>
              <div className="input-wrapper">
                <span className="field-icon">🔐</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field-input"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex="-1"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>

              {/* Password Strength Indicator (Sign Up Only) */}
              {isSignUp && password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div
                      className={`strength-fill strength-${passwordStrength.level}`}
                      style={{
                        width: password.length > 0 ? Math.min((password.length / 12) * 100, 100) + '%' : '0%'
                      }}
                    ></div>
                  </div>
                  <span className="strength-text" style={{ color: passwordStrength.color }}>
                    {passwordStrength.text}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password Field (Sign Up Only) */}
            {isSignUp && (
              <div className="form-field">
                <label>{t('login.confirmPassword')}</label>
                <div className="input-wrapper">
                  <span className="field-icon">✓</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`field-input ${confirmPassword && password !== confirmPassword ? 'mismatch' : ''}`}
                    disabled={loading}
                  />
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="field-error">Passwords do not match</p>
                )}
              </div>
            )}

            {/* Remember Me & Forgot Password (Login Only) */}
            {!isSignUp && (
              <div className="login-options">
                <label className="remember-me">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                  />
                  <span>{t('login.rememberMe')}</span>
                </label>
                <button type="button" className="forgot-password-btn" disabled={loading}>
                  {t('login.forgotPassword')}
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className={`auth-submit-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              <span className="btn-icon">
                {loading ? '⏳' : isSignUp ? '✓' : '→'}
              </span>
              <span className="btn-text">
                {loading
                  ? t('login.signingIn')
                  : isSignUp
                    ? t('login.register')
                    : t('login.signIn')}
              </span>
            </button>
          </form>

          {/* Footer */}
          <div className="auth-footer">
            <p>
              {isSignUp
                ? t('login.haveAccount')
                : t('login.noAccount')}
              {' '}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError('');
                  setPassword('');
                  setConfirmPassword('');
                }}
                className="toggle-auth-btn"
                disabled={loading}
              >
                {isSignUp ? t('login.signIn') : t('login.signUp', { defaultValue: 'Sign up' })}
              </button>
            </p>
          </div>

          {/* Demo Info */}
          <div className="demo-banner">
            <span className="demo-badge">Demo</span>
            <p><strong>Email:</strong> demo@example.com | <strong>Password:</strong> demo123</p>
          </div>
        </div>

        {/* Features Sidebar (Desktop Only) */}
        <div className="auth-features">
          <div className="features-content">
            <h2>Why SkillFusion? 🎓</h2>
            <ul className="features-list">
              <li>
                <span className="feature-icon">🎯</span>
                <div>
                  <strong>Smart Career Path</strong>
                  <p>AI-powered recommendations</p>
                </div>
              </li>
              <li>
                <span className="feature-icon">📈</span>
                <div>
                  <strong>Track Progress</strong>
                  <p>Real-time learning analytics</p>
                </div>
              </li>
              <li>
                <span className="feature-icon">💡</span>
                <div>
                  <strong>Skill Assessment</strong>
                  <p>Identify strengths & gaps</p>
                </div>
              </li>
              <li>
                <span className="feature-icon">🚀</span>
                <div>
                  <strong>Industry Ready</strong>
                  <p>Market-aligned training</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
