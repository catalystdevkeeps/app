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
        
        // Fetch both quote and submission data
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

    if (submissionId) {
      fetchQuoteAndSubmission();
    }
  }, [submissionId]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num, decimals = 1) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(num);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-card">
          <div className="loading-spinner"></div>
          <h1 className="loading-title">Loading Your Quote</h1>
          <p className="loading-message">Just a moment...</p>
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
          <a href="/" className="back-button">
            ← Get New Quote
          </a>
        </div>
      </div>
    );
  }

  if (!quote || !submission) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h1 className="error-title">❌ No Data Available</h1>
          <p className="error-message">Quote or submission data not found.</p>
          <a href="/" className="back-button">
            ← Get New Quote
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="quote-container">
      <div className="quote-card">
        <div className="quote-header">
          <h1 className="quote-title">☀️ Your Solar Quote</h1>
          <p className="quote-subtitle">
            Personalized solar savings report for {submission.name}
          </p>
          <div style={{
            background: 'rgba(102, 126, 234, 0.1)',
            padding: '1rem',
            borderRadius: '12px',
            marginTop: '1rem'
          }}>
            <p style={{ color: '#667eea', fontWeight: '500' }}>
              📍 {submission.address} • Current Bill: {formatCurrency(submission.monthly_bill)}/month
            </p>
          </div>
        </div>

        <div className="quote-grid">
          <div className="quote-stat">
            <div className="stat-value">{formatCurrency(quote.estimated_savings)}</div>
            <div className="stat-label">Total Estimated Savings</div>
          </div>

          <div className="quote-stat">
            <div className="stat-value">{formatNumber(quote.system_size_kw)} kW</div>
            <div className="stat-label">Recommended System Size</div>
          </div>

          <div className="quote-stat">
            <div className="stat-value">{formatNumber(quote.payback_years)} years</div>
            <div className="stat-label">Payback Period</div>
          </div>

          {quote.installation_cost && (
            <div className="quote-stat">
              <div className="stat-value">{formatCurrency(quote.installation_cost)}</div>
              <div className="stat-label">Installation Cost</div>
            </div>
          )}

          {quote.annual_savings && (
            <div className="quote-stat">
              <div className="stat-value">{formatCurrency(quote.annual_savings)}</div>
              <div className="stat-label">Annual Savings</div>
            </div>
          )}

          <div className="quote-stat">
            <div className="stat-value">{formatCurrency(submission.monthly_bill * 12 * quote.payback_years - quote.estimated_savings)}</div>
            <div className="stat-label">Net Investment</div>
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(21, 128, 61, 0.1) 100%)',
          padding: '2rem',
          borderRadius: '16px',
          marginBottom: '2rem',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          textAlign: 'center'
        }}>
          <h3 style={{
            color: '#16a34a',
            fontSize: '1.5rem',
            fontWeight: '600',
            marginBottom: '1rem'
          }}>
            🌱 Environmental Impact
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#16a34a' }}>
                {formatNumber(quote.system_size_kw * 1.3, 0)} tons
              </div>
              <div style={{ color: '#6b7280' }}>CO₂ Offset Annually</div>
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#16a34a' }}>
                {formatNumber(quote.system_size_kw * 26, 0)} trees
              </div>
              <div style={{ color: '#6b7280' }}>Equivalent Trees Planted</div>
            </div>
          </div>
        </div>

        <div className="cta-section">
          <h3 className="cta-title">🚀 Ready to Go Solar?</h3>
          <p style={{ marginBottom: '1.5rem', opacity: '0.9' }}>
            Take the next step towards energy independence and start saving today!
          </p>
          <a 
            href={`tel:+1-800-SOLAR-99`} 
            className="cta-button"
            style={{ marginRight: '1rem' }}
          >
            📞 Talk to a Solar Expert
          </a>
          <a 
            href={`mailto:solar@example.com?subject=Solar Quote Inquiry - ${submissionId}&body=Hi, I received my solar quote (ID: ${submissionId}) and would like to learn more about installing solar panels.`}
            className="cta-button"
          >
            ✉️ Email Us
          </a>
        </div>

        <div style={{
          textAlign: 'center',
          marginTop: '2rem',
          padding: '1rem',
          background: 'rgba(102, 126, 234, 0.05)',
          borderRadius: '12px',
          fontSize: '0.9rem',
          color: '#6b7280'
        }}>
          <p><strong>Quote ID:</strong> {submissionId}</p>
          <p><strong>Generated:</strong> {new Date(quote.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</p>
          <p style={{ marginTop: '0.5rem' }}>
            📄 This quote is valid for 30 days. Prices subject to site inspection and final engineering review.
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuotePage;