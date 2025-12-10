const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  getProductsByVendor,
  getMyProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getActiveCategories,
  // Dynamic Category & Admin
  getProductsByCategory,
  getSubCategories,
  getStoresByCategory,
  getOffersByCategory,
  getPendingProducts,
  getAdminProducts,
  adminUpdateProductStatus
} = require('../controllers/productController');

const { protect, isVendor, isAdmin } = require('../middleware/authMiddleware');
const { validateAddProduct, validateObjectId } = require('../middleware/validationMiddleware');

// --- 1. Public Routes (General) ---
router.get('/', getAllProducts);
router.get('/categories', getActiveCategories);

// --- 2. Dynamic Category Routes ---
router.get('/category/:category', getProductsByCategory);
router.get('/category/:category/subs', getSubCategories);
router.get('/category/:category/stores', getStoresByCategory);
router.get('/category/:category/offers', getOffersByCategory);

// --- 3. Vendor Specific Routes (Must be before /:id) ---
router.get('/vendor/:vendorId', getProductsByVendor); // صفحة التاجر للناس
router.get('/myproducts', protect, isVendor, getMyProducts); // لوحة تحكم التاجر

// --- 4. Admin Routes ---
router.get('/admin/pending', protect, isAdmin, getPendingProducts);
router.get('/admin/all', protect, isAdmin, getAdminProducts);
router.put('/admin/status/:id', protect, isAdmin, validateObjectId('id'), adminUpdateProductStatus);

// --- 5. Product CRUD (Create, Update, Delete) ---
router.post('/', protect, isVendor, validateAddProduct, addProduct);

// --- 6. Single Product Operations (Must be LAST because :id matches anything) ---
router.route('/:id')
  .get(validateObjectId('id'), getProductById)
  .put(protect, validateObjectId('id'), updateProduct)
  .delete(protect, validateObjectId('id'), deleteProduct);

module.exports = router;