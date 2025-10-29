// Import Joi for input validation
const Joi = require("joi");
// Define validation schema for adding or updating a cart item
exports.addOrUpdateValidation = Joi.object({
  // Product ID: must be a string and required
  productId: Joi.string().required(),
  // Quantity: must be an integer, at least 1
  quantity: Joi.number().integer().min(1).required(),
  // Attributes: optional flexible object for extra info
  attributes: Joi.object().optional(),
});
