import React, { useState } from 'react';
import '../styles/EssayEvaluator.css';

const EssayEvaluator = ({ user }) => {
  const [essayText, setEssayText] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEvaluate = async () => {
    if (!essayText.trim()) {
      alert('Please enter your essay text');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/essay/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ essay_text: essayText, username: user?.username || 'student' })
      });
      const data = await response.json();
      setEvaluation(data);
    } catch (error) {
      console.error('Error evaluating essay:', error);
    }
    setLoading(false);
  };

  return (
    <div className="essay-evaluator-page">
      <div className="page-header">
        <h1>✍️ NLP Essay Evaluation</h1>
        <p className="subtitle">Get AI-powered feedback on your essays</p>
      </div>

      {!evaluation ? (
        <div className="input-section">
          <div className="editor-card">
            <h2>Enter Your Essay</h2>
            <textarea
              className="essay-textarea"
              rows="15"
              placeholder="Paste or type your essay here..."
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
            />
            <div className="editor-footer">
              <span className="word-count">{essayText.split(/\s+/).filter(w => w).length} words</span>
              <button className="btn-evaluate" onClick={handleEvaluate} disabled={loading}>
                {loading ? 'Evaluating...' : 'Evaluate Essay'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="results-section">
          <div className="scores-grid">
            <div className="score-card overall">
              <h3>Overall Score</h3>
              <div className="score-circle">{evaluation.overall_score}/100</div>
            </div>
            <div className="score-card">
              <h3>Grammar</h3>
              <div className="score-value">{evaluation.grammar_score}/100</div>
            </div>
            <div className="score-card">
              <h3>Coherence</h3>
              <div className="score-value">{evaluation.coherence_score}/100</div>
            </div>
            <div className="score-card">
              <h3>Vocabulary</h3>
              <div className="score-value">{evaluation.vocabulary_score}/100</div>
            </div>
          </div>

          <div className="feedback-grid">
            <div className="feedback-card strengths">
              <h3>✅ Strengths</h3>
              <ul>
                {evaluation.feedback.strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="feedback-card improvements">
              <h3>💡 Areas for Improvement</h3>
              <ul>
                {evaluation.feedback.improvements.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="suggestions-section">
            <h3>📝 Suggestions</h3>
            {evaluation.suggestions.map((suggestion, idx) => (
              <div key={idx} className="suggestion-item">
                <span className="suggestion-icon">💡</span>
                <p>{suggestion}</p>
              </div>
            ))}
          </div>

          <button className="btn-new-evaluation" onClick={() => { setEvaluation(null); setEssayText(''); }}>
            Evaluate Another Essay
          </button>
        </div>
      )}
    </div>
  );
};

export default EssayEvaluator;
