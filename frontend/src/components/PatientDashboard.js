import React, { useState, useEffect } from 'react';
import { getDoctors, createAppointment, getAppointments, getDepartments } from '../utils/api';

function PatientDashboard({ user, onLogout }) {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    phone: user.phone || '',
    nic: user.nic || '',
    address: user.address || '',
    department: '',
    doctor: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    hasVisited: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [doctorsRes, appointmentsRes, deptRes] = await Promise.all([
        getDoctors(),
        getAppointments(),
        getDepartments()
      ]);
      setDoctors(doctorsRes.data.doctors);
      setAppointments(appointmentsRes.data.appointments);
      setDepartments(deptRes.data.departments);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    });
    
    // Reset doctor when department changes
    if (name === 'department') {
      setFormData(prev => ({ ...prev, doctor: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await createAppointment(formData);
      setSuccess('Appointment booked successfully! Waiting for doctor approval.');
      setFormData({
        ...formData,
        department: '',
        doctor: '',
        appointmentDate: '',
        appointmentTime: '',
        reason: '',
        hasVisited: false
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    }
  };

  const filteredDoctors = doctors.filter(doc => doc.specialty === formData.department);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="header">
        <h1>🏥 Patient Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.firstName} {user.lastName}!</span>
          <button onClick={onLogout} className="btn logout-btn">Logout</button>
        </div>
      </div>

      <div className="content">
        <div className="card">
          <h2>Book Appointment</h2>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>NIC (National ID)</label>
                <input
                  type="text"
                  name="nic"
                  value={formData.nic}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept._id} value={dept.name}>{dept.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Select Doctor</label>
                <select
                  name="doctor"
                  value={formData.doctor}
                  onChange={handleChange}
                  disabled={!formData.department}
                  required
                >
                  <option value="">Choose a doctor...</option>
                  {filteredDoctors.map(doc => (
                    <option key={doc._id} value={doc._id}>
                      Dr. {doc.firstName} {doc.lastName} - {doc.specialty}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Appointment Date</label>
                <input
                  type="date"
                  name="appointmentDate"
                  value={formData.appointmentDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Appointment Time</label>
                <input
                  type="time"
                  name="appointmentTime"
                  value={formData.appointmentTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="2"
                placeholder="Your address"
                required
              />
            </div>

            <div className="form-group">
              <label>Reason for Visit</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="3"
                placeholder="Describe your symptoms or reason for visit"
                required
              />
            </div>

            <div className="checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="hasVisited"
                  checked={formData.hasVisited}
                  onChange={handleChange}
                />
                <span>I have visited this hospital before</span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary">Book Appointment</button>
          </form>
        </div>

        <div className="card">
          <h2>My Appointments</h2>
          {appointments.length === 0 ? (
            <div className="empty-state">No appointments yet</div>
          ) : (
            appointments.map(apt => (
              <div key={apt._id} className="appointment-card">
                <h3>Dr. {apt.doctor.firstName} {apt.doctor.lastName}</h3>
                <p><strong>Department:</strong> {apt.department}</p>
                <p><strong>Date:</strong> {new Date(apt.appointmentDate).toLocaleDateString()} at {apt.appointmentTime}</p>
                <p><strong>Reason:</strong> {apt.reason}</p>
                <span className={`status status-${apt.status.toLowerCase()}`}>
                  {apt.status}
                </span>
                
                {apt.message && (
                  <div className="message-box">
                    <strong>Doctor's Message:</strong> {apt.message}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientDashboard;