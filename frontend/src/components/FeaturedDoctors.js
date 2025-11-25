import React, { useState, useEffect } from 'react';
import { getDoctors } from '../utils/api';
import { Link } from 'react-router-dom';

function FeaturedDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      const { data } = await getDoctors();

      // Fix: ensure name always exists
      const cleanedDoctors = data.doctors.map((doc) => ({
        ...doc,
        displayName:  doc.firstName  || "Unknown",
      }));

      setDoctors(cleanedDoctors.slice(0, 6));
    } catch (err) {
      console.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="featured-doctors-section">
        <div className="featured-doctors-container">
          <h2 className="section-title">Our Expert Doctors</h2>
          <p className="section-description">Loading doctors...</p>
        </div>
      </div>
    );
  }

  if (doctors.length === 0) {
    return null;
  }

  return (
    <div className="featured-doctors-section">
      <div className="featured-doctors-container">
        <h2 className="section-title">Meet Our Expert Doctors</h2>
        <p className="section-description">
          Highly qualified medical professionals dedicated to your health and well-being
        </p>

        <div className="doctors-grid">
          {doctors.map((doctor) => {
            // Fix initials
            const initials = doctor.displayName
              .split(" ")
              .map((n) => n.charAt(0))
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div key={doctor._id} className="doctor-card">
                <div className="doctor-avatar">
                  <div className="avatar-circle">{initials}</div>
                </div>

                {/* Fix doctor name */}
                <h3 className="doctor-name">{doctor.displayName}</h3>

                <p className="doctor-specialty">
                  {doctor.specialty || "General Physician"}
                </p>

                <div className="doctor-info">
                  {doctor.qualification && (
                    <p className="doctor-qualification">
                      <strong>Qualification:</strong> {doctor.qualification}
                    </p>
                  )}

                  {doctor.experience && (
                    <p className="doctor-experience">
                      <strong>Experience:</strong> {doctor.experience} years
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="view-all-doctors">
          <Link to="/login" className="btn-view-all">
            Book Appointment with Our Doctors
          </Link>
        </div>
      </div>
    </div>
  );
}

export default FeaturedDoctors;
