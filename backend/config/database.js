const mysql = require('mysql2');

// Create MySQL connection pool with valid options
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // Default XAMPP password (empty)
  database: 'sailket_users',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000
});

// Test database connection
db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.log('💡 Please make sure:');
    console.log('   1. XAMPP MySQL is running');
    console.log('   2. Database "sailket_users" exists');
    console.log('   3. MySQL credentials are correct');
  } else {
    console.log('✅ MySQL Database connected successfully!');
    connection.release();
  }
});

// Promisify for async/await
module.exports = db.promise();