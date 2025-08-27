import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Eye, MapPin } from 'lucide-react';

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
    <div className="solar-quote-page">
      <div className="solar-quote-container">
        {/* Header with Logo */}
        <div className="solar-quote-header">
          <div className="solar-quote-logo">
            <Eye className="logo-icon-green" />
            <span className="logo-text-green">ese solar</span>
          </div>
        </div>

        {/* Main Green Banner */}
        <div className="solar-main-banner-green">
          <h1 className="solar-main-title-white">Unlock Your Solar Savings Potential</h1>
          <p className="solar-main-subtitle-white">Personalised Estimate for a Sustainable & Affordable Future</p>
        </div>

        {/* Personal Greeting */}
        <div className="solar-greeting-section">
          <h2 className="solar-greeting-green">Hello {quote.name}</h2>
          <p className="solar-intro-text">
            Thank you for exploring solar energy! We've generated a personalised savings assessment
            specifically for your property located at:
          </p>
          <div className="solar-address-highlight">
            {submission.address}
          </div>
        </div>

        {/* Property Analysis Section */}
        <div className="solar-analysis-section">
          <h3 className="solar-analysis-title-green">Your Property's Solar Analysis</h3>
          <div className="solar-property-grid">
            <div className="solar-view-card">
              <h4 className="solar-view-title">Satellite View</h4>
              <div className="solar-image-container">
                {quote.satellite_view_url ? (
                  <img 
                    src={quote.satellite_view_url} 
                    alt="Satellite view of property" 
                    className="solar-property-image"
                  />
                ) : (
                  <div className="solar-image-placeholder">
                    <p>Satellite View</p>
                  </div>
                )}
              </div>
              <p className="solar-image-description">Aerial imagery shows your roof's solar potential and layout.</p>
            </div>
            
            <div className="solar-view-card">
              <h4 className="solar-view-title">Street View</h4>
              <div className="solar-image-container">
                {quote.street_view_url ? (
                  <img 
                    src={quote.street_view_url} 
                    alt="Street view of property" 
                    className="solar-property-image"
                  />
                ) : (
                  <div className="solar-image-placeholder">
                    <p>Street View</p>
                  </div>
                )}
              </div>
              <p className="solar-image-description">Ground-level view helps assess roof angle and potential shading.</p>
            </div>
          </div>
        </div>

        {/* Savings Comparison Section */}
        <div className="solar-savings-section">
          <div className="solar-savings-border">
            <h3 className="solar-savings-title-green">See How Much You Can Save Monthly</h3>
            
            <div className="solar-bills-grid">
              <div className="solar-bill-card">
                <p className="solar-bill-label">YOUR CURRENT AVERAGE MONTHLY BILL</p>
                <p className="solar-bill-amount">{formatCurrency(quote.current_monthly_bill)}</p>
              </div>
              
              <div className="solar-bill-card">
                <p className="solar-bill-label">ESTIMATED SOLAR MONTHLY BILL</p>
                <p className="solar-bill-amount">{formatCurrency(quote.estimated_monthly_bill)}</p>
              </div>
            </div>
            
            <div className="solar-monthly-savings-green">
              <p className="solar-savings-label-white">YOUR ESTIMATED MONTHLY SAVINGS</p>
              <p className="solar-savings-amount-white">{formatCurrency(quote.monthly_savings)}</p>
              <p className="solar-savings-percentage-white">That's an incredible {Math.round(quote.savings_percentage)}% reduction in your monthly energy costs!</p>
            </div>
          </div>
        </div>

        {/* Long-term Value */}
        <div className="solar-longterm-section">
          <h3 className="solar-longterm-title">Realising Long-Term Value</h3>
          <div className="solar-annual-card-green">
            <p className="solar-annual-label-white">YOUR ESTIMATED ANNUAL SAVINGS</p>
            <p className="solar-annual-amount-white">{formatCurrency(quote.annual_savings)}</p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="solar-cta-section">
          <p className="solar-cta-intro">Ready to take the next step towards energy independence and massive savings?</p>
          <button className="solar-cta-button-green">
            SCHEDULE YOUR FREE SOLAR CONSULTATION
          </button>
          <p className="solar-cta-description">
            Connect with our expert solar specialists. They can provide a precise quote, explain financing options, 
            and answer all your questions with no obligation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuotePage;