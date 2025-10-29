// Import Express framework
const express = require("express");
// Create a new Express router instance
const router = express.Router();
// Import controller functions for authentication
const { register, login } = require("./auth_controller");
// Define route for user registration
router.post("/register", register);
// Define route for user login
router.post("/login", login);
// Export the router 
module.exports = router;
