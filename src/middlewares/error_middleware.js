// Export the error handling middleware function
module.exports = (err, req, res, next) => {
  // Set default status code (500 if not provided)
  const statusCode = err.statusCode || 500;
  // Set default error message
  const message = err.message || "Internal Server Error";
  // Handle validation errors
  if (err.name === "ValidationError") {
    // Send validation error response
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      details: err.errors,
    });
  }
  // Handle JWT authentication errors
  if (err.name === "JsonWebTokenError") {
    // Send token invalid or expired response
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    // Extract duplicate field name
    const field = Object.keys(err.keyValue);
    // Send duplicate field response
    return res.status(400).json({
      success: false,
      message: `Duplicate value for field: ${field}`,
    });
  }
  // Send fallback error response for all other errors
  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};
