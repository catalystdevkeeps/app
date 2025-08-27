import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LoadingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [error, setError] = useState('');
  const [currentMessage, setCurrentMessage] = useState(0);

  const submissionId = searchParams.get('submission_id');
  const prospectSlug = searchParams.get('prospect_slug');

  const loadingMessages = [
    "🔍 Analyzing your energy usage patterns...",
    "☀️ Calculating optimal solar panel placement...",
    "💰 Computing your potential savings...",
    "📊 Generating your personalized quote...",
    "⚡ Almost ready - finalizing your report..."
  ];

  useEffect(() => {
    if (!submissionId || !prospectSlug) {
      setError('Missing submission information. Please try again.');
      return;
    }

    // Progress animation
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 5;
      });
    }, 500);

    // Time tracking
    const timeInterval = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    // Message rotation
    const messageInterval = setInterval(() => {
      setCurrentMessage(prev => (prev + 1) % loadingMessages.length);
    }, 3000);

    // Polling for quote
    const pollForQuote = async () => {
      try {
        const response = await axios.get(`${API}/quotes/check/${submissionId}`);
        
        if (response.data.quote_exists && response.data.quote) {
          console.log('Quote found:', response.data.quote);
          clearInterval(progressInterval);
          clearInterval(timeInterval);
          clearInterval(messageInterval);
          setProgress(100);
          
          // Small delay for visual feedback
          setTimeout(() => {
            navigate(`/${prospectSlug}/quote/${submissionId}`);
          }, 1000);
        }
      } catch (err) {
        console.error('Error checking quote status:', err);
        if (timeElapsed > 60) { // After 60 seconds, show error
          setError('Quote generation is taking longer than expected. Please contact support.');
          clearInterval(progressInterval);
          clearInterval(timeInterval);
          clearInterval(messageInterval);
        }
      }
    };

    const pollInterval = setInterval(pollForQuote, 2000); // Poll every 2 seconds

    // Cleanup intervals
    return () => {
      clearInterval(progressInterval);
      clearInterval(timeInterval);
      clearInterval(messageInterval);
      clearInterval(pollInterval);
    };
  }, [submissionId, prospectSlug, navigate, timeElapsed]);

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h1 className="error-title">⚠️ Something went wrong</h1>
          <p className="error-message">{error}</p>
          <a href="/" className="back-button">
            ← Back to Form
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="loading-container">
      <div className="loading-card">
        <div className="loading-spinner"></div>
        
        <h1 className="loading-title">Creating Your Solar Quote</h1>
        
        <p className="loading-message">
          {loadingMessages[currentMessage]}
        </p>

        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
        
        <p style={{ 
          fontSize: '0.9rem', 
          opacity: '0.8',
          marginBottom: '1rem'
        }}>
          {Math.round(progress)}% Complete
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.85rem',
          opacity: '0.7',
          marginTop: '1rem'
        }}>
          <span>Time: {timeElapsed}s</span>
          <span>Submission: {submissionId?.slice(-8)}</span>
        </div>

        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          fontSize: '0.9rem',
          opacity: '0.9'
        }}>
          <p>💡 Did you know?</p>
          <p>The average household can save $20,000+ over 20 years with solar energy!</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;