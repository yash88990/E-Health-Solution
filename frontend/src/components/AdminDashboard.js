import React, { useState, useEffect } from 'react';
import { 
  getStats, 
  getAllUsers, 
  getAppointments, 
  getPendingDoctors,
  approveDoctor,
  rejectDoctor,
  addDoctor,
  deleteUser,
  adminRespondAppointment
} from '../utils/api';

function AdminDashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    contact: '',
    specialty: '',
    qualification: '',
    experience: ''
  });
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseData, setResponseData] = useState({ status: '', message: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, usersRes, appointmentsRes, pendingRes] = await Promise.all([
        getStats(),
        getAllUsers(),
        getAppointments(),
        getPendingDoctors()
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setAppointments(appointmentsRes.data.appointments);
      setPendingDoctors(pendingRes.data.doctors);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveDoctor = async (id) => {
    try {
      await approveDoctor(id);
      loadData();
    } catch (err) {
      alert('Failed to approve doctor');
    }
  };

  const handleRejectDoctor = async (id) => {
    if (window.confirm('Are you sure you want to reject this doctor application?')) {
      try {
        await rejectDoctor(id);
        loadData();
      } catch (err) {
        alert('Failed to reject doctor');
      }
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await addDoctor(newDoctor);
      setShowAddDoctor(false);
      setNewDoctor({
        username: '',
        password: '',
        name: '',
        email: '',
        contact: '',
        specialty: '',
        qualification: '',
        experience: ''
      });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add doctor');
    }
  };

  const handleDeleteUser = async (id, role) => {
    if (window.confirm(`Are you sure you want to delete this ${role}?`)) {
      try {
        await deleteUser(id);
        loadData();
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  };

  const handleRespondAppointment = async (aptId) => {
    if (!responseData.status) {
      alert('Please select a status');
      return;
    }

    try {
      await adminRespondAppointment(aptId, responseData);
      setRespondingTo(null);
      setResponseData({ status: '', message: '' });
      loadData();
    } catch (err) {
      alert('Failed to update appointment');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="header">
        <h1>🏥 Admin Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user.name}!</span>
          <button onClick={onLogout} className="btn logout-btn">Logout</button>
        </div>
      </div>

      <div className="content">
        {error && <div className="error">{error}</div>}
        
        {/* Tab Navigation */}
        <div className="tabs">
          <button 
            className={activeTab === 'overview' ? 'tab-active' : 'tab'}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={activeTab === 'doctors' ? 'tab-active' : 'tab'}
            onClick={() => setActiveTab('doctors')}
          >
            Doctors ({pendingDoctors.length} Pending)
          </button>
          <button 
            className={activeTab === 'users' ? 'tab-active' : 'tab'}
            onClick={() => setActiveTab('users')}
          >
            All Users
          </button>
          <button 
            className={activeTab === 'appointments' ? 'tab-active' : 'tab'}
            onClick={() => setActiveTab('appointments')}
          >
            Appointments
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Patients</h3>
                <p className="stat-number">{stats?.totalPatients || 0}</p>
              </div>
              <div className="stat-card">
                <h3>Approved Doctors</h3>
                <p className="stat-number">{stats?.totalDoctors || 0}</p>
              </div>
              <div className="stat-card">
                <h3>Pending Doctors</h3>
                <p className="stat-number" style={{color: '#f39c12'}}>{stats?.pendingDoctors || 0}</p>
              </div>
              <div className="stat-card">
                <h3>Total Appointments</h3>
                <p className="stat-number">{stats?.totalAppointments || 0}</p>
              </div>
              <div className="stat-card">
                <h3>Pending Appointments</h3>
                <p className="stat-number" style={{color: '#e74c3c'}}>{stats?.pendingAppointments || 0}</p>
              </div>
              <div className="stat-card">
                <h3>Approved Appointments</h3>
                <p className="stat-number" style={{color: '#27ae60'}}>{stats?.approvedAppointments || 0}</p>
              </div>
            </div>
          </>
        )}

        {/* Doctors Tab */}
        {activeTab === 'doctors' && (
          <div className="card">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2>Doctor Management</h2>
              <button 
                onClick={() => setShowAddDoctor(!showAddDoctor)}
                className="btn"
              >
                {showAddDoctor ? 'Cancel' : '+ Add Doctor'}
              </button>
            </div>

            {showAddDoctor && (
              <form onSubmit={handleAddDoctor} className="add-doctor-form">
                <h3>Add New Doctor</h3>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Username"
                    value={newDoctor.username}
                    onChange={(e) => setNewDoctor({...newDoctor, username: e.target.value})}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={newDoctor.password}
                    onChange={(e) => setNewDoctor({...newDoctor, password: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newDoctor.name}
                    onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newDoctor.email}
                    onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Contact"
                    value={newDoctor.contact}
                    onChange={(e) => setNewDoctor({...newDoctor, contact: e.target.value})}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Specialty"
                    value={newDoctor.specialty}
                    onChange={(e) => setNewDoctor({...newDoctor, specialty: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Qualification"
                    value={newDoctor.qualification}
                    onChange={(e) => setNewDoctor({...newDoctor, qualification: e.target.value})}
                    required
                  />
                  <input
                    type="number"
                    placeholder="Years of Experience"
                    value={newDoctor.experience}
                    onChange={(e) => setNewDoctor({...newDoctor, experience: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-confirm">Add Doctor</button>
              </form>
            )}

            <h3 style={{marginTop: '30px'}}>Pending Approvals</h3>
            {pendingDoctors.length === 0 ? (
              <p>No pending doctor approvals</p>
            ) : (
              pendingDoctors.map(doc => (
                <div key={doc._id} className="approval-card">
                  <div>
                    <h4>{doc.name}</h4>
                    <p><strong>Specialty:</strong> {doc.specialty}</p>
                    <p><strong>Qualification:</strong> {doc.qualification}</p>
                    <p><strong>Experience:</strong> {doc.experience} years</p>
                    <p><strong>Contact:</strong> {doc.contact}</p>
                    <p><strong>Email:</strong> {doc.email}</p>
                  </div>
                  <div className="action-buttons">
                    <button
                      onClick={() => handleApproveDoctor(doc._id)}
                      className="btn btn-confirm"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectDoctor(doc._id)}
                      className="btn btn-cancel"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="card">
            <h2>All Users</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Details</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.username}</td>
                    <td>
                      <span className={`role-badge role-${u.role}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.role === 'doctor' && (
                        <span className={u.isApproved ? 'badge-approved' : 'badge-pending'}>
                          {u.isApproved ? 'Approved' : 'Pending'}
                        </span>
                      )}
                    </td>
                    <td>{u.specialty || u.contact || '-'}</td>
                    <td>
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(u._id, u.role)}
                          className="btn-delete-small"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <div className="card">
            <h2>All Appointments</h2>
            {appointments.length === 0 ? (
              <div className="empty-state">No appointments yet</div>
            ) : (
              appointments.map(apt => (
                <div key={apt._id} className="appointment-card">
                  <h3>{apt.patient.name} → Dr. {apt.doctor.name}</h3>
                  <p><strong>Specialty:</strong> {apt.doctor.specialty}</p>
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
                            placeholder="Message to patient (e.g., 'Not available at that time. Please reschedule.')"
                            value={responseData.message}
                            onChange={(e) => setResponseData({ ...responseData, message: e.target.value })}
                            rows="2"
                            className="form-control"
                          />
                          
                          <div className="action-buttons">
                            <button
                              onClick={() => handleRespondAppointment(apt._id)}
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
                          Respond
                        </button>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;