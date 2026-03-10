import React, { useState, useEffect } from 'react';
import '../styles/ImprovedSkillAssessment.css';

/**
 * Improved Skill Assessment Component
 * Features:
 * ✅ Step-by-step form with progress indicator
 * ✅ Sliders for rating-based questions
 * ✅ Radio buttons for multiple choice
 * ✅ Clear call-to-action buttons
 * ✅ Smooth transitions between steps
 * ✅ Summary before submission
 */

export default function SkillAssessment() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const steps = [
    {
      id: 'programming_language',
      title: 'Primary Programming Language',
      subtitle: 'Which language are you most proficient in?',
      type: 'radio',
      icon: '💻',
      options: [
        { text: 'Python', value: 10 },
        { text: 'JavaScript', value: 10 },
        { text: 'Java', value: 10 },
        { text: 'C++', value: 10 },
        { text: 'Still learning', value: 3 }
      ]
    },
    {
      id: 'dsa_level',
      title: 'Data Structures & Algorithms',
      subtitle: 'Rate your expertise with DSA concepts',
      type: 'slider',
      icon: '🔗',
      min: 0,
      max: 5,
      labels: ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master'],
      multiplier: 4
    },
    {
      id: 'frontend_level',
      title: 'Front-End Development',
      subtitle: 'How comfortable are you with UI/UX development?',
      type: 'slider',
      icon: '🎨',
      min: 0,
      max: 5,
      labels: ['Not Started', 'Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master'],
      multiplier: 4
    },
    {
      id: 'database_experience',
      title: 'Database Management',
      subtitle: 'Your experience with databases (SQL/NoSQL)',
      type: 'radio',
      icon: '🗄️',
      options: [
        { text: 'No experience', value: 0 },
        { text: 'Basic knowledge', value: 5 },
        { text: 'Moderate experience', value: 12 },
        { text: 'Advanced skills', value: 18 },
        { text: 'Expert level', value: 25 }
      ]
    },
    {
      id: 'problem_solving',
      title: 'Problem-Solving Skills',
      subtitle: 'Rate your problem-solving abilities',
      type: 'slider',
      icon: '🧩',
      min: 0,
      max: 5,
      labels: ['Very Weak', 'Weak', 'Average', 'Good', 'Excellent', 'Outstanding'],
      multiplier: 4
    },
    {
      id: 'system_design',
      title: 'System Design & Architecture',
      subtitle: 'Knowledge of designing scalable systems',
      type: 'slider',
      icon: '🏗️',
      min: 0,
      max: 5,
      labels: ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Expert', 'Architect'],
      multiplier: 4
    }
  ];

  const handleRadioChange = (value) => {
    setAnswers({
      ...answers,
      [steps[currentStep].id]: value
    });
  };

  const handleSliderChange = (value) => {
    setAnswers({
      ...answers,
      [steps[currentStep].id]: value
    });
  };

  const calculateScore = () => {
    let totalScore = 0;
    let maxScore = 0;

    steps.forEach((step) => {
      if (step.type === 'radio') {
        const selected = step.options.find(opt => opt.value === answers[step.id]);
        if (selected) {
          totalScore += selected.value;
        }
        maxScore += Math.max(...step.options.map(opt => opt.value));
      } else if (step.type === 'slider') {
        const sliderValue = answers[step.id] || 0;
        totalScore += sliderValue * step.multiplier;
        maxScore += step.max * step.multiplier;
      }
    });

    return Math.round((totalScore / maxScore) * 100);
  };

  const getSkillLevel = () => {
    const score = calculateScore();
    if (score >= 90) return { level: 'Expert', color: '#10b981', icon: '🌟' };
    if (score >= 75) return { level: 'Advanced', color: '#667eea', icon: '⭐' };
    if (score >= 60) return { level: 'Intermediate', color: '#f59e0b', icon: '✨' };
    if (score >= 45) return { level: 'Beginner', color: '#ef5350', icon: '🌱' };
    return { level: 'Novice', color: '#9ca3af', icon: '📚' };
  };

  const handleNext = () => {
    const currentStepId = steps[currentStep].id;
    if (!answers.hasOwnProperty(currentStepId)) {
      alert('Please select an answer before continuing');
      return;
    }

    setIsAnimating(true);
    setTimeout(() => {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setShowSummary(true);
      }
      setIsAnimating(false);
    }, 300);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(currentStep - 1);
        setIsAnimating(false);
      }, 300);
    }
  };

  const handleSubmit = () => {
    setShowResults(true);
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowSummary(false);
    setShowResults(false);
  };

  const progressPercentage = ((currentStep + 1) / steps.length) * 100;
  const skillLevel = getSkillLevel();
  const score = calculateScore();

  return (
    <div className="improved-skill-assessment">
      <div className="assessment-container">
        {/* Header */}
        <div className="assessment-header">
          <h1>⚡ Skill Assessment</h1>
          <p>Evaluate your technical expertise in 6 key areas</p>
        </div>

        {showResults ? (
          // Results Screen
          <div className="results-screen">
            <div className="results-card">
              <div className="score-display">
                <div className="score-circle">
                  <span className="score-value">{score}</span>
                  <span className="score-max">/100</span>
                </div>
                <div className="score-label">Your Score</div>
              </div>

              <div className="level-badge" style={{ borderColor: skillLevel.color }}>
                <span className="level-icon">{skillLevel.icon}</span>
                <span className="level-text" style={{ color: skillLevel.color }}>
                  {skillLevel.level}
                </span>
              </div>

              <div className="results-interpretation">
                <h3>Assessment Result</h3>
                {skillLevel.level === 'Expert' && (
                  <>
                    <p className="interpretation-title">You're an Expert! 🏆</p>
                    <p>Exceptional technical depth across all areas. Ready for senior/lead roles, architecture, or mentoring positions.</p>
                    <ul className="recommendations">
                      <li>📍 Consider tech lead, architect, or senior engineer roles</li>
                      <li>📍 Mentor junior developers and design scalable systems</li>
                      <li>📍 Stay updated with emerging technologies</li>
                    </ul>
                  </>
                )}
                {skillLevel.level === 'Advanced' && (
                  <>
                    <p className="interpretation-title">Advanced Proficiency! ⭐</p>
                    <p>Strong technical skills across multiple domains. Well-positioned for mid to senior positions.</p>
                    <ul className="recommendations">
                      <li>📍 Pursue mid-level or senior positions</li>
                      <li>📍 Specialize deeper in areas of interest</li>
                      <li>📍 Take on complex project leadership</li>
                    </ul>
                  </>
                )}
                {skillLevel.level === 'Intermediate' && (
                  <>
                    <p className="interpretation-title">Good Progress! ✨</p>
                    <p>Solid foundation with room to grow. Focus on mastering specific technologies.</p>
                    <ul className="recommendations">
                      <li>📍 Choose one area to deepen expertise</li>
                      <li>📍 Build real-world projects to solidify skills</li>
                      <li>📍 Learn from experienced developers</li>
                    </ul>
                  </>
                )}
                {skillLevel.level === 'Beginner' && (
                  <>
                    <p className="interpretation-title">Great Start! 🌱</p>
                    <p>Solid foundation with clear growth opportunities. Consistent practice will accelerate progress.</p>
                    <ul className="recommendations">
                      <li>📍 Master programming fundamentals</li>
                      <li>📍 Complete hands-on coding projects</li>
                      <li>📍 Collaborate with more experienced developers</li>
                    </ul>
                  </>
                )}
                {skillLevel.level === 'Novice' && (
                  <>
                    <p className="interpretation-title">You're Getting Started! 📚</p>
                    <p>Beginning your journey—keep learning and practice consistently.</p>
                    <ul className="recommendations">
                      <li>📍 Focus on core programming concepts</li>
                      <li>📍 Practice daily with coding challenges</li>
                      <li>📍 Build simple projects to apply knowledge</li>
                    </ul>
                  </>
                )}
              </div>

              <div className="results-actions">
                <button onClick={handleRestart} className="btn-primary">
                  🔄 Retake Assessment
                </button>
                <button 
                  onClick={() => window.location.href = '/dashboard'} 
                  className="btn-secondary"
                >
                  📊 Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        ) : showSummary ? (
          // Summary Screen
          <div className="summary-screen">
            <div className="summary-card">
              <h2>Review Your Answers</h2>
              <p className="summary-subtitle">Please review before submitting</p>

              <div className="answers-review">
                {steps.map((step, index) => {
                  const answer = answers[step.id];
                  let displayValue = '';

                  if (step.type === 'radio') {
                    displayValue = step.options.find(opt => opt.value === answer)?.text;
                  } else if (step.type === 'slider') {
                    displayValue = step.labels[answer] || 'Not answered';
                  }

                  return (
                    <div key={index} className="review-item">
                      <div className="review-step">
                        <span className="step-number">{index + 1}</span>
                        <div className="step-info">
                          <p className="step-title">{step.title}</p>
                          <p className="step-answer">{displayValue}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="summary-actions">
                <button onClick={() => setShowSummary(false)} className="btn-secondary">
                  ← Edit Answers
                </button>
                <button onClick={handleSubmit} className="btn-primary">
                  ✓ Submit Assessment
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Assessment Form
          <div className="assessment-form">
            {/* Progress Bar */}
            <div className="progress-section">
              <div className="progress-header">
                <div className="progress-info">
                  <h3>Step {currentStep + 1} of {steps.length}</h3>
                  <p>{steps[currentStep].title}</p>
                </div>
                <span className="progress-percent">{Math.round(progressPercentage)}%</span>
              </div>

              <div className="progress-bar-container">
                <div className="progress-bar-bg">
                  <div 
                    className="progress-bar-fill"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Step indicators */}
              <div className="step-indicators">
                {steps.map((step, index) => (
                  <div 
                    key={index}
                    className={`step-indicator ${index <= currentStep ? 'active' : ''} ${answers[step.id] ? 'answered' : ''}`}
                    title={step.title}
                  >
                    <span className="step-icon">{step.icon}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Question Card */}
            <div className={`question-card ${isAnimating ? 'fade-out' : 'fade-in'}`}>
              <div className="question-header">
                <span className="question-icon">{steps[currentStep].icon}</span>
                <div>
                  <h2>{steps[currentStep].title}</h2>
                  <p className="question-subtitle">{steps[currentStep].subtitle}</p>
                </div>
              </div>

              {/* Radio Button Questions */}
              {steps[currentStep].type === 'radio' && (
                <div className="options-container">
                  {steps[currentStep].options.map((option, index) => (
                    <label key={index} className="radio-option">
                      <input
                        type="radio"
                        name={steps[currentStep].id}
                        value={option.value}
                        checked={answers[steps[currentStep].id] === option.value}
                        onChange={() => handleRadioChange(option.value)}
                      />
                      <span className="radio-checkmark"></span>
                      <span className="radio-label">{option.text}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* Slider Questions */}
              {steps[currentStep].type === 'slider' && (
                <div className="slider-container">
                  <div className="slider-wrapper">
                    <input
                      type="range"
                      min={steps[currentStep].min}
                      max={steps[currentStep].max}
                      value={answers[steps[currentStep].id] || 0}
                      onChange={(e) => handleSliderChange(parseInt(e.target.value))}
                      className="slider-input"
                    />
                    <div className="slider-track">
                      <div 
                        className="slider-fill"
                        style={{ 
                          width: `${((answers[steps[currentStep].id] || 0) / steps[currentStep].max) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="slider-labels">
                    {steps[currentStep].labels.map((label, index) => (
                      <span 
                        key={index} 
                        className={`label-item ${answers[steps[currentStep].id] === index ? 'active' : ''}`}
                      >
                        {label}
                      </span>
                    ))}
                  </div>

                  <div className="slider-value-display">
                    <span className="value-number">{answers[steps[currentStep].id] || 0}</span>
                    <span className="value-label">
                      {steps[currentStep].labels[answers[steps[currentStep].id] || 0]}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              <button 
                onClick={handleBack}
                className="btn-secondary"
                disabled={currentStep === 0}
              >
                ← Previous
              </button>
              <button 
                onClick={handleNext}
                className="btn-primary"
              >
                {currentStep === steps.length - 1 ? 'Review Answers →' : 'Next →'}
              </button>
            </div>

            {/* Keyboard Navigation Hint */}
            <p className="hint-text">💡 Use arrow keys or Tab to navigate</p>
          </div>
        )}
      </div>
    </div>
  );
}
