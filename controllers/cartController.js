const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');
const Product = require('../models/productModel');

// Get current user's cart
const getCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('cart.product', 'name price stock images');
  res.json(user.cart || []);
});

// Add or update item in cart
const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1, meta = {} } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (typeof product.stock === 'number' && product.stock < qty) {
    res.status(400);
    throw new Error('Insufficient stock');
  }

  const user = await User.findById(req.user._id);
  const existing = user.cart.find((c) => c.product.toString() === productId);
  if (existing) {
    existing.quantity = Math.min((existing.quantity || 0) + qty, product.stock || Number.MAX_SAFE_INTEGER);
    existing.meta = { ...existing.meta, ...meta };
  } else {
    user.cart.push({ product: productId, quantity: qty, meta });
  }

  await user.save();
  const populated = await User.findById(req.user._id).populate('cart.product', 'name price stock images');
  res.status(200).json(populated.cart);
});

// Update cart item quantity
const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const user = await User.findById(req.user._id);
  const item = user.cart.find((c) => c.product.toString() === productId);
  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }
  if (typeof product.stock === 'number' && quantity > product.stock) {
    res.status(400);
    throw new Error('Quantity exceeds stock');
  }
  item.quantity = quantity;
  await user.save();
  const populated = await User.findById(req.user._id).populate('cart.product', 'name price stock images');
  res.json(populated.cart);
});

// Remove item from cart
const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const user = await User.findById(req.user._id);
  user.cart = user.cart.filter((c) => c.product.toString() !== productId);
  await user.save();
  const populated = await User.findById(req.user._id).populate('cart.product', 'name price stock images');
  res.json(populated.cart);
});

// Clear cart
const clearCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.cart = [];
  await user.save();
  res.json([]);
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
