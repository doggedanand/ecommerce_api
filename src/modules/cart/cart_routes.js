// Import express
const express = require("express");
// Create router instance
const router = express.Router();
// Import auth middlewares
const { protect, userOnly } = require("../../middlewares/auth_middleware");
// Import controller functions
const { getCart, addItemToCart, removeItemFromCart } = require("./cart_controller");
// Define user-only routes
// Get the current user's cart
router.get("/", protect, userOnly, getCart);
// Add or update an item in the cart
router.post("/items", protect, userOnly, addItemToCart);
// Remove an item from the cart
router.delete("/items/:productId", protect, userOnly, removeItemFromCart);
// Export router
module.exports = router;
