const express = require('express');
const User = require('../models/userModel');
const { validateUser, validateUserId } = require('../middleware/validation');

const router = express.Router();

// GET all users
router.get('/', async (req, res) => {
  try {
    const users = await User.getAll();
    
    res.json({
      success: true,
      message: 'Users retrieved successfully',
      count: users.length,
      data: users,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

// GET user by ID
router.get('/:id', validateUserId, async (req, res) => {
  try {
    const user = await User.getById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
});

// POST create new user
router.post('/', validateUser, async (req, res) => {
  try {
    // Check if email already exists
    const emailExists = await User.emailExists(req.body.email);
    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: 'Email address already exists'
      });
    }

    const result = await User.create(req.body);
    
    // Get the created user
    const newUser = await User.getById(result.insertId);
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: newUser
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: error.message
    });
  }
});

// PUT update user
router.put('/:id', validateUserId, validateUser, async (req, res) => {
  try {
    // Check if email exists for other users
    const emailExists = await User.emailExists(req.body.email, req.userId);
    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: 'Email address already exists'
      });
    }

    const result = await User.update(req.userId, req.body);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get the updated user
    const updatedUser = await User.getById(req.userId);
    
    res.json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
});

// DELETE user
router.delete('/:id', validateUserId, async (req, res) => {
  try {
    const result = await User.delete(req.userId);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully',
      deletedId: req.userId
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
});

module.exports = router;