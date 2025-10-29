// Import mongoose 
const mongoose = require("mongoose");
// Import Order model
const Order = require("./order_model");
// Import Cart model
const Cart = require("../cart/cart_model");
// Import Product model
const Product = require("../product/product_model");
//Create an order from user's cart
exports.checkout = async (req, res, next) => {
  // Start a MongoDB session
  const session = await mongoose.startSession();
  // Begin transaction
  session.startTransaction();
  try {
    // Find user's cart and populate product data
    const cart = await Cart.findOne({ userId: req.user.id }).populate("items.productId");
    // If no cart or empty cart
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }
    // Reserve stock for all cart items
    for (const item of cart.items) {
      // Find product within the session
      const product = await Product.findById(item.productId).session(session);
      // If product not found
      if (!product) throw new Error("Product not found");
      // Calculate available stock
      const available = product.stock - product.reservedStock;
      // If not enough stock
      if (available < item.quantity) {
        throw new Error(`Insufficient stock for product "${product.name}"`);
      }
      // Temporarily reserve stock
      product.reservedStock += item.quantity;
      await product.save({ session });
    }
    // Create order items with prices and quantities
    const orderItems = cart.items.map((item) => ({
      productId: item.productId._id,
      quantity: item.quantity,
      priceAtPurchase: item.productId.price,
    }));
    // Calculate total order amount
    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.priceAtPurchase * item.quantity,
      0
    );
    // Create new order document
    const order = await Order.create(
      [
        {
          userId: req.user.id,
          items: orderItems,
          totalAmount,
          status: "PENDING_PAYMENT",
        },
      ],
      { session }
    );
    // Clear cart after checkout
    await Cart.findOneAndUpdate({ userId: req.user.id }, { items: [] }, { session });
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    // Send success response
    res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order: order[0],
    });
  } catch (err) {
    // Rollback on error
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};
// Mock payment endpoint
exports.payForOrder = async (req, res, next) => {
  try {
    // Extract order ID from params
    const { id } = req.params;
    // Find order for current user
    const order = await Order.findOne({ _id: id, userId: req.user.id });
    // If order not found
    if (!order) return res.status(404).json({ message: "Order not found" });
    // Validate status
    if (order.status !== "PENDING_PAYMENT")
      return res.status(400).json({ message: "Payment already completed or invalid" });
    // Start transaction
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      // Update order status to PAID
      order.status = "PAID";
      await order.save({ session });
      // Adjust stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(
          item.productId,
          {
            $inc: { stock: -item.quantity, reservedStock: -item.quantity },
          },
          { session }
        );
      }
      // Commit transaction
      await session.commitTransaction();
      session.endSession();
      // Send success response
      res.status(200).json({
        success: true,
        message: "Payment successful. Order status updated to PAID.",
        order,
      });
    } catch (err) {
      // Rollback on payment error
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  } catch (err) {
    next(err);
  }
};
// Get user's orders
exports.getUserOrders = async (req, res, next) => {
  try {
    // Get pagination query params
    const { page = 1, limit = 10 } = req.query;
    // Fetch user orders with pagination
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    // Count total user orders
    const total = await Order.countDocuments({ userId: req.user.id });
    // Send paginated response
    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      orders,
    });
  } catch (err) {
    next(err);
  }
};
// Get single order by ID
exports.getOrderById = async (req, res, next) => {
  try {
    // Get order ID from params
    const { id } = req.params;
    // Find specific order 
    const order = await Order.findOne({
      _id: id,
      userId: req.user.id,
    }).populate("items.productId");
    // If order not found
    if (!order)
      return res.status(404).json({ success: false, message: "Order not found" });
    // Return order details
    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
// Cancel unpaid order
exports.cancelUnpaidOrder = async (req, res, next) => {
  try {
    // Get order ID from params
    const { id } = req.params;
    // Find user's order
    const order = await Order.findOne({ _id: id, userId: req.user.id });
    // If order not found
    if (!order) return res.status(404).json({ message: "Order not found" });
    // Allow cancel only for pending orders
    if (order.status !== "PENDING_PAYMENT")
      return res.status(400).json({ message: "Only pending orders can be cancelled" });
    // Release reserved stock for cancelled items
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { reservedStock: -item.quantity },
      });
    }
    // Update order status to CANCELLED
    order.status = "CANCELLED";
    await order.save();
    // Send success response
    res.status(200).json({
      success: true,
      message: "Order cancelled and stock released.",
      order,
    });
  } catch (err) {
    next(err);
  }
};
