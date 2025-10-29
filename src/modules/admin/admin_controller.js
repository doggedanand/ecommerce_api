// Import the Order model
const Order = require("../order/order_model");
// Handle GET /admin/orders list all orders with filters and pagination
exports.getAllOrders = async (req, res, next) => {
  try {
    // Extract query parameters
    const { page = 1, limit = 10, status } = req.query;
    // Initialize query object
    const query = {};
    // Apply status filter if provided
    if (status) query.status = status;
    // Fetch orders with user and product details, applying pagination and sorting
    const orders = await Order.find(query)
      .populate("userId", "name email")
      .populate("items.productId", "name price")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    // Count total matching documents for pagination info
    const total = await Order.countDocuments(query);
    // Send success response 
    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      orders,
    });
  } catch (err) {
    // Pass errors to the error handling middleware
    next(err);
  }
};
// Handle PATCH /admin/orders/:id/status update order status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    // Extract order ID from route parameters
    const { id } = req.params;
    // Extract new status from request body
    const { status } = req.body;
    // Define all valid order statuses
    const validStatuses = [
      "PENDING_PAYMENT",
      "PAID",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];
    // Check if provided status is valid
    if (!validStatuses.includes(status)) {
      // Return error if status is invalid
      return res.status(400).json({ message: "Invalid order status" });
    }
    // Find the order by ID
    const order = await Order.findById(id);
    // Return 404 if order not found
    if (!order) return res.status(404).json({ message: "Order not found" });
    // Update the order status
    order.status = status;
    // Save updated order 
    await order.save();
    // Send success response 
    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      order,
    });
  } catch (err) {
    // Pass errors to the error handling middleware
    next(err);
  }
};
