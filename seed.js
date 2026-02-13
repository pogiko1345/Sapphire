const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sapphire_aviation';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema (same as in models/User.js)
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['student', 'staff', 'security', 'admin'],
    default: 'student'
  },
  studentId: String,
  staffId: String,
  badgeNumber: String,
  course: String,
  yearLevel: String,
  emergencyContact: String,
  nfcCardId: { type: String, unique: true },
  cardExpiry: { 
    type: Date, 
    default: () => {
      const date = new Date();
      date.setFullYear(date.getFullYear() + 1);
      return date;
    }
  },
  isActive: { type: Boolean, default: true },
  lastLogin: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Access Log Schema (same as in models/AccessLog.js)
const accessLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userEmail: String,
  userName: String,
  location: String,
  accessType: { type: String, enum: ['entry', 'exit', 'system'] },
  status: { type: String, enum: ['granted', 'denied', 'pending'] },
  nfcCardId: String,
  timestamp: { type: Date, default: Date.now },
  notes: String
});

const AccessLog = mongoose.model('AccessLog', accessLogSchema);

// Seed data
const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await AccessLog.deleteMany({});
    
    console.log('Cleared existing data...');
    
    // Create demo users with different roles
    const demoUsers = [
      {
        firstName: 'Demo',
        lastName: 'Student',
        email: 'student@demo.com',
        password: await bcrypt.hash('password123', 10),
        phone: '12345678901',
        role: 'student',
        studentId: '20240001',
        course: 'Bachelor of Science in Aviation',
        yearLevel: '1st Year',
        emergencyContact: 'Parent - 09876543210',
        nfcCardId: 'SAFEPASS-STUDENT-001',
      },
      {
        firstName: 'Demo',
        lastName: 'Staff',
        email: 'staff@demo.com',
        password: await bcrypt.hash('password123', 10),
        phone: '12345678902',
        role: 'staff',
        staffId: 'STAFF001',
        course: 'Aviation Management',
        emergencyContact: 'Spouse - 09876543211',
        nfcCardId: 'SAFEPASS-STAFF-001',
      },
      {
        firstName: 'Demo',
        lastName: 'Security',
        email: 'security@demo.com',
        password: await bcrypt.hash('password123', 10),
        phone: '12345678903',
        role: 'security',
        badgeNumber: 'SEC-001',
        emergencyContact: 'Emergency - 09876543212',
        nfcCardId: 'SAFEPASS-SECURITY-001',
      },
      {
        firstName: 'Demo',
        lastName: 'Admin',
        email: 'admin@demo.com',
        password: await bcrypt.hash('password123', 10),
        phone: '12345678904',
        role: 'admin',
        staffId: 'ADMIN001',
        emergencyContact: 'IT Department - 09876543213',
        nfcCardId: 'SAFEPASS-ADMIN-001',
      },
    ];
    
    // Insert users
    const createdUsers = await User.insertMany(demoUsers);
    console.log(`Created ${createdUsers.length} demo users`);
    
    // Create sample access logs
    const sampleLogs = [];
    const locations = ['Main Gate', 'Library', 'Admin Building', 'Cafeteria', 'Flight Sim Lab'];
    
    createdUsers.forEach(user => {
      for (let i = 0; i < 5; i++) {
        sampleLogs.push({
          userId: user._id,
          userEmail: user.email,
          userName: `${user.firstName} ${user.lastName}`,
          location: locations[Math.floor(Math.random() * locations.length)],
          accessType: Math.random() > 0.5 ? 'entry' : 'exit',
          status: Math.random() > 0.2 ? 'granted' : 'denied',
          nfcCardId: user.nfcCardId,
          timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random time in last 7 days
          notes: `Sample access log ${i + 1} for ${user.role}`
        });
      }
    });
    
    await AccessLog.insertMany(sampleLogs);
    console.log(`Created ${sampleLogs.length} sample access logs`);
    
    console.log('✅ Database seeded successfully!');
    console.log('Demo credentials:');
    console.log('-----------------');
    demoUsers.forEach(user => {
      console.log(`Email: ${user.email} | Password: password123 | Role: ${user.role}`);
    });
    
    mongoose.connection.close();
    
  } catch (error) {
    console.error('❌ Seeding error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};


seedDatabase();