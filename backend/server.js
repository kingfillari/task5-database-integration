const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mysql = require('mysql2');

const app = express();

// Fixed MySQL configuration (removes warnings)
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sailket_users',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
  // Removed invalid options that cause warnings
});

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files (for frontend)
app.use(express.static('../frontend'));

// Import routes
const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const [result] = await db.promise().execute('SELECT 1 + 1 AS solution');
    res.json({
      success: true,
      message: '🚀 API is running perfectly!',
      database: '✅ Connected',
      serverTime: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: '❌ Database connection failed',
      error: error.message
    });
  }
});

// Test database connection endpoint
app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await db.promise().execute('SELECT 1 + 1 AS solution');
    const [userCount] = await db.promise().execute('SELECT COUNT(*) as count FROM users');
    
    res.json({ 
      success: true, 
      message: '✅ Database connected successfully!',
      database: 'MySQL with XAMPP',
      testResult: rows[0].solution,
      userCount: userCount[0].count,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: '❌ Database connection failed',
      error: error.message
    });
  }
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Sailket Systems - User Management API',
    version: '2.0.0',
    description: 'Task 5 - Database Integration',
    timestamp: new Date().toISOString(),
    endpoints: {
      'GET /api': 'API Information',
      'GET /api/health': 'Health Check',
      'GET /api/test-db': 'Test database connection',
      'GET /api/users': 'Get all users',
      'GET /api/users/:id': 'Get user by ID',
      'POST /api/users': 'Create new user',
      'PUT /api/users/:id': 'Update user',
      'DELETE /api/users/:id': 'Delete user'
    },
    database: 'MySQL with XAMPP'
  });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: '../frontend' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestedUrl: req.originalUrl
  });
});

// Global error handling middleware
app.use((error, req, res, next) => {
  console.error('🚨 Server Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong!'
  });
});

// Smart port selection function
function findAvailablePort(startPort = 3000, maxAttempts = 5) {
  return new Promise((resolve) => {
    const net = require('net');
    let attempts = 0;
    
    function tryPort(port) {
      const server = net.createServer();
      
      server.listen(port, () => {
        server.close(() => resolve(port));
      });
      
      server.on('error', () => {
        attempts++;
        if (attempts >= maxAttempts) {
          console.log(`❌ Could not find available port after ${maxAttempts} attempts`);
          process.exit(1);
        }
        console.log(`🔄 Port ${port} busy, trying ${port + 1}...`);
        tryPort(port + 1);
      });
    }
    
    tryPort(startPort);
  });
}

// Start server with smart port selection
async function startServer() {
  try {
    const PORT = await findAvailablePort(3000);
    
    app.listen(PORT, () => {
      console.log(`\n✨ Sailket Systems - Task 5: Database Integration`);
      console.log(`=========================================`);
      console.log(`🚀 Server started successfully!`);
      console.log(`📍 Local: http://localhost:${PORT}`);
      console.log(`📍 API: http://localhost:${PORT}/api`);
      console.log(`🗄️  Database: MySQL with XAMPP`);
      console.log(`📊 Test DB: http://localhost:${PORT}/api/test-db`);
      console.log(`👥 Users API: http://localhost:${PORT}/api/users`);
      console.log(`💻 Frontend: http://localhost:${PORT}`);
      console.log(`=========================================\n`);
      
      // Update frontend configuration automatically
      updateFrontendConfig(PORT);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
  }
}

// Function to update frontend port automatically
function updateFrontendConfig(port) {
  const fs = require('fs');
  const path = require('path');
  
  const frontendScriptPath = path.join(__dirname, '../frontend/script.js');
  
  try {
    if (fs.existsSync(frontendScriptPath)) {
      let content = fs.readFileSync(frontendScriptPath, 'utf8');
      content = content.replace(
        /const API_BASE = 'http:\/\/localhost:\d+\/api';/,
        `const API_BASE = 'http://localhost:${port}/api';`
      );
      fs.writeFileSync(frontendScriptPath, content, 'utf8');
      console.log(`✅ Updated frontend to use port ${port}`);
    }
  } catch (error) {
    console.log('⚠️ Could not auto-update frontend. Please manually update script.js');
  }
}

// Test database connection first
db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.log('💡 Please make sure:');
    console.log('   1. XAMPP MySQL is running');
    console.log('   2. Database "sailket_users" exists');
    console.log('   3. MySQL credentials are correct');
    process.exit(1);
  } else {
    console.log('✅ MySQL Database connected successfully!');
    connection.release();
    
    // Start the server after database is connected
    startServer();
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Server shutting down gracefully...');
  process.exit(0);
});