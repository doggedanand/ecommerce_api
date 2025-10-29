// Import jsonwebtoken 
const jwt = require("jsonwebtoken");
// Import User model for database operations
const User = require("./auth_model");
// Import Joi validation schemas 
const { registerValidation, loginValidation } = require("./auth_validation");
// Generate JWT token for authenticated user
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || "secret_123",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};
// Handle user registration
exports.register = async (req, res, next) => {
  try {
    // Validate request body using Joi schema
    const { error } = registerValidation.validate(req.body);
    // Return validation error if any
    if (error) return res.status(400).json({ message: error.details[0].message });
    // Extract user details from request body
    const { name, email, password, role } = req.body;
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    // Return error if user with same email exists
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    // Create new user in database
    const user = await User.create({ name, email, password, role });
    // Send success response with user info and token
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user),
    });
  } catch (error) {
    // Pass any error to error handling middleware
    next(error);
  }
};
// Handle user login
exports.login = async (req, res, next) => {
  try {
    // Validate request body using Joi schema
    const { error } = loginValidation.validate(req.body);
    // Return validation error if any
    if (error) return res.status(400).json({ message: error.details[0].message });
    // Extract email and password from request
    const { email, password } = req.body;
    // Find user by email in database
    const user = await User.findOne({ email });
    // Return error if user not found
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    // Compare entered password
    const isMatch = await user.matchPassword(password);
    // Return error if password does not match
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    // Send success response 
    res.status(200).json({
      success: true,
      message: "Login successful",
      token: generateToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
};
