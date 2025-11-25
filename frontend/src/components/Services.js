import React, { useState, useEffect } from 'react';
import { getDepartments } from '../utils/api';

function Services() {
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const { data } = await getDepartments();
      setDepartments(data.departments);
    } catch (err) {
      console.error('Failed to load departments');
    }
  };

  const serviceIcons = {
    'Cardiology': '❤️',
    'Neurology': '🧠',
    'Orthopedics': '🦴',
    'Pediatrics': '👶',
    'Dermatology': '✨',
    'Oncology': '🎗️',
    'Radiology': '🔬',
    'ENT': '👂',
    'General Medicine': '⚕️'
  };

  return (
    <div className="services-section" id="services">
      <div className="services-container">
        <h2 className="section-title">Our Medical Services</h2>
        <p className="section-description">
          Comprehensive healthcare services delivered by expert specialists
        </p>
        
        <div className="services-grid">
          {departments.map(dept => (
            <div key={dept._id} className="service-card">
              <div className="service-icon">
                {serviceIcons[dept.name] || '🏥'}
              </div>
              <h3 className="service-title">{dept.name}</h3>
              <p className="service-description">
                {dept.description || 'Expert medical care and treatment'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Services;