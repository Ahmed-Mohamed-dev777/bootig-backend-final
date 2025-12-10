const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { validateAddToCart } = require('../middleware/validationMiddleware');

router.use(protect);

router.route('/')
  .get(getCart)
  .post(validateAddToCart, addToCart) // أضفنا التحقق هنا
  .delete(clearCart);

router.route('/:productId')
  .put(updateCartItem)
  .delete(removeCartItem);

module.exports = router;