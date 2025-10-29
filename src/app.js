// Import Express framework 
const express = require("express");
// Import CORS middleware 
const cors = require("cors");
// Initialize Express application 
const app = express();
// Import centralized error handler middleware 
const errorHandler = require("./middlewares/error_middleware");
// Middleware to parse JSON request bodies 
app.use(express.json());
// Register global error handler 
app.use(errorHandler);
// Enable and configure CORS middleware 
app.use(
  cors({
    origin: "*", 
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], 
    allowedHeaders: ["Content-Type", "Authorization"], 
  })
);
// Import authentication routes 
const authRoutes = require("./modules/auth/auth_routes");
// Import product routes 
const productRoutes = require("./modules/product/product_routes");
// Import cart routes 
const cartRoutes = require("./modules/cart/cart_routes");
// Import order routes 
const orderRoutes = require("./modules/order/order_routes");
// Import admin routes 
const adminRoutes = require("./modules/admin/admin_routes");
// Mount authentication routes at /auth 
app.use("/auth", authRoutes);
// Mount product routes at /products 
app.use("/products", productRoutes);
// Mount cart routes at /cart 
app.use("/cart", cartRoutes);
// Mount order routes at /orders 
app.use("/orders", orderRoutes);
// Mount admin routes at /admin 
app.use("/admin", adminRoutes);
// Root endpoint to verify server is running 
app.get("/", (req, res) => {
  // Respond with confirmation message 
  res.json({ message: "APP is running" });
});
// Export Express app instance 
module.exports = app;
