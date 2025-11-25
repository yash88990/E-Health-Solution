import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDoctors, getDepartments } from '../utils/api';

function Hero() {
  const [doctorCount, setDoctorCount] = useState(0);
  const [departmentCount, setDepartmentCount] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [doctorsRes, deptRes] = await Promise.all([
        getDoctors(),
        getDepartments()
      ]);
      setDoctorCount(doctorsRes.data.count || doctorsRes.data.doctors.length);
      setDepartmentCount(deptRes.data.count || deptRes.data.departments.length);
    } catch (err) {
      console.error('Failed to load stats');
    }
  };

  return (
    <div className="hero-section">
      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            Your Health, <span className="hero-highlight">Our Priority</span>
          </h1>
          <p className="hero-subtitle">
            Experience world-class healthcare with our state-of-the-art facilities 
            and highly qualified medical professionals. Book your appointment today 
            and take the first step towards better health.
          </p>
          <div className="hero-buttons">
            <Link to="/appointment" className="btn-hero-primary">
              Book Appointment
            </Link>
            <Link to="/about" className="btn-hero-secondary">
              Learn More
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img 
            src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600" 
            alt="Healthcare" 
          />
        </div>
      </div>
      
      <div className="hero-stats">
        <div className="stat-card">
          <h3>24/7</h3>
          <p>Emergency Service</p>
        </div>
        <div className="stat-card">
          <h3>{doctorCount}+</h3>
          <p>Expert Doctors</p>
        </div>
        <div className="stat-card">
          <h3>{departmentCount}+</h3>
          <p>Departments</p>
        </div>
        <div className="stat-card">
          <h3>15+</h3>
          <p>Years Experience</p>
        </div>
      </div>
    </div>
  );
}

export default Hero;