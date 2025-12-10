const express = require('express');
const router = express.Router();
const {
  createVendor,
  getAllVendors,
  updateVendorStatus,
  updateVendor,
  getDashboardStats,
  deleteUser,
  updateProduct,
  updateUser
} = require('../controllers/adminController');

const { validateCreateVendor, validateObjectId } = require('../middleware/validationMiddleware');
const { protect, isAdmin } = require('../middleware/authMiddleware');

// حماية جميع الروابط (يجب أن يكون أدمن)
router.use(protect, isAdmin);

// Statistics
router.get('/stats', getDashboardStats);

// Vendor Management
router.route('/vendors').get(getAllVendors);
router.route('/vendors/:id').put(validateObjectId('id'), updateVendor);
router.route('/vendors/:id/status').put(validateObjectId('id'), updateVendorStatus);
router.post('/create-vendor', validateCreateVendor, createVendor);

// Product Management (Admin side)
router.route('/products/:id').put(validateObjectId('id'), updateProduct);

// User Management
router.route('/users/:id')
  .put(validateObjectId('id'), updateUser)
  .delete(validateObjectId('id'), deleteUser);

module.exports = router;