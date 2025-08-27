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
    <div className="solar-loading-container">
      <div className="solar-loading-card">
        <div className="solar-loading-spinner"></div>
        
        <h1 className="solar-loading-title">Creating Your Solar Quote</h1>
        
        <p className="solar-loading-message">
          {loadingMessages[currentMessage]}
        </p>

        <div className="solar-progress-bar">
          <div 
            className="solar-progress-fill" 
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
        
        <p className="solar-progress-text">
          {Math.round(progress)}% Complete
        </p>

        <div className="solar-progress-details">
          <span>Time: {timeElapsed}s</span>
          <span>Submission: {submissionId?.slice(-8)}</span>
        </div>

        <div className="solar-loading-tip">
          <p>💡 Did you know?</p>
          <p>The average household can save $20,000+ over 20 years with solar energy!</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;