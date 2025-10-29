// Import Express framework
const express = require("express");
// Create a new Express router instance
const router = express.Router();
// Import controller functions 
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
} = require("./product_controller");
// Import authentication middlewares 
const { protect, adminOnly } = require("../../middlewares/auth_middleware");
// Route to create a new product (Admin only)
router.post("/", protect, adminOnly, createProduct);
// Route to update a product by ID (Admin only)
router.put("/:id", protect, adminOnly, updateProduct);
// Route to delete a product by ID (Admin only)
router.delete("/:id", protect, adminOnly, deleteProduct);
// Route to get all products (Public access)
router.get("/", getAllProducts);
// Export the router 
module.exports = router;
