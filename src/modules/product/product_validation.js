// Import Joi for input validation
const Joi = require("joi");
// Define validation schema for creating a product
exports.createProductValidation = Joi.object({
  // Product name
  name: Joi.string().min(2).max(100).required(),
  // Product description
  description: Joi.string().min(5).required(),
  // Product price
  price: Joi.number().positive().required(),
  // Product stock
  stock: Joi.number().integer().min(0).optional(),
  // Attributes
  attributes: Joi.object().optional()
});
// Define validation schema for updating a product
exports.updateProductValidation = Joi.object({
  // Product name
  name: Joi.string().min(2).max(100).optional(),
  // Product description
  description: Joi.string().min(5).optional(),
  // Product price
  price: Joi.number().positive().optional(),
  // Product stock
  stock: Joi.number().integer().min(0).optional(),
  // Attributes
  attributes: Joi.object().optional()
});
