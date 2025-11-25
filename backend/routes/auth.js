const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @route   POST /api/auth/register
// @desc    Register new user (patient or doctor - requires approval)
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { username, password, name, email, role, age, contact, specialty, qualification, experience } = req.body;
    
    // Prevent admin registration
    if (role === 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Cannot register as admin' 
      });
    }
    
    // Check if user exists
    const userExists = await User.findOne({ username });
    if (userExists) {
      return res.status(400).json({ 
        success: false,
        message: 'Username already exists' 
      });
    }
    
    // Create user data
    const userData = {
      username,
      password,
      name,
      email,
      role: role || 'patient'
    };
    
    // Add role-specific fields
    if (userData.role === 'patient') {
      userData.age = age;
      userData.contact = contact;
    } else if (userData.role === 'doctor') {
      userData.contact = contact;
      userData.specialty = specialty;
      userData.qualification = qualification;
      userData.experience = experience;
      userData.isApproved = false; // Doctors need approval
    }
    
    // Create user
    const user = await User.create(userData);
    
    const message = userData.role === 'doctor' 
      ? 'Registration successful! Please wait for admin approval.'
      : 'Registration successful!';
    
    res.status(201).json({
      success: true,
      message,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        role: user.role,
        isApproved: user.isApproved
      },
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Check for user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid credentials' 
      });
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid credentials' 
      });
    }
    
    // Check if doctor is approved
    if (user.role === 'doctor' && !user.isApproved) {
      return res.status(403).json({ 
        success: false,
        message: 'Your account is pending approval by admin' 
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        role: user.role,
        isApproved: user.isApproved
      },
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      username: req.user.username,
      name: req.user.name,
      role: req.user.role,
      isApproved: req.user.isApproved
    }
  });
});

module.exports = router;