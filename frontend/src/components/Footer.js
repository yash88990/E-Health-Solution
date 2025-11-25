import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>eHealth Solution Hub</h3>
            <p>Your trusted healthcare partner providing comprehensive medical services with compassion and excellence.</p>
          </div>
          
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Services</h4>
            <ul>
              <li>Emergency Care</li>
              <li>Outpatient Services</li>
              <li>Laboratory Services</li>
              <li>Diagnostic Imaging</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contact Us</h4>
            <ul>
              <li>📞 +1 (555) 123-4567</li>
              <li>📧 info@ehealth.com</li>
              <li>📍 123 Healthcare Street</li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 eHealth Solution Hub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;