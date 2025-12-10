const Product = require('../models/productModel');
const Vendor = require('../models/vendorModel');

// Helper: escape regex special characters
function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\\]\\]/g, '\\$&');
}

// --- Public Routes (Customers) ---

/**
 * @desc    Fetch all active products (for homepage/search)
 * @route   GET /api/products
 */
const getAllProducts = async (req, res, next) => {
  try {
    const pageSize = 12;
    const page = Number(req.query.pageNumber) || 1;
    const keyword = req.query.keyword ? String(req.query.keyword).trim() : '';
    
    // STRICT FILTER: Only Active Products
    const baseFilter = { status: 'active' };
    const keywordFilter = keyword ? { name: { $regex: keyword, $options: 'i' } } : {};
    const filter = { ...baseFilter, ...keywordFilter };

    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('vendor', 'storeName')
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort({ createdAt: -1 });

    res.json({ products, page, pages: Math.ceil(count / pageSize) });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product by ID (Public)
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate({
        path: 'vendor',
        select: 'storeName storeDescription user vendorType status',
        populate: { path: 'user', select: 'name' },
      });

    if (!product) {
      res.status(404);
      throw new Error('المنتج غير موجود');
    }

    // If product is NOT active, restrict access (unless admin/owner)
    if (product.status !== 'active') {
      // Allow if user is admin or owner (Check needs auth middleware data)
      const isAdmin = req.user && req.user.role === 'admin';
      const isOwner = req.user && req.user.vendorDetails && product.vendor && product.vendor._id.toString() === req.user.vendorDetails.toString();
      
      if (!isAdmin && !isOwner) {
        res.status(404);
        throw new Error('المنتج غير متاح حالياً');
      }
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get active categories
 */
const getActiveCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category', { status: 'active' });
    res.json({ categories: categories || [] });
  } catch (error) {
    next(error);
  }
};

// --- Dynamic Category Endpoints ---

const getProductsByCategory = async (req, res, next) => {
  try {
    const raw = String(req.params.category || '').trim();
    if (!raw) return res.status(400).json({ message: 'Category is required' });
    
    const regex = new RegExp(`^${escapeRegex(raw)}$`, 'i');
    const products = await Product.find({ category: { $regex: regex }, status: 'active' })
      .populate('vendor', 'storeName storeLogoUrl');
    res.json({ products });
  } catch (err) {
    next(err);
  }
};

const getSubCategories = async (req, res, next) => {
  try {
    const raw = String(req.params.category || '').trim();
    const regex = new RegExp(`^${escapeRegex(raw)}$`, 'i');
    // Assuming subcategory is stored in 'subcategory' field
    const subs = await Product.distinct('subcategory', { category: { $regex: regex }, status: 'active' });
    const filtered = (subs || []).filter(Boolean).map(String);
    res.json({ subcategories: filtered });
  } catch (err) {
    next(err);
  }
};

const getStoresByCategory = async (req, res, next) => {
  try {
    const raw = String(req.params.category || '').trim();
    const regex = new RegExp(`^${escapeRegex(raw)}$`, 'i');
    // Find vendors who have active products in this category
    const vendorIds = await Product.distinct('vendor', { category: { $regex: regex }, status: 'active' });
    const vendors = await Vendor.find({ _id: { $in: vendorIds } }).select('storeName storeLogoUrl storeCoverUrl');
    res.json({ vendors });
  } catch (err) {
    next(err);
  }
};

const getOffersByCategory = async (req, res, next) => {
  try {
    const raw = String(req.params.category || '').trim();
    const regex = new RegExp(`^${escapeRegex(raw)}$`, 'i');
    const offers = await Product.find({ category: { $regex: regex }, isOffer: true, status: 'active' })
      .populate('vendor', 'storeName');
    res.json({ products: offers });
  } catch (err) {
    next(err);
  }
};

// --- Vendor Routes ---

const addProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock, images, subcategory } = req.body;
    const vendorId = req.user.vendorDetails;

    if (!vendorId) {
      res.status(401);
      throw new Error('غير مصرح لك (Vendor Only)');
    }

    // Validation
    const priceNum = Number(price);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
        res.status(400);
        throw new Error('السعر يجب أن يكون رقماً موجباً');
    }

    const product = await Product.create({
      vendor: vendorId,
      name: String(name).trim(),
      description: String(description || '').trim(),
      price: priceNum,
      category: String(category).trim(),
      subcategory: subcategory ? String(subcategory).trim() : undefined,
      stock: stock !== undefined ? Number(stock) : 0,
      images: Array.isArray(images) ? images : (req.body.image ? [req.body.image] : []),
      status: 'pending', // FORCE PENDING
    });

    res.status(201).json({ message: 'تمت إضافة المنتج وينتظر المراجعة', product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('المنتج غير موجود');
    }

    // Security Check
    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.vendorDetails && product.vendor.toString() === req.user.vendorDetails.toString();

    if (!isAdmin && !isOwner) {
      res.status(401);
      throw new Error('غير مصرح لك بتعديل هذا المنتج');
    }

    // Update Fields
    const { name, description, price, category, stock, images, status, subcategory } = req.body;
    
    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = Number(price);
    if (category) product.category = category;
    if (subcategory) product.subcategory = subcategory;
    if (stock !== undefined) product.stock = Number(stock);
    if (images) product.images = images;

    // Re-approval Logic
    if (isAdmin) {
       if (status) product.status = status; // Admin can set status
    } else {
       product.status = 'pending'; // Vendor edit forces pending
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
       res.status(404); throw new Error('Not found');
    }
    
    // Allow admin or owner
    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.vendorDetails && product.vendor.toString() === req.user.vendorDetails.toString();

    if (!isAdmin && !isOwner) {
        res.status(401); throw new Error('Not authorized');
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

const getMyProducts = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorDetails;
    if (!vendorId) { res.status(401); throw new Error('Not a vendor'); }
    // Return ALL products (pending, active, rejected) for the vendor
    const products = await Product.find({ vendor: vendorId })
       .populate('vendor', 'storeName storeLogoUrl')
       .sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

const getProductsByVendor = async (req, res, next) => {
  try {
    const { vendorId } = req.params;
    // Public view: only active products
    const products = await Product.find({ vendor: vendorId, status: 'active' })
       .populate('vendor', 'storeName');
    const vendor = await Vendor.findById(vendorId).select('storeName storeDescription storeLogoUrl');
    
    res.json({ vendor, products });
  } catch (error) {
    next(error);
  }
};

// --- Admin Routes ---

const getPendingProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'pending' })
       .populate('vendor', 'storeName');
    res.json(products);
  } catch (error) {
    next(error);
  }
};

const getAdminProducts = async (req, res, next) => {
  try {
    // Admin sees everything
    const products = await Product.find({})
       .populate('vendor', 'storeName')
       .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

const adminUpdateProductStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) { res.status(404); throw new Error('Not found'); }

    product.status = status;
    await product.save();
    res.json(product);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addProduct,
  getAllProducts,
  getProductById,
  getProductsByVendor,
  getMyProducts,
  updateProduct,
  deleteProduct,
  getActiveCategories,
  getProductsByCategory,
  getSubCategories,
  getStoresByCategory,
  getOffersByCategory,
  getPendingProducts,
  getAdminProducts,
  adminUpdateProductStatus
};