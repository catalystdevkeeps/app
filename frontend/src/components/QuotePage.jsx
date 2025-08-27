import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const QuotePage = () => {
  const { prospectSlug, submissionId } = useParams();
  const [quote, setQuote] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQuoteAndSubmission = async () => {
      try {
        setLoading(true);
        const [quoteResponse, submissionResponse] = await Promise.all([
          axios.get(`${API}/quotes/${submissionId}`),
          axios.get(`${API}/submissions/${submissionId}`)
        ]);
        setQuote(quoteResponse.data);
        setSubmission(submissionResponse.data);
      } catch (err) {
        console.error('Error fetching quote:', err);
        setError(err.response?.data?.detail || 'Failed to load quote. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (submissionId) fetchQuoteAndSubmission();
  }, [submissionId]);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-GB', {
    style: 'currency', currency: 'GBP', minimumFractionDigits: 0, maximumFractionDigits: 2
  }).format(amount);

  if (loading) {
    return (
      <div className="solar-loading-container">
        <div className="solar-loading-card">
          <div className="solar-loading-spinner"></div>
          <h1 className="solar-loading-title">Loading Your Quote</h1>
          <p className="solar-loading-message">Just a moment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h1 className="error-title">⚠️ Quote Not Found</h1>
          <p className="error-message">{error}</p>
          <a href="/" className="back-button">← Get New Quote</a>
        </div>
      </div>
    );
  }

  if (!quote || !submission) {
    return null;
  }

  return (
    <div className="solar-quote-page" style={{background: '#f8fafc', padding: '2rem'}}>
      <div className="solar-quote-container" style={{maxWidth: 960, margin: '0 auto'}}>
        {/* Main Green Banner (no logo) */}
        <div style={{
          background: '#16a34a', color: 'white', borderRadius: 12, padding: '2rem',
          textAlign: 'center', marginBottom: '1.5rem'
        }}>
          <h1 style={{fontSize: '1.75rem', fontWeight: 800}}>Unlock Your Solar Savings Potential</h1>
          <p style={{opacity: 0.95}}>Personalised Estimate for a Sustainable & Affordable Future</p>
        </div>

        {/* Greeting & Address */}
        <div style={{background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: '1.25rem', marginBottom: '1.25rem'}}>
          <h2 style={{color: '#16a34a', fontWeight: 800}}>Hello {quote.name}</h2>
          <p style={{color: '#374151', marginTop: 8}}>Thank you for exploring solar energy! We've generated a personalised assessment for your property located at:</p>
          <div style={{background: '#ecfdf5', color: '#065f46', padding: '0.75rem 1rem', borderRadius: 8, marginTop: 10, fontWeight: 600}}>
            {submission.address}
          </div>
        </div>

        {/* Property Analysis with larger images */}
        <div style={{background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: '1rem', marginBottom: '1.25rem'}}>
          <h3 style={{color: '#16a34a', fontWeight: 800, marginBottom: 12}}>Your Property's Solar Analysis</h3>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
            <div>
              <h4 style={{fontWeight: 700, marginBottom: 8}}>Satellite View</h4>
              <div style={{borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb'}}>
                {quote.satellite_view_url ? (
                  <img src={quote.satellite_view_url} alt="Satellite view" style={{width: '100%', height: 420, objectFit: 'cover'}} />
                ) : (
                  <div style={{height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6'}}>Satellite View</div>
                )}
              </div>
            </div>
            <div>
              <h4 style={{fontWeight: 700, marginBottom: 8}}>Street View</h4>
              <div style={{borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb'}}>
                {quote.street_view_url ? (
                  <img src={quote.street_view_url} alt="Street view" style={{width: '100%', height: 420, objectFit: 'cover'}} />
                ) : (
                  <div style={{height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6'}}>Street View</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Savings Section - rigid values but coming from API for consistency */}
        <div style={{border: '2px solid #fda4af', background: '#fff1f2', padding: '1rem', borderRadius: 12}}>
          <h3 style={{textAlign: 'center', color: '#be123c', fontWeight: 800, marginBottom: 12}}>See How Much You Can Save Monthly</h3>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12}}>
            <div style={{background: '#fde2e4', borderRadius: 12, padding: '1rem', textAlign: 'center'}}>
              <p style={{fontSize: 12, letterSpacing: 1, color: '#6b7280'}}>YOUR CURRENT AVERAGE MONTHLY BILL</p>
              <p style={{fontSize: 32, fontWeight: 800}}>{formatCurrency(quote.current_monthly_bill)}</p>
            </div>
            <div style={{background: '#fde2e4', borderRadius: 12, padding: '1rem', textAlign: 'center'}}>
              <p style={{fontSize: 12, letterSpacing: 1, color: '#6b7280'}}>ESTIMATED SOLAR MONTHLY BILL</p>
              <p style={{fontSize: 32, fontWeight: 800}}>{formatCurrency(quote.estimated_monthly_bill)}</p>
            </div>
          </div>
          <div style={{background: '#ec4899', color: 'white', borderRadius: 12, padding: '1rem', textAlign: 'center'}}>
            <p style={{fontSize: 12, letterSpacing: 1}}>YOUR ESTIMATED MONTHLY SAVINGS</p>
            <p style={{fontSize: 36, fontWeight: 900}}>{formatCurrency(quote.monthly_savings)}</p>
            <p style={{opacity: 0.95}}>That's an incredible {Math.round(quote.savings_percentage)}% reduction in your monthly energy costs!</p>
          </div>
        </div>

        {/* Long-term Value (rigid) */}
        <div style={{marginTop: 20}}>
          <h3 style={{fontWeight: 800}}>Realising Long-Term Value</h3>
          <div style={{background: '#111827', color: 'white', borderRadius: 12, padding: '1.25rem', textAlign: 'center'}}>
            <p style={{fontSize: 12, letterSpacing: 1}}>YOUR ESTIMATED ANNUAL SAVINGS</p>
            <p style={{fontSize: 38, fontWeight: 900}}>{formatCurrency(quote.annual_savings)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuotePage;