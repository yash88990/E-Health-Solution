const express = require('express');
const router = express.Router();
const User = require('../models/User'); // ✅ Import, don't redefine
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/users/doctors
// @desc    Get all approved doctors
// @access  Public
router.get('/doctors', async (req, res) => {
  try {
    const doctors = await User.find({ 
      role: 'doctor',
      isApproved: true 
    }).select('-password');
    
    res.json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private (Admin)
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor', isApproved: true });
    const pendingDoctors = await User.countDocuments({ role: 'doctor', isApproved: false });
    const totalUsers = await User.countDocuments();
    
    res.json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        pendingDoctors,
        totalUsers
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

module.exports = router;