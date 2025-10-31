// Import jsonwebtoken library 
const jwt = require("jsonwebtoken");
// Import User model 
const User = require("../modules/auth/auth_model");
// Middleware to verify JWT token for protected routes 
exports.protect = async (req, res, next) => {
  try {
    // Extract authorization header from the request 
    const authHeader = req.headers.authorization;
    // Check if the authorization header exists 
    if (!authHeader || !authHeader.startsWith("Bearer "))
      return res.status(401).json({ message: "No token provided" });
    // Extract the token
    const token = authHeader.split(" ")[1];
    // Verify and decode the JWT 
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_123");
    // Find the user in the database based 
    req.user = await User.findById(decoded.id).select("-password");
    // If user not found, return an unauthorized response 
    if (!req.user) return res.status(401).json({ message: "Invalid token" });
    // If everything is valid, proceed to the next middleware
    next();
  } catch (err) {
    // Send unauthorized response if verification fails 
    res.status(401).json({ message: "Not authorized" });
  }
};
// Middleware to restrict access to only admin users 
exports.adminOnly = (req, res, next) => {
  // Check if the logged-in user’s role is not 'ADMIN' 
  if (req.user.role !== "ADMIN")
    return res.status(403).json({ message: "Access denied. Admins only." });
  // Allow request to proceed if user is an admin 
  next();
};
// Middleware to restrict access to only regular users 
exports.userOnly = (req, res, next) => {
  // Check if the logged-in user’s role is not 'USER' 
  if (req.user.role !== "USER") {
    return res.status(403).json({ message: "Access denied: Users only" });
  }
  // Allow request to proceed if user is a normal user 
  next();
};
