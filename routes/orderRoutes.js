const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrders, getOrderById, updateOrderStatus } = require('../controllers/orderController');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const { validateObjectId, validateCreateOrder } = require('../middleware/validationMiddleware');

// Create Order (Protected)
router.route('/')
  .post(protect, validateCreateOrder, createOrder)
  .get(protect, isAdmin, getOrders);

// User Orders
router.route('/myorders').get(protect, getMyOrders);

// Single Order Operations
router.route('/:id')
  .get(protect, validateObjectId('id'), getOrderById);

router.route('/:id/status')
  .put(protect, validateObjectId('id'), updateOrderStatus);

module.exports = router;