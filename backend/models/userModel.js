const db = require('../config/database');

class User {
  // Get all users
  static async getAll() {
    try {
      const [rows] = await db.execute(
        'SELECT id, name, email, age, created_at, updated_at FROM users ORDER BY created_at DESC'
      );
      return rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Get user by ID
  static async getById(id) {
    try {
      const [rows] = await db.execute(
        'SELECT id, name, email, age, created_at, updated_at FROM users WHERE id = ?',
        [id]
      );
      return rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Create new user
  static async create(userData) {
    const { name, email, age } = userData;
    try {
      const [result] = await db.execute(
        'INSERT INTO users (name, email, age) VALUES (?, ?, ?)',
        [name, email, age]
      );
      return result;
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Email already exists');
      }
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Update user
  static async update(id, userData) {
    const { name, email, age } = userData;
    try {
      const [result] = await db.execute(
        'UPDATE users SET name = ?, email = ?, age = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [name, email, age, id]
      );
      return result;
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Email already exists');
      }
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Delete user
  static async delete(id) {
    try {
      const [result] = await db.execute(
        'DELETE FROM users WHERE id = ?',
        [id]
      );
      return result;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Check if email exists (for validation)
  static async emailExists(email, excludeId = null) {
    try {
      let query = 'SELECT id FROM users WHERE email = ?';
      const params = [email];
      
      if (excludeId) {
        query += ' AND id != ?';
        params.push(excludeId);
      }
      
      const [rows] = await db.execute(query, params);
      return rows.length > 0;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }
}

module.exports = User;