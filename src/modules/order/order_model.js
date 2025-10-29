// Import mongoose 
const mongoose = require("mongoose");
// Define schema 
const orderItemSchema = new mongoose.Schema(
  {
    // Reference to the product
    productId: {
      type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true,
    },
    // Quantity of the product 
    quantity: { type: Number, required: true },
    // Price at the time of purchase
    priceAtPurchase: { type: Number, required: true },
    attributes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  // Disable _id for subdocuments
  { _id: false }
);
// Define main order schema
const orderSchema = new mongoose.Schema(
  {
    // Reference to the user who placed the order
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Array of ordered items
    items: [orderItemSchema],
    // Total price of the order
    totalAmount: { type: Number, required: true },
    // Order status with default value
    status: {
      type: String,
      enum: ["PENDING_PAYMENT", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"],
      default: "PENDING_PAYMENT",
    },
  },
  { timestamps: true }
);
// Export the Order model
module.exports = mongoose.model("Order", orderSchema);
