import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Home, Zap } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SolarQuoteForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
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
      if (!formData.name || !formData.address) {
        throw new Error('Please fill in name and address');
      }

      const submitData = {
        name: formData.name,
        address: formData.address,
        property_type: formData.property_type,
        prospect_slug: 'solar-partner'
      };

      const response = await axios.post(`${API}/submissions`, submitData);
      if (response.data.success) {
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
          <div className="solar-icon">
            <Zap size={28} />
          </div>
          <h1 className="form-title">Get Your Solar Quote</h1>
          <p className="form-subtitle">Enter your details to generate your personalised solar estimate.</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#dc2626',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            textAlign: 'center',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              <User className="form-label-icon" size={18} />
              Full Name *
            </label>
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
            <label className="form-label" htmlFor="address">
              <MapPin className="form-label-icon" size={18} />
              Property Address *
            </label>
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
            <label className="form-label" htmlFor="property_type">
              <Home className="form-label-icon" size={18} />
              Property Type
            </label>
            <select
              id="property_type"
              name="property_type"
              value={formData.property_type}
              onChange={handleChange}
              className="form-select"
            >
              <option value="residential">🏠 Residential</option>
              <option value="commercial">🏢 Commercial</option>
              <option value="industrial">🏭 Industrial</option>
            </select>
          </div>

          <button type="submit" disabled={isSubmitting} className="submit-btn">
            {isSubmitting ? (
              <>
                <div style={{
                  width: '18px', height: '18px', border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTop: '2px solid #ffffff', borderRadius: '50%', animation: 'spin 1s linear infinite'
                }}></div>
                Submitting...
              </>
            ) : (
              <>
                <Zap size={18} />
                Get My Solar Quote
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SolarQuoteForm;