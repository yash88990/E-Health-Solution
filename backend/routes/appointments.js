const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/appointments
// @desc    Create appointment with full details
// @access  Private (Patient only)
router.post('/', protect, authorize('patient'), async (req, res) => {
  try {
    // Check if user exists (should be handled by middleware but double-check)
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const {
      doctor,
      department,
      appointmentDate,
      appointmentTime,
      reason,
      firstName,
      lastName,
      email,
      phone,
      nic,
      address,
      hasVisited
    } = req.body;
    
    // Create appointment with proper field mapping
    const appointment = await Appointment.create({
      patient: req.user._id,
      patientFirstName: firstName || req.user.firstName,
      patientLastName: lastName || req.user.lastName,
      patientEmail: email || req.user.email,
      patientPhone: phone || req.user.phone,
      patientNIC: nic || req.user.nic,
      patientAddress: address || req.user.address,
      hasVisited: hasVisited || false,
      doctor,
      department,
      appointmentDate,  // Map appointmentDate to date field
      appointmentTime,  // Map appointmentTime to time field
      reason
    });
    
    // Populate doctor and patient info
    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'firstName lastName specialty')
      .populate('patient', 'firstName lastName');
    
    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully! Waiting for doctor approval.',
      appointment: populated
    });
  } catch (error) {
    console.error('Appointment creation error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   GET /api/appointments
// @desc    Get appointments (filtered by role)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    // Check if user exists
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    let query = {};
    
    if (req.user.role === 'patient') {
      query.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      query.doctor = req.user._id;
    }
    // Admin can see all appointments (no query filter)
    
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialty')
      .populate('respondedBy', 'firstName lastName role')
      .sort('-createdAt');
    
    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   PUT /api/appointments/:id/respond
// @desc    Respond to appointment
// @access  Private (Doctor only)
router.put('/:id/respond', protect, authorize('doctor'), async (req, res) => {
  try {
    // Check if user exists
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const { status, message } = req.body;
    
    // Find appointment belonging to this doctor
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: req.user._id
    });
    
    if (!appointment) {
      return res.status(404).json({ 
        success: false,
        message: 'Appointment not found or you are not authorized' 
      });
    }
    
    // Update appointment
    appointment.status = status;
    appointment.message = message || '';
    appointment.respondedBy = req.user._id;
    appointment.respondedAt = new Date();
    await appointment.save();
    
    // Return populated appointment
    const updated = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialty');
    
    res.json({
      success: true,
      message: 'Appointment updated successfully',
      appointment: updated
    });
  } catch (error) {
    console.error('Respond to appointment error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

module.exports = router;