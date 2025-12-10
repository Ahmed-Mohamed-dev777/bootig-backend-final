const express = require('express');
const router = express.Router();
const { 
  getVendorById, 
  getVendors, 
  getVendorsByProductCategory,
  updateProfile 
} = require('../controllers/vendorController');
const { protect, isVendor } = require('../middleware/authMiddleware');

// Public
router.route('/').get(getVendors);
router.route('/by-category/:category').get(getVendorsByProductCategory);
router.route('/:id').get(getVendorById);

// Private (Vendor Dashboard)
router.put('/profile', protect, isVendor, updateProfile);

module.exports = router;