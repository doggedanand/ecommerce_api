// Import mongoose 
const mongoose = require("mongoose");
// Define schema for individual cart items
const cartItemSchema = new mongoose.Schema(
  {
    // Product reference field
    productId: {
      type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true,
    },
    // Quantity of product in the cart
    quantity: {
      type: Number, required: true, min: 1, default: 1,
    },
    attributes: {
      type: mongoose.Schema.Types.Mixed, default: {},
    },
  },
  // Disable automatic _id for subdocuments
  { _id: false }
);
// Define main cart schema
const cartSchema = new mongoose.Schema(
  {
    // Reference to the user who owns the cart
    userId: {
      type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true,
    },
    // Array of cart items
    items: [cartItemSchema],
  },
  { timestamps: true }
);
// Export Cart model
module.exports = mongoose.model("Cart", cartSchema);
