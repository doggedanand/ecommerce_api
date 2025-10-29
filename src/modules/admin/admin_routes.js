// Import Express framework
const express = require("express");
// Create a new router instance
const router = express.Router();
// Import authentication middlewares for protection and admin access
const { protect, adminOnly } = require("../../middlewares/auth_middleware");
// Import controller functions for admin operations
const {
  getAllOrders,
  updateOrderStatus,
} = require("./admin_controller");
// Define route to get all orders (Admin only)
router.get("/orders", protect, adminOnly, getAllOrders);
// Define route to update order status (Admin only)
router.patch("/orders/:id/status", protect, adminOnly, updateOrderStatus);
// Export the router 
module.exports = router;
