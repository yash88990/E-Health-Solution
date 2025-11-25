const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const createAdminAndDepartments = async () => {
  try {
    // Check if admin exists
    let admin = await User.findOne({ role: 'admin' });
    
    if (!admin) {
      // Create admin
      admin = await User.create({
        username: 'admin',
        email: 'admin@ehealth.com',
        password: 'Admin@123',
        role: 'admin',
        firstName: 'System',
        lastName: 'Administrator',
        isApproved: true
      });
      console.log('✅ Admin created successfully!');
    } else {
      console.log('⚠️  Admin already exists');
    }
    
    // Create default departments if they don't exist
    const defaultDepartments = [
      { name: 'Cardiology', description: 'Heart and cardiovascular system' },
      { name: 'Neurology', description: 'Brain and nervous system' },
      { name: 'Orthopedics', description: 'Bones, joints, and muscles' },
      { name: 'Pediatrics', description: 'Child healthcare' },
      { name: 'Dermatology', description: 'Skin conditions' },
      { name: 'Oncology', description: 'Cancer treatment' },
      { name: 'Radiology', description: 'Medical imaging' },
      { name: 'ENT', description: 'Ear, Nose, and Throat' },
      { name: 'General Medicine', description: 'General health conditions' }
    ];
    
    let departmentsCreated = 0;
    for (const dept of defaultDepartments) {
      const exists = await Department.findOne({ name: dept.name });
      if (!exists) {
        await Department.create({
          ...dept,
          createdBy: admin._id
        });
        departmentsCreated++;
      }
    }
    
    if (departmentsCreated > 0) {
      console.log(`✅ ${departmentsCreated} default departments created!`);
    } else {
      console.log('⚠️  All departments already exist');
    }
    
    console.log('\n🔑 Admin Login Credentials:');
    console.log('Username: admin');
    console.log('Email: admin@ehealth.com');
    console.log('Password: Admin@123');
    console.log('\n⚠️  CHANGE PASSWORD AFTER FIRST LOGIN!\n');
    
    process.exit();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createAdminAndDepartments();