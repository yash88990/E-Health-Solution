import React, { useState, useEffect } from 'react';
import { getAppointments, respondToAppointment } from '../utils/api';

function DoctorDashboard({ user, onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseData, setResponseData] = useState({ status: '', message: '' });

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const { data } = await getAppointments();
      setAppointments(data.appointments);
    } catch (err) {
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (appointmentId) => {
    if (!responseData.status) {
      alert('Please select a status');
      return;
    }

    try {
      await respondToAppointment(appointmentId, responseData);
      setRespondingTo(null);
      setResponseData({ status: '', message: '' });
      loadAppointments();
    } catch (err) {
      setError('Failed to update appointment');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="header">
        <h1>🏥 Doctor Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.name}!</span>
          <button onClick={onLogout} className="btn logout-btn">Logout</button>
        </div>
      </div>

      <div className="content">
        <div className="card">
          <h2>Patient Appointments</h2>
          {error && <div className="error">{error}</div>}
          
          {appointments.length === 0 ? (
            <div className="empty-state">No appointments scheduled</div>
          ) : (
            appointments.map(apt => (
              <div key={apt._id} className="appointment-card">
                <h3>{apt.patient.name}</h3>
                <p><strong>Age:</strong> {apt.patient.age} years</p>
                <p><strong>Contact:</strong> {apt.patient.contact}</p>
                <p><strong>Date:</strong> {apt.date} at {apt.time}</p>
                <p><strong>Reason:</strong> {apt.reason}</p>
                <span className={`status status-${apt.status.toLowerCase()}`}>
                  {apt.status}
                </span>
                
                {apt.message && (
                  <div className="message-box">
                    <strong>Message:</strong> {apt.message}
                  </div>
                )}
                
                {apt.status === 'Pending' && (
                  <>
                    {respondingTo === apt._id ? (
                      <div className="response-form">
                        <select
                          value={responseData.status}
                          onChange={(e) => setResponseData({ ...responseData, status: e.target.value })}
                          className="form-control"
                        >
                          <option value="">Select Action</option>
                          <option value="Approved">Approve</option>
                          <option value="Rejected">Reject</option>
                        </select>
                        
                        <textarea
                          placeholder="Message to patient (optional)"
                          value={responseData.message}
                          onChange={(e) => setResponseData({ ...responseData, message: e.target.value })}
                          rows="2"
                          className="form-control"
                        />
                        
                        <div className="action-buttons">
                          <button
                            onClick={() => handleRespond(apt._id)}
                            className="btn btn-confirm"
                          >
                            Submit
                          </button>
                          <button
                            onClick={() => {
                              setRespondingTo(null);
                              setResponseData({ status: '', message: '' });
                            }}
                            className="btn btn-cancel"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRespondingTo(apt._id)}
                        className="btn btn-primary"
                        style={{ marginTop: '10px' }}
                      >
                        Respond to Appointment
                      </button>
                    )}
                  </>
                )}
                
                {apt.status === 'Approved' && (
                  <button
                    onClick={() => {
                      setRespondingTo(apt._id);
                      setResponseData({ status: 'Completed', message: '' });
                      handleRespond(apt._id);
                    }}
                    className="btn btn-complete"
                    style={{ marginTop: '10px' }}
                  >
                    Mark as Completed
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;