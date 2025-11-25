import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import About from './components/About';
import Services from './components/Services';
import Contact from './components/Contact';
import AppointmentPage from './components/AppointmentPage'; // NEW
import Login from './components/Login';
import Register from './components/Register';
import PatientDashboard from './components/PatientDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import AdminDashboard from './components/AdminDashboard';
import { getCurrentUser } from './utils/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const { data } = await getCurrentUser();
        setUser(data.user);
      } catch (err) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <div className="app">
        {!user && <Navbar />}
        
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={!user ? <HomePage /> : <Navigate to="/dashboard" />} />
          <Route path="/about" element={!user ? <About /> : <Navigate to="/dashboard" />} />
          <Route path="/services" element={!user ? <Services /> : <Navigate to="/dashboard" />} />
          <Route path="/contact" element={!user ? <Contact /> : <Navigate to="/dashboard" />} />
          
          {/* Appointment Route - Shows login prompt if not authenticated */}
          <Route path="/appointment" element={<><Navbar /><AppointmentPage /><Footer /></>} />
          
          {/* Auth Routes */}
          <Route 
            path="/login" 
            element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/register" 
            element={!user ? <Register /> : <Navigate to="/dashboard" />} 
          />
          
          {/* Protected Dashboard Route */}
          <Route 
            path="/dashboard" 
            element={
              user ? (
                user.role === 'patient' ? (
                  <PatientDashboard user={user} onLogout={handleLogout} />
                ) : user.role === 'doctor' ? (
                  <DoctorDashboard user={user} onLogout={handleLogout} />
                ) : user.role === 'admin' ? (
                  <AdminDashboard user={user} onLogout={handleLogout} />
                ) : (
                  <Navigate to="/" />
                )
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        
        {!user && <Footer />}
      </div>
    </Router>
  );
}

export default App;