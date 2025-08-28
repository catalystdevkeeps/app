import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LoadingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const readyRef = useRef(false);

  const submissionId = searchParams.get('submission_id');
  const prospectSlug = searchParams.get('prospect_slug');

  useEffect(() => {
    if (!submissionId || !prospectSlug) {
      setError('Missing submission information. Please try again.');
      return;
    }

    const MIN_DURATION = 500; // ms
    const MAX_DURATION = 900; // ms
    const duration = Math.floor(Math.random() * (MAX_DURATION - MIN_DURATION)) + MIN_DURATION;
    const startTime = performance.now();

    let rafId;
    const tick = (now) => {
      const elapsed = now - startTime;
      const pct = Math.min(99, Math.floor((elapsed / duration) * 92) + 7); // smooth fast bar to ~99
      setProgress(pct);
      if (pct < 99 && !readyRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    // Warm the quote endpoint to generate dynamic images and ensure data is ready
    const warmQuote = async () => {
      try {
        await axios.get(`${API}/quotes/${submissionId}`);
        readyRef.current = true;
        setProgress(100);
        // tiny visual delay so users can see completion
        setTimeout(() => navigate(`/${prospectSlug}/quote/${submissionId}`), 100);
      } catch (err) {
        console.error('Error generating quote:', err);
        // Even on failure, try check endpoint; if exists, proceed
        try {
          const chk = await axios.get(`${API}/quotes/check/${submissionId}`);
          if (chk.data?.quote_exists) {
            readyRef.current = true;
            setProgress(100);
            setTimeout(() => navigate(`/${prospectSlug}/quote/${submissionId}`), 100);
            return;
          }
        } catch (e) {}
        setError('Unable to prepare your quote. Please go back and try again.');
      }
    };

    warmQuote();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [submissionId, prospectSlug, navigate]);

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h1 className="error-title">⚠️ Something went wrong</h1>
          <p className="error-message">{error}</p>
          <a href="/" className="back-button">← Back to Form</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#fff7ed', padding: '2rem'
    }}>
      <div style={{
        width: '100%', maxWidth: 520, background: 'white', borderRadius: 16, border: '1px solid #e5e7eb',
        padding: '1.5rem', boxShadow: '0 10px 30px rgba(0,0,0,0.06)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ width: 12, height: 12, borderRadius: 9999, background: '#FF6B35' }} />
          <h2 style={{ margin: 0, color: '#FF6B35', fontWeight: 800 }}>Preparing Your Solar Quote</h2>
        </div>
        <p style={{ color: '#374151', marginBottom: 14 }}>Almost there — generating your personalised images and savings.</p>

        <div style={{ width: '100%', height: 10, background: '#dcfce7', borderRadius: 9999, overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress}%`, height: '100%',
              background: 'linear-gradient(90deg, #16a34a 0%, #22c55e 100%)',
              transition: 'width 120ms ease-out'
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#065f46', marginTop: 8 }}>
          <span>Loading</span>
          <span>{Math.min(progress, 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;