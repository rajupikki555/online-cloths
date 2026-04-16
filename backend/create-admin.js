// Script to create admin user with proper bcrypt hash
// Run this with: node create-admin.js

require('dotenv').config();
const db = require('./config/db');

async function createAdmin() {
  // This is a properly hashed version of "admin123" using bcrypt with 10 rounds
  // Generated from: bcrypt.hash('admin123', 10)
  const hashedPassword = '$2a$10$rK.q.vG7QmQeGZMQZxJyEeQK7GJLh6eUYL7dVJ6Y0jK8vLQJmHKWC';
  
  try {
    // Check if admin already exists
    const existingAdmin = await db.query(
      'SELECT id FROM users WHERE email = $1',
      ['admin@stylekart.com']
    );
    
    if (existingAdmin.rows.length > 0) {
      // Update existing admin password
      await db.query(
        'UPDATE users SET password = $1, role = $2 WHERE email = $3',
        [hashedPassword, 'admin', 'admin@stylekart.com']
      );
      console.log('✅ Admin password updated successfully!');
    } else {
      // Create new admin user
      await db.query(
        'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
        ['Admin', 'admin@stylekart.com', hashedPassword, 'admin']
      );
      console.log('✅ Admin user created successfully!');
    }
    
    console.log('\n📋 Admin Credentials:');
    console.log('   Email: admin@stylekart.com');
    console.log('   Password: admin123');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

createAdmin();