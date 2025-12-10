const Vendor = require('../models/vendorModel');
const Product = require('../models/productModel');

/**
 * @desc    Get all vendors (with optional search)
 * @route   GET /api/vendor
 * @access  Public
 */
const getVendors = async (req, res, next) => {
  try {
    const { category, q } = req.query;
    let filter = {};
    
    // فلترة بالبحث النصي
    if (q) {
        filter = { ...filter, storeName: { $regex: q, $options: 'i' } };
    }
    
    // فلترة بالقسم (لو التاجر عنده منتجات في قسم معين) - دي محتاجة لوجيك معقد شوية
    // بس مبدئياً هنرجع المتاجر النشطة
    filter.status = 'active'; 

    const vendors = await Vendor.find(filter)
      .select('storeName storeDescription storeLogoUrl storeCoverUrl totalSales')
      .limit(50);
      
    res.json(vendors);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor by id
 * @route   GET /api/vendor/:id
 * @access  Public
 */
const getVendorById = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id)
      .populate('user', 'name whatsapp'); // عشان نعرض اسم صاحب المتجر لو حبينا

    if (!vendor) {
      res.status(404);
      throw new Error('المتجر غير موجود');
    }
    res.json(vendor);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendors based on product category
 * @route   GET /api/vendor/category/:category
 * @access  Public
 */
const getVendorsByProductCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    // 1. هات كل المنتجات اللي في القسم ده
    const products = await Product.find({ category, status: 'active' }).select('vendor');
    
    // 2. طلع أرقام التجار (Unique IDs)
    const vendorIds = [...new Set(products.map(p => p.vendor?.toString()).filter(Boolean))];
    
    // 3. هات تفاصيل التجار دول
    const vendors = await Vendor.find({ _id: { $in: vendorIds }, status: 'active' })
        .select('storeName storeLogoUrl storeCoverUrl');
        
    res.json(vendors);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update vendor profile (Logo, Cover, Name)
 * @route   PUT /api/vendor/profile
 * @access  Private (Vendor Only)
 */
const updateProfile = async (req, res, next) => {
  try {
    // المفروض الـ Middleware (isVendor) يكون حط vendorDetails في الـ req.user
    // أو نجيب التاجر عن طريق الـ User ID
    const vendor = await Vendor.findOne({ user: req.user._id });

    if (!vendor) {
      res.status(404);
      throw new Error('ملف التاجر غير موجود');
    }

    const { storeName, storeDescription, storeLogoUrl, storeCoverUrl } = req.body;

    if (storeName) vendor.storeName = storeName;
    if (storeDescription) vendor.storeDescription = storeDescription;
    if (storeLogoUrl) vendor.storeLogoUrl = storeLogoUrl;
    if (storeCoverUrl) vendor.storeCoverUrl = storeCoverUrl;

    const updatedVendor = await vendor.save();
    res.json({ message: 'تم تحديث بيانات المتجر', vendor: updatedVendor });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVendors,
  getVendorById,
  getVendorsByProductCategory,
  updateProfile
};