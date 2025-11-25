import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../utils/api';

function Register({ onToggle }) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    role: 'patient',
    // Patient fields
    age: '',
    contact: '',
    // Doctor fields
    specialty: '',
    qualification: '',
    experience: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data } = await register(formData);
      setSuccess(data.message || 'Registered successfully');
      setTimeout(() => {
        if (onToggle) return onToggle();
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>🏥 eHealth Solution Hub</h1>
        <p className="subtitle">Register Your Account</p>

        <form onSubmit={handleSubmit}>
          <h2>Register</h2>

          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          <div className="form-group">
            <label>Account Type</label>
            <select name="role" value={formData.role} onChange={handleChange} required>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor (Requires Approval)</option>
            </select>
          </div>

          <div className="form-group">
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <input
              type="text"
              name="contact"
              placeholder="Contact Number"
              value={formData.contact}
              onChange={handleChange}
              required
            />
          </div>

          {formData.role === 'patient' && (
            <div className="form-group">
              <input
                type="number"
                name="age"
                placeholder="Age"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {formData.role === 'doctor' && (
            <>
              <div className="form-group">
                <input
                  type="text"
                  name="specialty"
                  placeholder="Specialty (e.g., Cardiology)"
                  value={formData.specialty}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="text"
                  name="qualification"
                  placeholder="Qualification (e.g., MD, MBBS)"
                  value={formData.qualification}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="number"
                  name="experience"
                  placeholder="Years of Experience"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="info-box">
                ℹ️ Doctor accounts require admin approval before you can login
              </div>
            </>
          )}

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>

          <p className="toggle-link">
            Already have an account?{' '}
            <button
              type="button"
              className="link-button"
              onClick={() => {
                if (onToggle) return onToggle();
                navigate('/login');
              }}
              disabled={loading}
            >
              Login
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;