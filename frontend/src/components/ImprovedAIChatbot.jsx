import React, { useState, useEffect, useRef } from 'react';
import '../styles/ImprovedAIChatbot.css';

/**
 * Improved AI Chatbot with:
 * - Conversation history storage (localStorage)
 * - Context awareness (skills, career predictions, learning stage)
 * - Intent recognition based on user profile
 * - Personalized responses
 */
export default function ImprovedAIChatbot() {
  // ============ STATE MANAGEMENT ============
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // ============ INITIALIZATION ============
  useEffect(() => {
    initializeChatbot();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeChatbot = async () => {
    // Load conversation history from localStorage
    const savedHistory = localStorage.getItem('chatbot_history');
    const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');

    if (savedHistory) {
      const history = JSON.parse(savedHistory);
      setConversationHistory(history);
      setMessages(formatHistoryToMessages(history));
    } else {
      // First time - get user context
      const greeting = generateGreeting(userProfile);
      const initialMessage = {
        type: 'bot',
        text: greeting,
        timestamp: new Date(),
        intent: 'greeting'
      };
      setMessages([initialMessage]);
      setConversationHistory([initialMessage]);
    }

    // Set user context for intent recognition
    if (userProfile.username) {
      await fetchUserContext(userProfile.username);
    }
  };

  /**
   * Fetch user context: skills, career prediction, learning progress
   */
  const fetchUserContext = async (username) => {
    try {
      const [profileRes, careerRes, progressRes] = await Promise.all([
        fetch(`/api/profile/${username}`),
        fetch(`/api/career-prediction/${username}`),
        fetch(`/api/learning-progress/${username}`)
      ]);

      const profile = await profileRes.json();
      const career = await careerRes.json();
      const progress = await progressRes.json();

      setUserContext({
        skills: profile.skills || [],
        interests: profile.interests || [],
        careerPrediction: career.predicted_career,
        confidenceScore: career.confidence,
        learningStage: progress.stage, // 'beginner', 'intermediate', 'advanced'
        completedTopics: progress.completed_topics || [],
        avgAccuracy: progress.avg_accuracy || 0
      });
    } catch (error) {
      console.error('Failed to fetch user context:', error);
    }
  };

  /**
   * Generate contextual greeting based on user profile
   */
  const generateGreeting = (profile) => {
    if (profile.username) {
      const hour = new Date().getHours();
      const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
      return `${greeting}, ${profile.username}! 👋 I'm your AI Career & Learning Assistant. Ask me about career paths, skills, or your learning progress!`;
    }
    return '👋 Hello! I\'m your AI Career & Learning Assistant. Ask me anything about career guidance, skill development, or your learning journey!';
  };

  /**
   * Convert conversation history to message format
   */
  const formatHistoryToMessages = (history) => {
    return history.map(msg => ({
      ...msg,
      timestamp: new Date(msg.timestamp)
    }));
  };

  /**
   * Detect user intent based on keywords and context
   */
  const detectIntent = (message, context) => {
    const lowerMessage = message.toLowerCase();

    // Career-related intents
    if (/career|job|position|field|role/.test(lowerMessage)) {
      return 'career_inquiry';
    }

    // Skill-related intents
    if (/skill|learn|improve|practice|develop/.test(lowerMessage)) {
      return 'skill_development';
    }

    // Learning progress intents
    if (/progress|accuracy|performance|quiz|assessment|score/.test(lowerMessage)) {
      return 'learning_progress';
    }

    // Path recommendation intents
    if (/suggest|recommend|path|roadmap|next step|what should/.test(lowerMessage)) {
      return 'path_recommendation';
    }

    // Motivation/support intents
    if (/motivat|difficult|struggling|help|support|stuck/.test(lowerMessage)) {
      return 'motivation_support';
    }

    // General knowledge intents
    if (/what is|explain|how|define/.test(lowerMessage)) {
      return 'knowledge_inquiry';
    }

    return 'general';
  };

  /**
   * Generate context-aware response
   */
  const generateContextAwareResponse = async (question, intent, context) => {
    try {
      const response = await fetch('/api/chatbot/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          intent,
          context: {
            skills: context?.skills || [],
            interests: context?.interests || [],
            careerPrediction: context?.careerPrediction,
            learningStage: context?.learningStage,
            avgAccuracy: context?.avgAccuracy,
            completedTopics: context?.completedTopics
          },
          conversationHistory: conversationHistory.slice(-5) // Last 5 messages for context
        })
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API error:', error);
      return {
        response: 'I encountered an error processing your question. Please try again.',
        intent: 'error'
      };
    }
  };

  /**
   * Handle message sending with interaction storage
   */
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    const intent = detectIntent(userMessage, userContext);
    const timestamp = new Date();

    // Add user message to state and history
    const newUserMessage = {
      type: 'user',
      text: userMessage,
      timestamp,
      intent
    };
    setMessages(prev => [...prev, newUserMessage]);
    setConversationHistory(prev => [...prev, newUserMessage]);
    setInput('');
    setLoading(true);

    try {
      // Get context-aware response
      const botResponse = await generateContextAwareResponse(
        userMessage,
        intent,
        userContext
      );

      // Add bot response to state and history
      const newBotMessage = {
        type: 'bot',
        text: botResponse.response,
        timestamp: new Date(),
        intent: botResponse.intent,
        resources: botResponse.suggested_resources,
        relatedTopics: botResponse.related_topics,
        contextRelevance: botResponse.context_relevance // NEW: Shows if answer is personalized
      };

      setMessages(prev => [...prev, newBotMessage]);
      setConversationHistory(prev => [...prev, newBotMessage]);

      // Save conversation to localStorage
      saveConversationHistory([...conversationHistory, newUserMessage, newBotMessage]);

    } catch (error) {
      const errorMessage = {
        type: 'bot',
        text: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        intent: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setLoading(false);
  };

  /**
   * Save conversation history to localStorage
   */
  const saveConversationHistory = (history) => {
    try {
      // Keep only last 50 messages to avoid localStorage overflow
      const trimmedHistory = history.slice(-50);
      localStorage.setItem('chatbot_history', JSON.stringify(trimmedHistory));
    } catch (error) {
      console.error('Failed to save conversation:', error);
    }
  };

  /**
   * Get context-based quick questions
   */
  const getQuickQuestions = () => {
    const baseQuestions = [
      'What career suits my skills?',
      'How can I improve my accuracy?',
      'What should I learn next?',
      'How am I performing?'
    ];

    if (!userContext) return baseQuestions;

    // Personalize based on learning stage and career
    const personalized = [];

    if (userContext.learningStage === 'beginner') {
      personalized.push('How do I start learning programming?');
      personalized.push('What are the basics I need to know?');
    } else if (userContext.learningStage === 'intermediate') {
      personalized.push('How can I master advanced topics?');
      personalized.push('What projects should I build?');
    } else {
      personalized.push('What are industry best practices?');
      personalized.push('How do I prepare for interviews?');
    }

    if (userContext.careerPrediction) {
      personalized.push(`Tell me about ${userContext.careerPrediction} roles`);
    }

    return personalized.slice(0, 4);
  };

  /**
   * Clear conversation history
   */
  const clearHistory = () => {
    if (window.confirm('Clear all conversation history?')) {
      setMessages([]);
      setConversationHistory([]);
      localStorage.removeItem('chatbot_history');
      initializeChatbot();
    }
  };

  /**
   * Handle action clicks (e.g., Add to Study Plan)
   */
  const handleAction = (action, data) => {
    switch (action) {
      case 'add_study_plan':
        alert(`Topic "${data}" added to your personalized study plan! 🚀`);
        break;
      case 'explore_career':
        window.location.href = '/dashboard'; // Redirect to career advisor section
        break;
      case 'view_analytics':
        alert('Opening your detailed performance analytics... 📈');
        break;
      case 'daily_challenge':
        alert('Starting your custom Daily Challenge! 💡');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  // ============ RENDER ============
  const quickQuestions = getQuickQuestions();

  const renderMessageText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>')
      .replace(/• (.*?)(<br\/>|$)/g, '<li>$1</li>')
      .replace(/(<li>.*?<\/li>)+/g, '<ul>$&</ul>');
  };

  return (
    <div className="chatbot-container">
      <div className="page-header">
        <div className="header-info">
          <h1>💬 AI Academic Mentor</h1>
          <p>Analyzing your {userContext?.learningStage || 'current'} progress for personalized guidance</p>
        </div>
        <div className="header-actions">
          {userContext && (
            <div className="context-indicator" title="Context-aware mode active">
              <span className="pulse-dot"></span>
              Personalized
            </div>
          )}
          <button className="clear-history-btn" onClick={clearHistory} title="Clear conversation">
            🗑️ Reset
          </button>
        </div>
      </div>

      <div className="chat-interface">
        <div className="messages-container">
          {messages.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🤖</div>
              <h3>How can I help you today?</h3>
              <p>Ask about your career path, specific skills, or learning progress.</p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.type}`}>
              <div className={`message ${msg.type}`}>
                <div className="message-avatar">
                  {msg.type === 'bot' ? '🤖' : '👤'}
                </div>
                <div className="message-content">
                  <div className="message-text" dangerouslySetInnerHTML={{
                    __html: renderMessageText(msg.text)
                  }} />

                  {msg.contextRelevance && (
                    <div className="relevance-tag">
                      <span className="sparkle-icon">✨</span> AI-Personalized for your profile
                    </div>
                  )}

                  {/* Action Buttons for Bot Messages */}
                  {msg.type === 'bot' && (
                    <div className="message-actions">
                      {msg.intent === 'skill_improvement' && (
                        <button className="action-btn primary" onClick={() => handleAction('add_study_plan', msg.relatedTopics?.[0])}>
                          🎯 Start Practice
                        </button>
                      )}
                      {msg.intent === 'career_guidance' && (
                        <button className="action-btn secondary" onClick={() => handleAction('explore_career')}>
                          🗺️ View Roadmap
                        </button>
                      )}
                      {msg.intent === 'learning_progress' && (
                        <button className="action-btn primary" onClick={() => handleAction('view_analytics')}>
                          📊 Detailed Analytics
                        </button>
                      )}
                      {msg.intent === 'motivation' && (
                        <button className="action-btn secondary" onClick={() => handleAction('daily_challenge')}>
                          🔥 Daily Challenge
                        </button>
                      )}
                    </div>
                  )}

                  {msg.resources && msg.resources.length > 0 && (
                    <div className="suggested-resources">
                      <div className="section-label">📚 Recommended for you</div>
                      <div className="resources-grid">
                        {msg.resources.map((resource, i) => (
                          <a key={i} href={resource.link} target="_blank" rel="noopener noreferrer" className="resource-card">
                            <span className="resource-icon">
                              {resource.type === 'video' ? '📺' :
                                resource.type === 'article' ? '📄' :
                                  resource.type === 'tool' ? '🛠️' : '🔗'}
                            </span>
                            <div className="resource-info">
                              <span className="resource-title">{resource.title}</span>
                              <span className="resource-type">{resource.type}</span>
                            </div>
                            <span className="resource-arrow">→</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.relatedTopics && msg.relatedTopics.length > 0 && (
                    <div className="related-topics">
                      <div className="section-label">💡 Explore further</div>
                      <div className="topics-list">
                        {msg.relatedTopics.map((topic, i) => (
                          <button
                            key={i}
                            className="topic-suggestion-btn"
                            onClick={() => {
                              setInput(`Tell me more about ${topic}`);
                              setTimeout(() => sendMessage(), 100);
                            }}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <span className="message-timestamp">
                    {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-wrapper bot">
              <div className="message bot">
                <div className="message-avatar">🤖</div>
                <div className="message-content typing-box">
                  <div className="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {quickQuestions.length > 0 && (
          <div className="quick-questions">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInput(q);
                  setTimeout(() => sendMessage(), 100);
                }}
                className="quick-question-btn"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div className="input-container">
          <div className="input-wrapper">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message your mentor..."
              rows="1"
            />
            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
            >
              {loading ? <span className="loader-icon"></span> : '🚀'}
            </button>
          </div>
        </div>
      </div>


      {/* Context Display for Debugging */}
      {userContext && process.env.NODE_ENV === 'development' && (
        <div className="debug-context">
          <details>
            <summary>🔍 Debug: Your Context</summary>
            <pre>{JSON.stringify(userContext, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
