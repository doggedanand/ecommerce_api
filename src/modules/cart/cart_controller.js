// Import Cart model
const Cart = require("./cart_model");
// Import Product model
const Product = require("../product/product_model");
// Get user cart
exports.getCart = async (req, res, next) => {
  try {
    // Find cart for logged-in user and populate product details
    const cart = await Cart.findOne({ userId: req.user.id }).populate("items.productId");
    // If cart doesn’t exist, return empty array
    if (!cart) {
      return res.status(200).json({ success: true, cart: { items: [] } });
    }
    // Return the cart
    res.status(200).json({ success: true, cart });
  } catch (err) {
    // Pass error to middleware
    next(err);
  }
};
// Add or update item in cart
exports.addItemToCart = async (req, res, next) => {
  try {
    // Extract productId and quantity from request body
    const { productId, quantity } = req.body;
    // Check if required fields are missing
    if (!productId || !quantity)
      return res.status(400).json({ message: "productId and quantity are required" });
    // Find product by ID
    const product = await Product.findById(productId);
    // If product not found, return error
    if (!product) return res.status(404).json({ message: "Product not found" });
    // Find user's existing cart
    let cart = await Cart.findOne({ userId: req.user.id });
    // If no cart, create a new one
    if (!cart) {
      cart = new Cart({
        userId: req.user.id,
        items: [{ productId, quantity }],
      });
    } else {
      // Check if product already exists in cart
      const itemIndex = cart.items.findIndex(
        (item) => item.productId.toString() === productId
      );
      // If item exists, update quantity
      if (itemIndex > -1) {
        cart.items[itemIndex].quantity = quantity;
      } else {
        // Otherwise, add new item
        cart.items.push({ productId, quantity });
      }
    }
    // Save the updated cart
    await cart.save();
    // Send success response
    res.status(200).json({ success: true, message: "Cart updated successfully", cart });
  } catch (err) {
    // Pass error to middleware
    next(err);
  }
};
// Remove item from cart
exports.removeItemFromCart = async (req, res, next) => {
  try {
    // Extract productId from URL
    const { productId } = req.params;
    // Find user's cart
    const cart = await Cart.findOne({ userId: req.user.id });
    // If cart not found, return error
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    // Filter out item to be removed
    const newItems = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );
    // Update cart items
    cart.items = newItems;
    // Save updated cart
    await cart.save();
    // Send success response
    res.status(200).json({ success: true, message: "Item removed from cart", cart });
  } catch (err) {
    // Pass error to middleware
    next(err);
  }
};
