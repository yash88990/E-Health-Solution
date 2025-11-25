import React from 'react';

function About() {
  return (
    <div className="about-section" id="about">
      <div className="about-container">
        <div className="about-content">
          <h2 className="section-title">About Our Hospital</h2>
          <h3 className="section-subtitle">Committed to Excellence in Healthcare</h3>
          
          <p className="about-text">
            Welcome to eHealth Solution Hub, where we combine cutting-edge medical 
            technology with compassionate care. Our hospital has been serving the 
            community for over 15 years, providing comprehensive healthcare services 
            to patients of all ages.
          </p>
          
          <p className="about-text">
            Our team of highly skilled doctors, nurses, and healthcare professionals 
            work tirelessly to ensure that every patient receives personalized care 
            tailored to their unique needs. We believe in treating not just the 
            illness, but the whole person.
          </p>
          
          <div className="about-features">
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">
                <h4>Advanced Technology</h4>
                <p>State-of-the-art medical equipment</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">
                <h4>Expert Doctors</h4>
                <p>Highly qualified and experienced</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">
                <h4>24/7 Emergency</h4>
                <p>Round-the-clock emergency services</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">
                <h4>Patient Care</h4>
                <p>Compassionate and personalized care</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="about-image">
          <img 
            src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500" 
            alt="Hospital" 
          />
        </div>
      </div>
    </div>
  );
}

export default About;