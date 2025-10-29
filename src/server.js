// Import dotenv to load environment variables from .env file
const dotenv = require("dotenv");
// Import the database connection function
const connectDB = require("./config/db");
// Import the Express application instance
const app = require("./app");
// Load environment variables into process.env
dotenv.config();
// Connect to Database
connectDB();
// Define the server port
const PORT = process.env.PORT || 5000;
// Start the server 
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
