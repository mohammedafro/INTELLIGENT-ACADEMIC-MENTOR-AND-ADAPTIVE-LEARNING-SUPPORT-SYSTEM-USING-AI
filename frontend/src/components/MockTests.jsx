import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import '../styles/MockTests.css';

const MockTests = ({ user }) => {
  const { t } = useTranslation();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTest, setActiveTest] = useState(null);
  const [testSession, setTestSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    fetchTests();
  }, []);

  useEffect(() => {
    if (timeRemaining && timeRemaining > 0 && testSession) {
      const timer = setTimeout(() => setTimeRemaining(timeRemaining - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0) {
      handleSubmitTest();
    }
  }, [timeRemaining]);

  const fetchTests = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/tests/available');
      const data = await response.json();
      setTests(data.tests || []);
    } catch (error) {
      console.error('Error fetching tests:', error);
    }
    setLoading(false);
  };

  const handleStartTest = async (test) => {
    try {
      const response = await fetch(`/api/tests/${test.id}/start`, {
        method: 'POST'
      });
      const session = await response.json();
      setActiveTest(test);
      setTestSession(session);
      setTimeRemaining(test.duration * 60); // Convert to seconds
      setCurrentQuestion(0);
      setAnswers({});
    } catch (error) {
      console.error('Error starting test:', error);
    }
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmitTest = async () => {
    try {
      const response = await fetch(`/api/tests/${activeTest.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: Object.values(answers) })
      });
      const result = await response.json();
      setTestResult(result);
      setTestSession(null);
    } catch (error) {
      console.error('Error submitting test:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getDifficultyBadge = (difficulty) => {
    const badges = {
      'Beginner': 'badge-easy',
      'Intermediate': 'badge-medium',
      'Advanced': 'badge-hard'
    };
    return <span className={`difficulty-badge ${badges[difficulty]}`}>{difficulty}</span>;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  // Test in progress
  if (testSession) {
    const question = testSession.questions[currentQuestion];
    return (
      <div className="test-session-container">
        <div className="test-header-bar">
          <h2>{activeTest.title}</h2>
          <div className="test-progress-info">
            <span className="question-counter">
              {t('mockTests.question')} {currentQuestion + 1} / {testSession.questions.length}
            </span>
            <span className={`timer ${timeRemaining < 300 ? 'urgent' : ''}`}>
              ⏱️ {formatTime(timeRemaining)}
            </span>
          </div>
        </div>

        <div className="question-card">
          <h3 className="question-text">{question.question}</h3>
          
          {question.type === 'mcq' && (
            <div className="options-list">
              {question.options.map((option, idx) => (
                <label key={idx} className="option-item">
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    checked={answers[question.id] === option}
                    onChange={() => handleAnswerSelect(question.id, option)}
                  />
                  <span className="option-text">{option}</span>
                </label>
              ))}
            </div>
          )}

          {question.type === 'text' && (
            <textarea
              className="text-answer"
              rows="6"
              placeholder="Enter your answer here..."
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerSelect(question.id, e.target.value)}
            />
          )}
        </div>

        <div className="test-nav-buttons">
          <button
            className="btn-prev"
            onClick={() => setCurrentQuestion(currentQuestion - 1)}
            disabled={currentQuestion === 0}
          >
            ← {t('mockTests.previous')}
          </button>
          <button className="btn-flag">🚩 Flag for Review</button>
          {currentQuestion < testSession.questions.length - 1 ? (
            <button
              className="btn-next"
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
            >
              {t('mockTests.next')} →
            </button>
          ) : (
            <button className="btn-submit-test" onClick={handleSubmitTest}>
              {t('mockTests.submitTest')}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Test result display
  if (testResult) {
    return (
      <div className="test-result-container">
        <div className="result-hero">
          <div className={`result-circle ${testResult.pass_status === 'Pass' ? 'pass' : 'fail'}`}>
            <span className="result-score">{testResult.score}%</span>
          </div>
          <h2 className="result-status">{testResult.pass_status}!</h2>
          <p className="result-feedback">{testResult.feedback}</p>
        </div>

        <div className="result-stats-grid">
          <div className="stat-box">
            <div className="stat-value">{testResult.correct_answers}</div>
            <div className="stat-label">{t('mockTests.correct')}</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{testResult.total_questions - testResult.correct_answers}</div>
            <div className="stat-label">{t('mockTests.incorrect')}</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{testResult.time_taken}</div>
            <div className="stat-label">Time Taken</div>
          </div>
        </div>

        <div className="result-actions">
          <button className="btn-review">📊 Review Answers</button>
          <button className="btn-retry" onClick={() => { setTestResult(null); setActiveTest(null); }}>
            🔄 {t('mockTests.retake')}
          </button>
        </div>
      </div>
    );
  }

  // Tests list
  return (
    <div className="mock-tests-page">
      <div className="page-header">
        <h1>📝 {t('mockTests.title')}</h1>
        <p className="subtitle">Test your knowledge with timed assessments</p>
      </div>

      <div className="tests-grid">
        {tests.map((test) => (
          <div key={test.id} className="test-card">
            <div className="test-card-header">
              <h3 className="test-title">{test.title}</h3>
              {getDifficultyBadge(test.difficulty)}
            </div>

            <div className="test-meta">
              <span className="test-subject">{test.subject}</span>
              <span className="test-type">{test.type.replace('_', ' ')}</span>
            </div>

            <div className="test-details">
              <div className="detail-item">
                <span className="detail-icon">⏱️</span>
                <span>{test.duration} minutes</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">❓</span>
                <span>{test.questions} questions</span>
              </div>
            </div>

            <div className="test-topics">
              <strong>Topics:</strong>
              <div className="topics-list">
                {test.topics.map((topic, idx) => (
                  <span key={idx} className="topic-tag">{topic}</span>
                ))}
              </div>
            </div>

            <button className="btn-start-test" onClick={() => handleStartTest(test)}>
              {t('mockTests.startTest')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MockTests;
