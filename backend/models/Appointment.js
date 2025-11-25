const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Patient info
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientFirstName: String,
  patientLastName: String,
  patientEmail: String,
  patientPhone: String,
  patientNIC: String,
  patientAddress: String,
  hasVisited: {
    type: Boolean,
    default: false
  },
  
  // Doctor info
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  department: {
    type: String,
    required: true
  },
  
  // Appointment details - FIXED FIELD NAMES
  appointmentDate: {
    type: String,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  
  // Status management
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  message: {
    type: String,
    default: ''
  },
  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  respondedAt: Date,
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Appointment', appointmentSchema);