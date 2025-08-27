import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SolarQuoteForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    phone: '',
    monthly_bill: '',
    roof_size: '',
    property_type: 'residential'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // Validate required fields
      if (!formData.name || !formData.email || !formData.address || !formData.monthly_bill) {
        throw new Error('Please fill in all required fields');
      }

      // Convert numeric fields
      const submitData = {
        ...formData,
        monthly_bill: parseFloat(formData.monthly_bill),
        roof_size: formData.roof_size ? parseFloat(formData.roof_size) : null,
        prospect_slug: 'solar-partner'
      };

      console.log('Submitting data:', submitData);

      const response = await axios.post(`${API}/submissions`, submitData);
      
      if (response.data.success) {
        // Navigate to loading page with submission_id and prospect_slug
        navigate(`/loading?submission_id=${response.data.submission_id}&prospect_slug=${response.data.prospect_slug}`);
      } else {
        throw new Error('Failed to submit form');
      }
    } catch (err) {
      console.error('Form submission error:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="solar-form-container">
      <div className="form-card">
        <div className="form-header">
          <h1 className="form-title">☀️ Get Your Solar Quote</h1>
          <p className="form-subtitle">
            Discover how much you can save with solar energy. Get your personalized quote in minutes!
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#dc2626',
            padding: '1rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address *</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">Property Address *</label>
            <input
              id="address"
              name="address"
              type="text"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your property address"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="monthly_bill">Monthly Electric Bill ($) *</label>
            <input
              id="monthly_bill"
              name="monthly_bill"
              type="number"
              min="0"
              step="0.01"
              value={formData.monthly_bill}
              onChange={handleChange}
              placeholder="Enter your average monthly bill"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="roof_size">Estimated Roof Size (sq ft)</label>
            <input
              id="roof_size"
              name="roof_size"
              type="number"
              min="0"
              value={formData.roof_size}
              onChange={handleChange}
              placeholder="Optional - estimated roof size"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="property_type">Property Type</label>
            <select
              id="property_type"
              name="property_type"
              value={formData.property_type}
              onChange={handleChange}
              className="form-select"
            >
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="submit-btn"
            style={{ gridColumn: '1 / -1' }}
          >
            {isSubmitting ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTop: '2px solid #ffffff',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
                Submitting...
              </span>
            ) : (
              '⚡ Get My Solar Quote'
            )}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          fontSize: '0.9rem',
          color: '#6b7280'
        }}>
          <p>🔒 Your information is secure and will never be shared</p>
          <p>📞 No spam calls - we respect your privacy</p>
        </div>
      </div>
    </div>
  );
};

export default SolarQuoteForm;