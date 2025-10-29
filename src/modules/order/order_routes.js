// Import express
const express = require("express");
// Create router instance
const router = express.Router();
// Import auth middlewares
const { protect, userOnly } = require("../../middlewares/auth_middleware");
// Import controller functions
const {
  checkout,
  payForOrder,
  getUserOrders,
  getOrderById,
  cancelUnpaidOrder
} = require("./order_controller");
// Define user-only order routes
// Create a new order from cart
router.post("/checkout", protect, userOnly, checkout);
// Pay for a specific order
router.post("/:id/pay", protect, userOnly, payForOrder);
// Get all orders of the logged-in user
router.get("/", protect, userOnly, getUserOrders);
// Get details of a specific order
router.get("/:id", protect, userOnly, getOrderById);
// Cancel an unpaid order
router.patch("/:id/cancel", protect, cancelUnpaidOrder);
// Export router
module.exports = router;
