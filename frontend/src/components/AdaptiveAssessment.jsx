import React, { useState } from 'react';
import '../styles/AdaptiveAssessment.css';

export default function AdaptiveAssessment() {
  const [sessionId, setSessionId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState('Python Basics');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const startAssessment = async () => {
    setLoading(true);
    setResults(null);
    setFeedback(null);
    try {
      const response = await fetch('/api/assessment/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          topic: topic
        })
      });
      const data = await response.json();
      setSessionId(data.session_id);
      setCurrentQuestion(data.question);
    } catch (error) {
      console.error('Error starting assessment:', error);
    }
    setLoading(false);
  };

  const submitAnswer = async () => {
    if (selectedAnswer === null) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/assessment/submit-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          question_id: currentQuestion.id,
          selected_answer: selectedAnswer
        })
      });
      const data = await response.json();
      
      setFeedback(data.feedback);
      
      if (data.assessment_complete) {
        setResults(data.results);
        setCurrentQuestion(null);
      } else {
        setTimeout(() => {
          setCurrentQuestion(data.next_question);
          setSelectedAnswer(null);
          setFeedback(null);
        }, 2000);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
    setLoading(false);
  };

  return (
    <div className="assessment-container">
      <div className="page-header">
        <h1>📝 Adaptive Assessment System</h1>
        <p>Questions adjust to your performance in real-time</p>
      </div>

      {!sessionId && !results && (
        <div className="start-assessment">
          <div className="assessment-intro">
            <h2>How It Works</h2>
            <ul>
              <li>✅ Questions adapt to your skill level</li>
              <li>✅ Get harder when you perform well</li>
              <li>✅ Get easier if you struggle</li>
              <li>✅ Detailed feedback on each answer</li>
            </ul>
          </div>

          <div className="topic-selector">
            <label>Select Topic:</label>
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="Python Basics">Python Basics</option>
              <option value="Data Structures">Data Structures</option>
              <option value="Algorithms">Algorithms</option>
              <option value="Web Development">Web Development</option>
            </select>
          </div>

          <button 
            className="btn-start-assessment"
            onClick={startAssessment}
            disabled={loading}
          >
            {loading ? 'Starting...' : '🚀 Start Assessment'}
          </button>
        </div>
      )}

      {currentQuestion && (
        <div className="question-container">
          <div className="question-header">
            <span className={`difficulty-badge ${currentQuestion.difficulty}`}>
              {currentQuestion.difficulty}
            </span>
            <span className="question-number">Question #{currentQuestion.id}</span>
          </div>

          <h2 className="question-text">{currentQuestion.question}</h2>

          <div className="options-container">
            {currentQuestion.options?.map((option, idx) => (
              <button
                key={idx}
                className={`option-btn ${selectedAnswer === idx ? 'selected' : ''}`}
                onClick={() => setSelectedAnswer(idx)}
                disabled={loading || feedback}
              >
                <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                <span className="option-text">{option}</span>
              </button>
            ))}
          </div>

          {feedback && (
            <div className={`feedback ${feedback.is_correct ? 'correct' : 'incorrect'}`}>
              <h3>{feedback.is_correct ? '✅ Correct!' : '❌ Incorrect'}</h3>
              <p>{feedback.explanation}</p>
            </div>
          )}

          {!feedback && (
            <button 
              className="btn-submit-answer"
              onClick={submitAnswer}
              disabled={selectedAnswer === null || loading}
            >
              {loading ? 'Submitting...' : 'Submit Answer'}
            </button>
          )}
        </div>
      )}

      {results && (
        <div className="results-container">
          <h2>🎉 Assessment Complete!</h2>
          
          <div className="score-display">
            <div className="score-circle">
              <span className="score-value">{results.score}%</span>
            </div>
            <h3 className="performance-text">{results.performance}</h3>
          </div>

          <div className="results-stats">
            <div className="stat">
              <span className="stat-label">Correct Answers</span>
              <span className="stat-value">{results.correct_answers}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Total Questions</span>
              <span className="stat-value">{results.total_questions}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Accuracy</span>
              <span className="stat-value">{results.score}%</span>
            </div>
          </div>

          <button 
            className="btn-restart"
            onClick={() => {
              setSessionId(null);
              setCurrentQuestion(null);
              setResults(null);
              setFeedback(null);
              setSelectedAnswer(null);
            }}
          >
            Take Another Assessment
          </button>
        </div>
      )}
    </div>
  );
}
