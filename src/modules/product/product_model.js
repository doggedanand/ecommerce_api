// Import Mongoose 
const mongoose = require("mongoose");
// Define the Product schema structure
const productSchema = new mongoose.Schema(
  {
    // Product name 
    name: { type: String, required: true, trim: true },
    // Product description field
    description: { type: String, required: true },
    // Product price field
    price: { type: Number, required: true },
    // Available stock quantity
    stock: { type: Number, default: 0 },
    // Reserved stock during order process
    reservedStock: { type: Number, default: 0 },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    // Optional field to track the creator of the product
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
// Export the Product model 
module.exports = mongoose.model("Product", productSchema);
