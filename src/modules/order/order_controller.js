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
    // Decrease stock for all cart items
    for (const item of cart.items) {
      // Find product within the session
      const product = await Product.findById(item.productId._id).session(session);
      // If product not found
      if (!product) {
        throw new Error(`Product "${item.productId.name}" not found`);
      }
      // Check if enough stock is available
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`);
      }
      // Decrease stock immediately
      product.stock -= item.quantity;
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
    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    // Send success response
    res.status(201).json({
      success: true,
      message: "Order created successfully. Please complete payment within 15 minutes.",
      order: order[0],
    });
    // Configuration
    // 15 minutes in milliseconds
    const ORDER_TIMEOUT = 15 * 60 * 1000;
    // Check every 1 minute (60 seconds)
    const CHECK_INTERVAL = 60 * 1000;
    // Store order details for the interval
    const orderId = order[0]._id;
    const orderCreatedAt = order[0].createdAt;
    // Set up interval to check order status every minute
    const paymentTimeoutInterval = setInterval(async () => {
      try {
        // Fetch the latest order status from database
        const currentOrder = await Order.findById(orderId);
        // If order doesn't exist anymore, clear interval
        if (!currentOrder) {
          clearInterval(paymentTimeoutInterval);
          return;
        }
        // If order is no longer pending (paid or already cancelled), clear interval
        if (currentOrder.status !== "PENDING_PAYMENT") {
          clearInterval(paymentTimeoutInterval);
          return;
        }
        // Calculate how much time has elapsed since order creation
        const timeElapsed = Date.now() - new Date(orderCreatedAt).getTime();
        const minutesElapsed = Math.floor(timeElapsed / 60000);
        // Check if 15 minutes have passed
        if (timeElapsed >= ORDER_TIMEOUT) {
          // Restore stock for all items in the order
          for (const item of currentOrder.items) {
            const updatedProduct = await Product.findByIdAndUpdate(
              item.productId,
              { $inc: { stock: item.quantity } },
              { new: true }
            );
          }
          // Update order status to CANCELLED
          currentOrder.status = "CANCELLED";
          await currentOrder.save();
          // Clear the interval after cancellation
          clearInterval(paymentTimeoutInterval);
        }
      } catch (error) {
        // Clear interval on error to prevent memory leaks
        clearInterval(paymentTimeoutInterval);
      }
    }, CHECK_INTERVAL);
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
      // Clear cart after successful payment
      await Cart.findOneAndUpdate(
        { userId: req.user.id },
        { items: [] },
        { session }
      )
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