const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/admin/pending-doctors
// @desc    Get all pending doctor approvals
// @access  Private (Admin only)
router.get('/pending-doctors', protect, authorize('admin'), async (req, res) => {
  try {
    const pendingDoctors = await User.find({ 
      role: 'doctor', 
      isApproved: false 
    }).select('-password');
    
    res.json({
      success: true,
      count: pendingDoctors.length,
      doctors: pendingDoctors
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   PUT /api/admin/approve-doctor/:id
// @desc    Approve a doctor
// @access  Private (Admin only)
router.put('/approve-doctor/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    
    if (!doctor) {
      return res.status(404).json({ 
        success: false,
        message: 'Doctor not found' 
      });
    }
    
    if (doctor.role !== 'doctor') {
      return res.status(400).json({ 
        success: false,
        message: 'User is not a doctor' 
      });
    }
    
    doctor.isApproved = true;
    doctor.approvedAt = new Date();
    doctor.approvedBy = req.user._id;
    await doctor.save();
    
    res.json({
      success: true,
      message: 'Doctor approved successfully',
      doctor: {
        id: doctor._id,
        name: doctor.name,
        specialty: doctor.specialty,
        isApproved: doctor.isApproved
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   DELETE /api/admin/reject-doctor/:id
// @desc    Reject/Delete a pending doctor
// @access  Private (Admin only)
router.delete('/reject-doctor/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    
    if (!doctor) {
      return res.status(404).json({ 
        success: false,
        message: 'Doctor not found' 
      });
    }
    
    await User.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Doctor application rejected and removed'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   POST /api/admin/add-doctor
// @desc    Admin adds a doctor directly (pre-approved)
// @access  Private (Admin only)
router.post('/add-doctor', protect, authorize('admin'), async (req, res) => {
  try {
    const { username, password, name, email, contact, specialty, qualification, experience } = req.body;
    
    const userExists = await User.findOne({ username });
    if (userExists) {
      return res.status(400).json({ 
        success: false,
        message: 'Username already exists' 
      });
    }
    
    const doctor = await User.create({
      username,
      password,
      name,
      email,
      contact,
      role: 'doctor',
      specialty,
      qualification,
      experience,
      isApproved: true, // Admin-added doctors are pre-approved
      approvedAt: new Date(),
      approvedBy: req.user._id
    });
    
    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      doctor: {
        id: doctor._id,
        name: doctor.name,
        specialty: doctor.specialty,
        isApproved: doctor.isApproved
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   DELETE /api/admin/delete-user/:id
// @desc    Delete any user (except admin)
// @access  Private (Admin only)
router.delete('/delete-user/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Prevent deleting admin
    if (user.role === 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Cannot delete admin user' 
      });
    }
    
    // Delete user's appointments
    await Appointment.deleteMany({ 
      $or: [{ patient: user._id }, { doctor: user._id }] 
    });
    
    await User.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: `${user.role} deleted successfully`
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   PUT /api/admin/appointment/:id/respond
// @desc    Admin responds to appointment with message
// @access  Private (Admin only)
router.put('/appointment/:id/respond', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, message } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { 
        status, 
        message,
        respondedBy: req.user._id,
        respondedAt: new Date()
      },
      { new: true }
    ).populate('patient', 'name').populate('doctor', 'name specialty');
    
    if (!appointment) {
      return res.status(404).json({ 
        success: false,
        message: 'Appointment not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Appointment updated successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

module.exports = router;