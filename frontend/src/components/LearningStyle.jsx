import React, { useState } from 'react';
import '../styles/LearningStyle.css';

const LearningStyle = ({ user }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState([]);
  const [result, setResult] = useState(null);
  const [isStarted, setIsStarted] = useState(false);

  const varkQuestions = [
    {
      id: 1,
      question: "When you need to learn something new, you prefer to:",
      options: [
        { text: "Watch videos or look at diagrams", type: "visual" },
        { text: "Listen to explanations or podcasts", type: "auditory" },
        { text: "Do hands-on practice or experiments", type: "kinesthetic" },
        { text: "Read articles or textbooks", type: "reading" }
      ]
    },
    {
      id: 2,
      question: "When studying for an exam, you find it most helpful to:",
      options: [
        { text: "Create colorful mind maps and charts", type: "visual" },
        { text: "Discuss topics with others or listen to recordings", type: "auditory" },
        { text: "Practice problems or do physical activities", type: "kinesthetic" },
        { text: "Write detailed notes and summaries", type: "reading" }
      ]
    },
    {
      id: 3,
      question: "In a lecture, you remember best when:",
      options: [
        { text: "The instructor uses slides and visual aids", type: "visual" },
        { text: "The instructor speaks clearly and tells stories", type: "auditory" },
        { text: "You can take notes or do activities", type: "kinesthetic" },
        { text: "You have written materials to follow along", type: "reading" }
      ]
    },
    {
      id: 4,
      question: "When giving directions, you would most likely:",
      options: [
        { text: "Draw a map or show pictures", type: "visual" },
        { text: "Explain verbally with descriptions", type: "auditory" },
        { text: "Walk through it or gesture", type: "kinesthetic" },
        { text: "Write down step-by-step instructions", type: "reading" }
      ]
    },
    {
      id: 5,
      question: "You best remember information when you:",
      options: [
        { text: "See it in pictures, graphs, or flowcharts", type: "visual" },
        { text: "Hear it explained or discussed", type: "auditory" },
        { text: "Act it out or work with it physically", type: "kinesthetic" },
        { text: "Read and write about it multiple times", type: "reading" }
      ]
    },
    {
      id: 6,
      question: "When assembling furniture, you prefer to:",
      options: [
        { text: "Look at the diagrams and pictures", type: "visual" },
        { text: "Have someone explain the steps", type: "auditory" },
        { text: "Just start putting it together by trial", type: "kinesthetic" },
        { text: "Read the written instructions carefully", type: "reading" }
      ]
    },
    {
      id: 7,
      question: "Your ideal study environment includes:",
      options: [
        { text: "Visual aids, posters, and colorful materials", type: "visual" },
        { text: "Music, discussions, or audio content", type: "auditory" },
        { text: "Movement, standing desk, or fidget tools", type: "kinesthetic" },
        { text: "Books, notes, and written resources", type: "reading" }
      ]
    },
    {
      id: 8,
      question: "When learning a new skill, you prefer to:",
      options: [
        { text: "Watch demonstrations or tutorials", type: "visual" },
        { text: "Listen to instructions or explanations", type: "auditory" },
        { text: "Practice and learn by doing", type: "kinesthetic" },
        { text: "Read manuals or written guides", type: "reading" }
      ]
    }
  ];

  const handleStart = () => {
    setIsStarted(true);
    setCurrentQuestion(0);
    setResponses([]);
    setResult(null);
  };

  const handleAnswer = (option) => {
    const newResponses = [...responses, { type: option.type, question: currentQuestion }];
    setResponses(newResponses);

    if (currentQuestion < varkQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      submitAssessment(newResponses);
    }
  };

  const submitAssessment = async (finalResponses) => {
    try {
      const response = await fetch('/api/learning-style/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: user?.username || 'student',
          responses: finalResponses 
        })
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error detecting learning style:', error);
    }
  };

  const getStyleIcon = (style) => {
    const icons = {
      'Visual': '👁️',
      'Auditory': '👂',
      'Kinesthetic': '✋',
      'Reading/Writing': '📖'
    };
    return icons[style] || '🎨';
  };

  const getStyleColor = (style) => {
    const colors = {
      'Visual': '#3B82F6',
      'Auditory': '#10B981',
      'Kinesthetic': '#F59E0B',
      'Reading/Writing': '#8B5CF6'
    };
    return colors[style] || '#06B6D4';
  };

  // Welcome Screen
  if (!isStarted) {
    return (
      <div className="learning-style-page">
        <div className="welcome-container">
          <div className="welcome-hero">
            <div className="hero-icon">🎨</div>
            <h1>Discover Your Learning Style</h1>
            <p className="hero-subtitle">
              Take the VARK assessment to understand how you learn best
            </p>
          </div>

          <div className="vark-explanation">
            <h2>What is VARK?</h2>
            <p>VARK stands for Visual, Auditory, Reading/Writing, and Kinesthetic learning preferences.</p>
            
            <div className="styles-grid">
              <div className="style-card">
                <div className="style-icon">👁️</div>
                <h3>Visual</h3>
                <p>Learn through seeing - diagrams, charts, images</p>
              </div>
              <div className="style-card">
                <div className="style-icon">👂</div>
                <h3>Auditory</h3>
                <p>Learn through hearing - lectures, discussions</p>
              </div>
              <div className="style-card">
                <div className="style-icon">✋</div>
                <h3>Kinesthetic</h3>
                <p>Learn through doing - hands-on practice</p>
              </div>
              <div className="style-card">
                <div className="style-icon">📖</div>
                <h3>Reading/Writing</h3>
                <p>Learn through reading and writing notes</p>
              </div>
            </div>
          </div>

          <div className="assessment-info">
            <h3>About This Assessment</h3>
            <ul>
              <li>✅ 8 quick questions</li>
              <li>✅ Takes 3-5 minutes</li>
              <li>✅ No right or wrong answers</li>
              <li>✅ Personalized learning recommendations</li>
            </ul>
          </div>

          <button className="btn-start-assessment" onClick={handleStart}>
            Start Assessment
          </button>
        </div>
      </div>
    );
  }

  // Result Screen
  if (result) {
    const primaryColor = getStyleColor(result.primary_style);
    return (
      <div className="learning-style-page">
        <div className="result-container">
          <div className="result-hero" style={{ borderColor: primaryColor }}>
            <div className="result-icon">{getStyleIcon(result.primary_style)}</div>
            <h1>Your Primary Learning Style</h1>
            <h2 className="primary-style" style={{ color: primaryColor }}>
              {result.primary_style}
            </h2>
          </div>

          <div className="scores-breakdown">
            <h3>Your Learning Style Breakdown</h3>
            <div className="scores-grid">
              {Object.entries(result.scores).map(([style, score]) => {
                const styleName = style === 'reading_writing' ? 'Reading/Writing' : 
                                 style.charAt(0).toUpperCase() + style.slice(1);
                const percentage = (score / varkQuestions.length) * 100;
                const color = getStyleColor(styleName);
                
                return (
                  <div key={style} className="score-item">
                    <div className="score-header">
                      <span className="score-icon">{getStyleIcon(styleName)}</span>
                      <span className="score-name">{styleName}</span>
                      <span className="score-value">{score}/{varkQuestions.length}</span>
                    </div>
                    <div className="score-bar">
                      <div 
                        className="score-fill" 
                        style={{ width: `${percentage}%`, backgroundColor: color }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="recommendations-section">
            <h3>📚 Personalized Study Recommendations</h3>
            <div className="recommendations-list">
              {result.recommendations && result.recommendations.map((rec, idx) => (
                <div key={idx} className="recommendation-card">
                  <div className="rec-icon">💡</div>
                  <p>{rec}</p>
                </div>
              ))}
              
              {result.primary_style === 'Visual' && (
                <>
                  <div className="recommendation-card">
                    <div className="rec-icon">🎨</div>
                    <p>Use color-coding in your notes to highlight key concepts</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">📊</div>
                    <p>Create flowcharts and diagrams to visualize processes</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">🖼️</div>
                    <p>Watch educational videos and visual demonstrations</p>
                  </div>
                </>
              )}
              
              {result.primary_style === 'Auditory' && (
                <>
                  <div className="recommendation-card">
                    <div className="rec-icon">🎧</div>
                    <p>Record lectures and listen to them while reviewing</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">👥</div>
                    <p>Join study groups to discuss topics out loud</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">📻</div>
                    <p>Use text-to-speech tools to listen to study materials</p>
                  </div>
                </>
              )}
              
              {result.primary_style === 'Kinesthetic' && (
                <>
                  <div className="recommendation-card">
                    <div className="rec-icon">🏃</div>
                    <p>Take short breaks to move around while studying</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">🔬</div>
                    <p>Engage in hands-on experiments and practical exercises</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">✍️</div>
                    <p>Use physical objects or models to understand concepts</p>
                  </div>
                </>
              )}
              
              {result.primary_style === 'Reading/Writing' && (
                <>
                  <div className="recommendation-card">
                    <div className="rec-icon">📝</div>
                    <p>Rewrite notes multiple times to reinforce learning</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">📚</div>
                    <p>Create detailed written summaries of key topics</p>
                  </div>
                  <div className="recommendation-card">
                    <div className="rec-icon">✏️</div>
                    <p>Use lists, bullet points, and written outlines</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="result-actions">
            <button className="btn-retake" onClick={handleStart}>
              🔄 Retake Assessment
            </button>
            <button className="btn-apply" onClick={() => alert('Learning style preferences saved!')}>
              ✅ Apply to My Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Question Screen
  const question = varkQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / varkQuestions.length) * 100;

  return (
    <div className="learning-style-page">
      <div className="assessment-container">
        <div className="assessment-header">
          <h2>Learning Style Assessment</h2>
          <div className="progress-info">
            <span>Question {currentQuestion + 1} of {varkQuestions.length}</span>
          </div>
        </div>

        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="question-container">
          <h3 className="question-text">{question.question}</h3>
          
          <div className="options-container">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                className="option-button"
                onClick={() => handleAnswer(option)}
              >
                <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                <span className="option-text">{option.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningStyle;
