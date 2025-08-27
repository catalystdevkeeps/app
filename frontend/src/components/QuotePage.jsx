import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Zap, MapPin } from 'lucide-react';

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
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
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
    <div className="quote-page-container">
      <div className="quote-page-content">
        {/* Header */}
        <div className="quote-header-section">
          <div className="quote-logo">
            <Zap size={32} className="logo-icon" />
            <span className="logo-text">solar</span>
          </div>
        </div>

        {/* Main Banner */}
        <div className="quote-main-banner">
          <h1 className="quote-main-title">Unlock Your Solar Savings Potential</h1>
          <p className="quote-main-subtitle">Personalised Estimate for a Sustainable & Affordable Future</p>
        </div>

        {/* Personal Greeting */}
        <div className="quote-greeting-section">
          <h2 className="quote-greeting">Hello {quote.name}</h2>
          <p className="quote-intro-text">
            Thank you for exploring solar energy! We've generated a personalised savings assessment
            specifically for your property located at:
          </p>
          <div className="quote-address-highlight">
            <MapPin size={20} />
            {submission.address}
          </div>
        </div>

        {/* Property Analysis Section */}
        <div className="property-analysis-section">
          <h3 className="analysis-title">Your Property's Solar Analysis</h3>
          <div className="property-views-grid">
            <div className="property-view-card">
              <h4>Satellite View</h4>
              <div className="property-image-container">
                {quote.satellite_view_url ? (
                  <img 
                    src={quote.satellite_view_url} 
                    alt="Satellite view of property" 
                    className="property-image"
                  />
                ) : (
                  <div className="property-image-placeholder">
                    <p>Satellite View</p>
                  </div>
                )}
              </div>
              <p className="image-description">Aerial imagery shows your roof's solar potential and layout.</p>
            </div>
            
            <div className="property-view-card">
              <h4>Street View</h4>
              <div className="property-image-container">
                {quote.street_view_url ? (
                  <img 
                    src={quote.street_view_url} 
                    alt="Street view of property" 
                    className="property-image"
                  />
                ) : (
                  <div className="property-image-placeholder">
                    <p>Street View</p>
                  </div>
                )}
              </div>
              <p className="image-description">Ground-level view helps assess roof angle and potential shading.</p>
            </div>
          </div>
        </div>

        {/* Savings Comparison */}
        <div className="savings-comparison-section">
          <h3 className="savings-title">See How Much You Can Save Monthly</h3>
          <div className="savings-comparison-grid">
            <div className="current-bill-card">
              <p className="bill-label">YOUR CURRENT AVERAGE MONTHLY BILL</p>
              <p className="bill-amount">{formatCurrency(quote.current_monthly_bill)}</p>
            </div>
            
            <div className="estimated-bill-card">
              <p className="bill-label">ESTIMATED SOLAR MONTHLY BILL</p>
              <p className="bill-amount">{formatCurrency(quote.estimated_monthly_bill)}</p>
            </div>
          </div>
          
          <div className="monthly-savings-highlight">
            <p className="savings-label">YOUR ESTIMATED MONTHLY SAVINGS</p>
            <p className="savings-amount">{formatCurrency(quote.monthly_savings)}</p>
            <p className="savings-percentage">That's an incredible {Math.round(quote.savings_percentage)}% reduction in your monthly energy costs!</p>
          </div>
        </div>

        {/* Long-term Value */}
        <div className="longterm-value-section">
          <h3 className="longterm-title">Realising Long-Term Value</h3>
          <div className="annual-savings-card">
            <p className="annual-label">YOUR ESTIMATED ANNUAL SAVINGS</p>
            <p className="annual-amount">{formatCurrency(quote.annual_savings)}</p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="quote-cta-section">
          <p className="cta-intro">Ready to take the next step towards energy independence and massive savings?</p>
          <button className="cta-button-main">
            SCHEDULE YOUR FREE SOLAR CONSULTATION
          </button>
          <p className="cta-description">
            Connect with our expert solar specialists. They can provide a precise quote, explain financing options, 
            and answer all your questions with no obligation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuotePage;