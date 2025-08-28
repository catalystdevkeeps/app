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
    style: 'currency', currency: 'GBP', minimumFractionDigits: 0, maximumFractionDigits: 0
  }).format(amount);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa' }}>
        <div style={{ background: 'white', padding: '2rem', borderRadius: 16, border: '1px solid #e5e7eb', textAlign: 'center' }}>
          <div style={{ 
            width: '60px', height: '60px', border: '4px solid #f3f3f3', 
            borderTop: '4px solid #FF6B35', borderRadius: '50%', 
            animation: 'spin 1s linear infinite', margin: '0 auto 20px'
          }}></div>
          <h1 style={{ color: '#FF6B35', fontSize: '1.5rem', margin: 0 }}>Loading Your Quote</h1>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', padding: '20px' }}>
        <div style={{ background: 'white', padding: '3rem', borderRadius: 16, border: '1px solid #e5e7eb', textAlign: 'center', maxWidth: '500px' }}>
          <h1 style={{ color: '#dc2626', fontSize: '1.5rem', marginBottom: '1rem' }}>⚠️ Quote Not Found</h1>
          <p style={{ color: '#6b7280', marginBottom: '2rem' }}>{error}</p>
          <a href="/" style={{ 
            display: 'inline-block', background: '#FF6B35', color: 'white', 
            textDecoration: 'none', padding: '12px 24px', borderRadius: '8px', 
            fontWeight: '600', transition: 'background 0.2s'
          }}>← Get New Quote</a>
        </div>
      </div>
    );
  }

  if (!quote || !submission) return null;

  // Calculate derived values using existing quote data
  const systemCost = 8500;
  const incentives = 1275;
  const netInvestment = systemCost - incentives;
  const paybackYears = Math.round(netInvestment / quote.annual_savings);
  const currentYear = new Date().getFullYear();

  return (
    <div style={{ margin: 0, padding: '20px 0', fontFamily: "'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", backgroundColor: '#f8f9fa', lineHeight: 1.6, minHeight: '100vh' }}>
      
      {/* Main Container */}
      <div style={{ margin: '0 auto', maxWidth: '600px', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)' }}>
        
        {/* Logo Header */}
        <div style={{ padding: '30px', textAlign: 'center', backgroundColor: '#ffffff', borderBottom: '1px solid #e9ecef' }}>
          <img 
            src="https://www.aessolar.co.uk/wp-content/uploads/2023/05/cropped-AES-Solar-Logo-and-Queens-Award-Logo-Blue.png" 
            alt="AES Solar Logo" 
            style={{ maxHeight: '80px', maxWidth: '300px', height: 'auto', width: 'auto' }}
          />
        </div>
        
        {/* Main Header */}
        <div style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%)', padding: '40px 30px', textAlign: 'center', color: '#ffffff' }}>
          <h1 style={{ margin: '0 0 15px 0', fontSize: '32px', fontWeight: '700', color: '#ffffff', lineHeight: 1.3 }}>
            Unlock Your Solar Savings Potential
          </h1>
          <p style={{ margin: 0, fontSize: '18px', color: 'rgba(255,255,255,0.95)', fontWeight: '400' }}>
            Personalised Estimate for a Sustainable & Affordable Future
          </p>
        </div>
        
        {/* Content Section */}
        <div style={{ padding: '40px', backgroundColor: '#ffffff', color: '#333333' }}>
          
          {/* Greeting */}
          <h2 style={{ margin: '0 0 20px 0', color: '#FF6B35', fontSize: '24px', fontWeight: '600' }}>
            Hello {quote.name}
          </h2>
          <p style={{ margin: '0 0 20px 0', color: '#555555', lineHeight: 1.6, fontSize: '16px' }}>
            Thank you for exploring solar energy! We've generated a personalised savings assessment specifically for your property located at:
          </p>
          
          {/* Address */}
          <div style={{ backgroundColor: '#f8f9fa', borderLeft: '4px solid #FF6B35', padding: '15px 20px', margin: '25px 0', borderRadius: '4px' }}>
            <p style={{ margin: 0, color: '#333333', fontWeight: '600', fontSize: '16px' }}>
              {submission.address}
            </p>
          </div>
          
          {/* Property Analysis Section */}
          <h3 style={{ margin: '30px 0 25px 0', color: '#FF6B35', fontSize: '22px', fontWeight: '600', textAlign: 'center' }}>
            Your Property's Solar Analysis
          </h3>
          
          {/* Images Grid */}
          <div style={{ margin: '30px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Satellite View */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e9ecef', borderRadius: '8px', padding: '20px', textAlign: 'center' }}>
                <h4 style={{ margin: '0 0 15px 0', color: '#333333', fontSize: '16px', fontWeight: '600' }}>Satellite View</h4>
                <div style={{ borderRadius: '6px', overflow: 'hidden', border: '1px solid #dee2e6', marginBottom: '15px' }}>
                  {quote.satellite_view_url ? (
                    <img 
                      src={quote.satellite_view_url} 
                      alt="Satellite view of your property" 
                      style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block', border: 'none' }}
                    />
                  ) : (
                    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' }}>
                      Satellite View
                    </div>
                  )}
                </div>
                <p style={{ fontSize: '13px', color: '#6c757d', margin: 0, lineHeight: 1.4 }}>
                  Aerial imagery shows your roof's solar potential and layout.
                </p>
              </div>
              
              {/* Street View */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e9ecef', borderRadius: '8px', padding: '20px', textAlign: 'center' }}>
                <h4 style={{ margin: '0 0 15px 0', color: '#333333', fontSize: '16px', fontWeight: '600' }}>Street View</h4>
                <div style={{ borderRadius: '6px', overflow: 'hidden', border: '1px solid #dee2e6', marginBottom: '15px' }}>
                  {quote.street_view_url ? (
                    <img 
                      src={quote.street_view_url} 
                      alt="Street view of your property" 
                      style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block', border: 'none' }}
                    />
                  ) : (
                    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' }}>
                      Street View
                    </div>
                  )}
                </div>
                <p style={{ fontSize: '13px', color: '#6c757d', margin: 0, lineHeight: 1.4 }}>
                  Ground-level view helps assess roof angle and potential shading.
                </p>
              </div>
            </div>
          </div>
          
          {/* Address Confirmation Section */}
          <div style={{ backgroundColor: '#fff4f0', border: '1px solid #ffcab7', borderRadius: '8px', padding: '30px', textAlign: 'center', margin: '35px 0' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#FF6B35', fontSize: '20px', fontWeight: '600' }}>
              Is Your Address Correct?
            </h4>
            <p style={{ fontSize: '15px', color: '#555555', margin: '0 0 25px 0', lineHeight: 1.6 }}>
              Please confirm that the address shown above is accurate so we can provide you with the most precise solar estimate.
            </p>
            
            {/* Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <a 
                href="https://calendly.com/yilcxtyujop/30min" 
                style={{ 
                  display: 'block', backgroundColor: '#28a745', color: '#ffffff', textDecoration: 'none', 
                  padding: '12px 20px', borderRadius: '6px', fontWeight: '600', fontSize: '14px', textAlign: 'center'
                }}
              >
                ✓ Yes, It's Correct
              </a>
              <a 
                href="/" 
                style={{ 
                  display: 'block', backgroundColor: '#dc3545', color: '#ffffff', textDecoration: 'none', 
                  padding: '12px 20px', borderRadius: '6px', fontWeight: '600', fontSize: '14px', textAlign: 'center'
                }}
              >
                ✕ No, Update Address
              </a>
            </div>
          </div>
          
          <p style={{ color: '#555555', lineHeight: 1.6, margin: '30px 0', fontSize: '16px' }}>
            Discover the significant financial and environmental benefits you could achieve:
          </p>
          
          {/* Savings Section */}
          <div style={{ backgroundColor: '#fff4f0', borderRadius: '8px', padding: '30px', margin: '30px 0', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 25px 0', color: '#FF6B35', fontSize: '22px', fontWeight: '600' }}>
              See How Much You Can Save Monthly
            </h3>
            
            {/* Comparison Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px' }}>
              {/* Current Bill */}
              <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e9ecef' }}>
                <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#6c757d', marginBottom: '8px', fontWeight: '600' }}>
                  Your Current Average Monthly Bill
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', margin: '10px 0', color: '#333333' }}>
                  {formatCurrency(quote.current_monthly_bill)}
                </div>
              </div>
              
              {/* Solar Bill */}
              <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e9ecef' }}>
                <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#6c757d', marginBottom: '8px', fontWeight: '600' }}>
                  Estimated Solar Monthly Bill
                </div>
                <div style={{ fontSize: '32px', fontWeight: '700', margin: '10px 0', color: '#333333' }}>
                  {formatCurrency(quote.estimated_monthly_bill)}
                </div>
              </div>
            </div>
            
            {/* Monthly Savings */}
            <div style={{ background: 'linear-gradient(135deg, #FF6B35 0%, #D94A1A 100%)', color: '#ffffff', padding: '25px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)', marginBottom: '10px', fontWeight: '600' }}>
                Your Estimated Monthly Savings
              </div>
              <div style={{ fontSize: '36px', fontWeight: '800', margin: '10px 0', color: '#ffffff' }}>
                {formatCurrency(quote.monthly_savings)}
              </div>
              <div style={{ marginTop: '10px', fontSize: '15px', color: 'rgba(255,255,255,0.95)' }}>
                That's an incredible {Math.round(quote.savings_percentage)}% reduction in your monthly energy costs!
              </div>
            </div>
          </div>
          
          {/* Annual Savings */}
          <h3 style={{ color: '#333333', fontSize: '20px', fontWeight: '600', margin: '40px 0 20px 0' }}>
            Realising Long-Term Value
          </h3>
          
          <div style={{ backgroundColor: '#FF8C42', color: '#ffffff', padding: '25px', borderRadius: '8px', textAlign: 'center', margin: '20px 0' }}>
            <div style={{ fontSize: '13px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)', marginBottom: '10px', fontWeight: '600' }}>
              Your Estimated Annual Savings
            </div>
            <div style={{ fontSize: '36px', fontWeight: '800', margin: '10px 0', color: '#ffffff' }}>
              {formatCurrency(quote.annual_savings)}
            </div>
          </div>
          
          {/* Cost Breakdown */}
          <div style={{ backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '8px', margin: '30px 0', border: '1px solid #e9ecef' }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#FF6B35', fontSize: '20px', fontWeight: '600' }}>
              Understanding the Investment
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', fontSize: '16px', color: '#555555' }}>
              <span>Estimated System Cost</span>
              <span style={{ color: '#333333', fontWeight: '600' }}>{formatCurrency(systemCost)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', fontSize: '16px', color: '#555555' }}>
              <span>Applicable Tax Credit / Incentives</span>
              <span style={{ color: '#333333', fontWeight: '600' }}>- {formatCurrency(incentives)}</span>
            </div>
            <div style={{ borderTop: '1px solid #dee2e6', margin: '15px 0' }}></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', fontSize: '18px', color: '#333333', fontWeight: '700' }}>
              <span>Your Estimated Net Investment</span>
              <span style={{ color: '#FF6B35' }}>{formatCurrency(netInvestment)}</span>
            </div>
          </div>
          
          {/* Payback Period */}
          <div style={{ backgroundColor: '#f8f9fa', padding: '30px', borderRadius: '8px', margin: '30px 0', textAlign: 'center', border: '1px solid #e9ecef' }}>
            <p style={{ fontSize: '16px', margin: '0 0 10px 0', color: '#555555' }}>
              Your investment is projected to pay for itself in just
            </p>
            <div style={{ fontSize: '48px', fontWeight: '800', color: '#FF6B35', lineHeight: 1, margin: '15px 0' }}>
              {paybackYears}
            </div>
            <div style={{ fontSize: '20px', color: '#333333', margin: '10px 0', fontWeight: '600' }}>
              YEARS
            </div>
            <p style={{ fontSize: '15px', color: '#6c757d', margin: '15px 0 0 0', lineHeight: 1.5 }}>
              That means decades of enjoying significantly reduced, clean energy bills afterwards!
            </p>
          </div>
          
          {/* Trust Section */}
          <div style={{ textAlign: 'center', margin: '40px 0 30px 0' }}>
            <div style={{ display: 'inline-block', backgroundColor: '#FF6B35', color: 'white', padding: '8px 15px', borderRadius: '20px', fontSize: '14px', fontWeight: '600', marginBottom: '15px' }}>
              Winner of The Queen's Award for Enterprise: Sustainable Development 2022
            </div>
            <div style={{ margin: '15px 0' }}>
              <div style={{ display: 'inline-block', backgroundColor: '#666666', color: 'white', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', fontSize: '16px' }}>
                TRUSTMARK Certified
              </div>
            </div>
            <p style={{ fontSize: '14px', color: '#6c757d', margin: '10px 0' }}>
              Government Endorsed Quality Standards
            </p>
          </div>
          
          <p style={{ textAlign: 'center', margin: '30px 0', fontSize: '16px', color: '#333333', lineHeight: 1.5 }}>
            Ready to take the next step towards energy independence and massive savings?
          </p>
          
          {/* CTA Button */}
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <a 
              href="https://calendly.com/yilcxtyujop/30min" 
              style={{ 
                display: 'inline-block', 
                background: 'linear-gradient(135deg, #FF6B35 0%, #D94A1A 100%)', 
                color: '#ffffff', textDecoration: 'none', padding: '18px 35px', 
                borderRadius: '25px', fontWeight: '700', fontSize: '16px', textTransform: 'uppercase'
              }}
            >
              Schedule Your Free Solar Consultation
            </a>
          </div>
          
          <p style={{ color: '#6c757d', lineHeight: 1.6, textAlign: 'center', margin: '20px 0', fontSize: '14px' }}>
            Connect with our expert solar specialists. They can provide a precise quote, explain financing options, and answer all your questions with no obligation.
          </p>
          
          <p style={{ margin: '30px 0 0 0', color: '#333333', fontSize: '16px' }}>
            Warm regards,<br />
            <strong style={{ color: '#FF6B35', fontSize: '18px' }}>Your Solar Energy Advisor</strong>
          </p>
          
        </div>
        
        {/* Footer */}
        <div style={{ backgroundColor: '#f8f9fa', padding: '25px', textAlign: 'center', color: '#6c757d', fontSize: '12px', lineHeight: 1.5, borderTop: '1px solid #e9ecef' }}>
          <p style={{ margin: '0 0 10px 0' }}>
            This is a personalised savings estimate based on the information provided and typical energy patterns. Actual savings and system performance may vary based on factors like installation specifics, weather, changes in energy usage, and future utility rates.
          </p>
          <p style={{ margin: 0 }}>
            © {currentYear} AES Solar | 
            <a href="#" style={{ color: '#FF6B35', textDecoration: 'none', margin: '0 5px' }}>Privacy Policy</a> | 
            <a href="#" style={{ color: '#FF6B35', textDecoration: 'none', margin: '0 5px' }}>Unsubscribe</a>
          </p>
        </div>
        
      </div>
      
    </div>
  );
};

export default QuotePage;