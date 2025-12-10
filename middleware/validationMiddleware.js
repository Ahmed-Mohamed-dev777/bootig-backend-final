const { body, param, validationResult } = require('express-validator');

// دالة مساعدة لمعالجة الأخطاء
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

// 1. التحقق من صحة الـ ID
const validateObjectId = (paramName) => [
  param(paramName).isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors
];

// 2. التحقق من الـ OTP
const validateRequestOtp = [
  body('whatsapp').notEmpty().withMessage('رقم الواتساب مطلوب'),
  handleValidationErrors
];

const validateVerifyOtp = [
  body('whatsapp').notEmpty().withMessage('رقم الواتساب مطلوب'),
  body('otp').notEmpty().withMessage('كود التفعيل مطلوب'),
  handleValidationErrors
];

// 3. التحقق من إضافة منتج
const validateAddProduct = [
  body('name').notEmpty().withMessage('اسم المنتج مطلوب'),
  body('price').isFloat({ gt: 0 }).withMessage('السعر يجب أن يكون أكبر من صفر'),
  body('category').notEmpty().withMessage('القسم مطلوب'),
  handleValidationErrors
];

// 4. التحقق من الإضافة للسلة
const validateAddToCart = [
  body('productId').isMongoId().withMessage('معرف المنتج غير صالح'),
  body('qty').isInt({ min: 1 }).withMessage('الكمية يجب أن تكون 1 على الأقل'),
  handleValidationErrors
];

// 5. التحقق من إنشاء طلب
const validateCreateOrder = [
  body('orderItems').isArray({ min: 1 }).withMessage('السلة فارغة'),
  body('shippingAddress.address').notEmpty().withMessage('العنوان مطلوب'),
  body('shippingAddress.city').notEmpty().withMessage('المدينة مطلوبة'),
  body('shippingAddress.phone').notEmpty().withMessage('رقم الهاتف مطلوب'),
  handleValidationErrors
];

// 6. التحقق من إنشاء تاجر (دي اللي كانت ناقصة وعملت المشكلة)
const validateCreateVendor = [
  body('name').notEmpty().withMessage('اسم المستخدم مطلوب'),
  body('whatsapp').notEmpty().withMessage('رقم الواتساب مطلوب'),
  body('storeName').notEmpty().withMessage('اسم المتجر مطلوب'),
  body('storeDescription').optional().isString(),
  handleValidationErrors
];

module.exports = {
  validateObjectId,
  validateRequestOtp,
  validateVerifyOtp,
  validateAddProduct,
  validateAddToCart,
  validateCreateOrder,
  validateCreateVendor // ✅ تم إضافتها للتصدير
};