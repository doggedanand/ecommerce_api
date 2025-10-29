// Import Joi for r
const Joi = require("joi");
// Validation schema for user registration
exports.registerValidation = Joi.object({
  // Validate name: must be 3–30 characters long
  name: Joi.string().min(3).max(30).required(),
  // Validate email: must be a valid email format
  email: Joi.string().email().required(),
  // Validate password: minimum 6 characters
  password: Joi.string().min(6).required(),
  // Optional role field: must be either USER or ADMIN
  role: Joi.string().valid("USER", "ADMIN").optional(),
});
// Validation schema for user login
exports.loginValidation = Joi.object({
  // Validate email: required and must be valid
  email: Joi.string().email().required(),
  // Validate password: required field
  password: Joi.string().required(),
});
