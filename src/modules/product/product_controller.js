// Import the Product model
const Product = require("./product_model");
// Import validation schemas
const { createProductValidation, updateProductValidation } = require("./product_validation");
// Create Product (Admin only)
exports.createProduct = async (req, res, next) => {
  try {
    // Validate input data
    const { error } = createProductValidation.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    // Create new product 
    const product = await Product.create({ ...req.body, createdBy: req.user._id });
    // Send success response
    res.status(201).json({ success: true, message: "Product created successfully", product });
  } catch (err) {
    // Pass errors to middleware
    next(err);
  }
};
// Update Product (Admin only)
exports.updateProduct = async (req, res, next) => {
  try {
    // Validate update data
    const { error } = updateProductValidation.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    // Update product by ID
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    // If product not found, send error
    if (!updatedProduct) return res.status(404).json({ message: "Product not found" });
    // Send success response
    res.status(200).json({ success: true, message: "Product updated successfully", product: updatedProduct });
  } catch (err) {
    // Handle error
    next(err);
  }
};
// Delete Product (Admin only)
exports.deleteProduct = async (req, res, next) => {
  try {
    // Delete product by ID
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    // If not found, send error
    if (!deletedProduct) return res.status(404).json({ message: "Product not found" });
    // Send success message
    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    // Handle error
    next(err);
  }
};
// Get All Products (Public)
exports.getAllProducts = async (req, res, next) => {
  try {
    // Get pagination and sorting info from query
    const { page = 1, limit = 10, sortBy = "createdAt", order = "desc", name } = req.query;
    // Build search query
    const query = {};
    if (name) query.name = { $regex: name, $options: "i" };
    // Find matching products with pagination and sorting
    const products = await Product.find(query)
      .sort({ [sortBy]: order === "desc" ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    // Count total products
    const total = await Product.countDocuments(query);
    // Send response
    res.status(200).json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), products });
  } catch (err) {
    // Handle error
    next(err);
  }
};
