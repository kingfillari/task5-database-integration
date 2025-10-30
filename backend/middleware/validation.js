// Input validation middleware
const validateUser = (req, res, next) => {
  const { name, email, age } = req.body;
  
  // Check required fields
  if (!name || !email || !age) {
    return res.status(400).json({
      success: false,
      message: 'All fields (name, email, age) are required'
    });
  }

  // Validate name
  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({
      success: false,
      message: 'Name must be between 2 and 100 characters'
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  // Validate age
  const ageNum = parseInt(age);
  if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
    return res.status(400).json({
      success: false,
      message: 'Age must be a number between 1 and 120'
    });
  }

  next();
};

// Validate user ID
const validateUserId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID'
    });
  }
  req.userId = id;
  next();
};

module.exports = {
  validateUser,
  validateUserId
};