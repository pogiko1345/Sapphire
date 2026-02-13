  const express = require('express');
  const mongoose = require('mongoose');
  const cors = require('cors');
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  require('dotenv').config();

  const app = express();

  // ========== ENHANCED CORS CONFIGURATION ==========
  app.use(cors({
    origin: ['http://localhost:19006', 'http://localhost:19000', 'http://localhost:19001', 'http://localhost:19002', 'exp://localhost:19000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  }));

  // Handle preflight requests
  app.options('*', cors());

  // Body parser middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ========== DATABASE CONNECTION ==========
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sapphire_aviation';

  mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ MongoDB Connected (Local)'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err);
    console.log('Trying to connect to:', MONGODB_URI);
  });

  // ========== IMPORT MODELS FROM MODELS FOLDER ==========
  const User = require('./models/User');
  const AccessLog = require('./models/AccessLog');

  // ========== HELPER FUNCTIONS ==========
  // Generate JWT Token
  const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET || 'sapphire_secret_2024', {
      expiresIn: '7d'
    });
  };

  // Authentication Middleware
  const authMiddleware = async (req, res, next) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({ error: 'No token provided' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'sapphire_secret_2024');
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      req.user = user;
      req.token = token;
      next();
    } catch (error) {
      res.status(401).json({ error: 'Please authenticate' });
    }
  };

  // ========== ROUTES ==========

  // 0. TEST ROUTE
  app.get('/api/test', (req, res) => {
    res.json({ 
      message: 'API is working!',
      timestamp: new Date(),
      database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
  });

  // 1. REGISTER
// 1. REGISTER - UPDATED ENDPOINT
app.post('/api/register', async (req, res) => {
  console.log('📝 Registration attempt:', req.body);
  
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      role,
      studentId,
      staffId,
      badgeNumber,
      course,
      yearLevel,
      emergencyContact,
      department,    
      position,       
      supervisor,     
      shift          
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !phone) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['firstName', 'lastName', 'email', 'password', 'phone']
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Generate unique NFC Card ID
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substr(2, 6).toUpperCase();
    const nfcCardId = `SAFEPASS-${timestamp}-${randomString}`;

    // Create user with all fields
    const userData = {
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      password,
      phone,
      role: role || 'student',
      studentId: role === 'student' ? studentId : null,
      staffId: role === 'staff' ? staffId : null,
      badgeNumber: role === 'security' ? badgeNumber : null,
      course,
      yearLevel,
      emergencyContact,
      nfcCardId
    };

    // Add optional fields if they exist
    if (department) userData.department = department;
    if (position) userData.position = position;
    if (supervisor) userData.supervisor = supervisor;
    if (shift) userData.shift = shift;

    const user = new User(userData);
    await user.save();
    console.log('✅ User created:', user.email);

    // Generate token
    const token = generateToken(user._id);

    // Create initial access log
    const accessLog = new AccessLog({
      userId: user._id,
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`,
      location: 'Registration System',
      accessType: 'system',
      status: 'granted',
      nfcCardId: user.nfcCardId,
      notes: 'Account created and NFC card issued'
    });
    await accessLog.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: userResponse,
      token
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'Duplicate field value entered',
        field: Object.keys(error.keyPattern)[0]
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({ error: 'Validation failed', errors });
    }
    
    res.status(500).json({ 
      error: 'Registration failed', 
      message: error.message 
    });
  }
});

  // 2. LOGIN
  app.post('/api/login', async (req, res) => {
    console.log('Login attempt:', req.body.email);
    
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      // Find user
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        console.log('User not found:', email);
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({ error: 'Account is deactivated' });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        console.log('Invalid password for:', email);
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate token
      const token = generateToken(user._id);

      // Create access log
      const accessLog = new AccessLog({
        userId: user._id,
        userEmail: user.email,
        userName: `${user.firstName} ${user.lastName}`,
        location: 'Mobile App',
        accessType: 'system',
        status: 'granted',
        nfcCardId: user.nfcCardId,
        notes: 'User logged in via mobile app'
      });
      await accessLog.save();

      // Remove password from response
      const userResponse = user.toObject();
      delete userResponse.password;

      console.log('Login successful:', user.email);
      
      res.json({
        success: true,
        message: 'Login successful',
        user: userResponse,
        token
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ 
        error: 'Login failed', 
        message: error.message 
      });
    }
  });

  // 3. GET PROFILE (Protected)
  app.get('/api/profile', authMiddleware, async (req, res) => {
    try {
      const user = await User.findById(req.user._id).select('-password');
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ success: true, user });
    } catch (error) {
      console.error('❌ Profile fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch profile' });
    }
  });

  // 4. UPDATE PROFILE (Protected)
  app.put('/api/profile', authMiddleware, async (req, res) => {
    try {
      const updates = req.body;
      
      // Don't allow password update through this route
      delete updates.password;
      delete updates.email; // Email cannot be changed
      
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { ...updates, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ 
        success: true,
        message: 'Profile updated successfully', 
        user 
      });
    } catch (error) {
      console.error('❌ Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // 5. CHECK EMAIL EXISTS
  app.post('/api/check-email', async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      res.json({ exists: !!user });
    } catch (error) {
      console.error('❌ Check email error:', error);
      res.status(500).json({ error: 'Failed to check email' });
    }
  });

  // 6. CREATE ACCESS LOG (Protected)
  app.post('/api/access-log', authMiddleware, async (req, res) => {
    try {
      const { location, accessType, status, notes } = req.body;

      const accessLog = new AccessLog({
        userId: req.user._id,
        userEmail: req.user.email,
        userName: `${req.user.firstName} ${req.user.lastName}`,
        location: location || 'Unknown Location',
        accessType: accessType || 'entry',
        status: status || 'pending',
        nfcCardId: req.user.nfcCardId,
        notes: notes || ''
      });

      await accessLog.save();

      res.status(201).json({ 
        success: true,
        message: 'Access log created', 
        accessLog 
      });
    } catch (error) {
      console.error('❌ Create access log error:', error);
      res.status(500).json({ error: 'Failed to create access log' });
    }
  });

  // 7. GET USER ACCESS LOGS (Protected)
  app.get('/api/access-logs', authMiddleware, async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const skip = (page - 1) * limit;

      const accessLogs = await AccessLog.find({ userId: req.user._id })
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit);

      const total = await AccessLog.countDocuments({ userId: req.user._id });

      res.json({
        success: true,
        accessLogs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('❌ Get access logs error:', error);
      res.status(500).json({ error: 'Failed to fetch access logs' });
    }
  });

  // 8. NFC SCAN SIMULATION (Protected)
  app.post('/api/nfc-scan', authMiddleware, async (req, res) => {
    try {
      const { location, accessType } = req.body;

      // Simulate access control logic
      const status = Math.random() > 0.1 ? 'granted' : 'denied';
      
      const accessLog = new AccessLog({
        userId: req.user._id,
        userEmail: req.user.email,
        userName: `${req.user.firstName} ${req.user.lastName}`,
        location: location || 'Unknown Location',
        accessType: accessType || 'entry',
        status,
        nfcCardId: req.user.nfcCardId,
        notes: status === 'granted' ? 'Access granted successfully' : 'Access denied - Unauthorized'
      });

      await accessLog.save();

      res.json({
        success: true,
        message: status === 'granted' ? 'Access Granted' : 'Access Denied',
        status,
        accessLog,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('❌ NFC scan error:', error);
      res.status(500).json({ error: 'NFC scan failed' });
    }
  });

  // 9. LOGOUT (Protected)
  app.post('/api/logout', authMiddleware, async (req, res) => {
    try {
      res.json({ 
        success: true,
        message: 'Logged out successfully' 
      });
    } catch (error) {
      res.status(500).json({ error: 'Logout failed' });
    }
  });

  // 10. HEALTH CHECK
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'OK', 
      success: true,
      database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      timestamp: new Date(),
      endpoints: {
        register: 'POST /api/register',
        login: 'POST /api/login',
        profile: 'GET /api/profile',
        accessLogs: 'GET /api/access-logs',
        nfcScan: 'POST /api/nfc-scan'
      }
    });
  });

  // 11. GET STATS (Protected)
  app.get('/api/stats', authMiddleware, async (req, res) => {
    try {
      const totalAccess = await AccessLog.countDocuments({ userId: req.user._id });
      const grantedAccess = await AccessLog.countDocuments({ 
        userId: req.user._id, 
        status: 'granted' 
      });
      const deniedAccess = await AccessLog.countDocuments({ 
        userId: req.user._id, 
        status: 'denied' 
      });

      res.json({
        success: true,
        totalAccess,
        grantedAccess,
        deniedAccess,
        successRate: totalAccess > 0 ? ((grantedAccess / totalAccess) * 100).toFixed(1) + '%' : '0%'
      });
    } catch (error) {
      console.error('❌ Get stats error:', error);
      res.status(500).json({ error: 'Failed to get statistics' });
    }
  });

  // 12. DEMO USER CREATION (For testing)
  app.post('/api/create-demo-user', async (req, res) => {
    try {
      const demoUser = new User({
        firstName: 'Demo',
        lastName: 'User',
        email: 'demo@student.sapphire.edu',
        password: 'password123',
        phone: '12345678901',
        role: 'student',
        studentId: '20240001',
        course: 'Bachelor of Science in Aviation',
        yearLevel: '1st Year',
        emergencyContact: 'John Doe - 09876543210',
        nfcCardId: 'SAFEPASS-DEMO-001'
      });

      await demoUser.save();
      
      res.json({
        success: true,
        message: 'Demo user created',
        user: {
          email: demoUser.email,
          password: 'password123'
        }
      });
    } catch (error) {
      console.error('❌ Demo user creation error:', error);
      res.status(500).json({ error: 'Failed to create demo user' });
    }
  });

  // ========== ERROR HANDLING ==========
  // 404 Handler
  app.use((req, res) => {
    res.status(404).json({
      error: 'Route not found',
      path: req.path,
      method: req.method
    });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error('❌ Server error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: err.message
    });
  });

  // ========== START SERVER ==========
  const PORT = process.env.PORT || 5000;

  // Check if port is available
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Database: ${MONGODB_URI}`);
    console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
    console.log(`✅ Test endpoint: http://localhost:${PORT}/api/health`);
    console.log(`✅ Test endpoint: http://localhost:${PORT}/api/test`);
  });

  // Handle server errors
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Try a different port:`);
      console.log(`   Try: PORT=5001 npm run dev`);
      process.exit(1);
    } else {
      console.error('❌ Server error:', error);
    }
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.close(() => {
      console.log('✅ Server closed');
      mongoose.connection.close(false, () => {
        console.log('✅ MongoDB connection closed');
        process.exit(0);
      });
    });
  });