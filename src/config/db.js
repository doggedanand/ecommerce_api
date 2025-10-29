// Import mongoose for database connection
const mongoose = require("mongoose");
// Get MongoDB URI from environment or use default local URL
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce";
// Function to connect to MongoDB
const connectDB = async () => {
  try {
    // Try to connect using mongoose
    await mongoose.connect(MONGO_URI);
    // Log successful connection
    console.log(`MongoDB Connected: ${MONGO_URI}`);
  } catch (error) {
    // Log connection error message
    console.error("MongoDB connection failed:", error.message);
    // Exit process if connection fails
    process.exit(1);
  }
};
// Export the connectDB function
module.exports = connectDB;
