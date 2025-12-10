const User = require('../models/userModel');
const Vendor = require('../models/vendorModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');

// 1. Create Vendor
const createVendor = async (req, res, next) => {
  try {
    const { name, whatsapp, storeName, storeDescription, vendorType } = req.body;
    
    // Check if user exists
    const userExists = await User.findOne({ whatsapp });
    if (userExists) {
      return res.status(400).json({ message: 'هذا الرقم مسجل بالفعل' });
    }

    // Create User
    const user = await User.create({ name, whatsapp, role: 'vendor' });

    // Commission logic
    const normalizedType = (vendorType || 'regular').toString().toLowerCase();
    const commissionRate = normalizedType === 'vip' ? 5 : 15;

    // Create Vendor Profile
    const vendor = await Vendor.create({ 
      user: user._id, 
      storeName, 
      storeDescription, 
      vendorType, 
      commissionRate 
    });

    // Link vendor to user
    user.vendorDetails = vendor._id;
    await user.save();

    res.status(201).json({ message: 'تم إنشاء حساب التاجر بنجاح', vendor });
  } catch (error) {
    next(error);
  }
};

// 2. Get All Vendors
const getAllVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find({}).populate('user', 'name whatsapp createdAt');
    res.json(vendors);
  } catch (error) {
    next(error);
  }
};

// 3. Update Vendor Status
const updateVendorStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      res.status(404);
      throw new Error('التاجر غير موجود');
    }
    vendor.status = status;
    await vendor.save();
    res.json({ message: 'تم التحديث', vendor });
  } catch (error) {
    next(error);
  }
};

// 4. Update Vendor Details
const updateVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      res.status(404);
      throw new Error('التاجر غير موجود');
    }
    vendor.storeName = req.body.storeName || vendor.storeName;
    vendor.description = req.body.description || vendor.description;
    vendor.commissionRate = req.body.commissionRate ?? vendor.commissionRate;
    const updated = await vendor.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// 5. Dashboard Stats
const getDashboardStats = async (req, res, next) => {
    try {
        const totalSellers = await Vendor.countDocuments({});
        const totalProducts = await Product.countDocuments({});
        const totalOrders = await Order.countDocuments({});

        const revenueResult = await Order.aggregate([
          { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
        ]);

        const totalRevenue = (revenueResult[0] && revenueResult[0].totalRevenue) || 0;
        res.json({ totalSellers, totalProducts, totalOrders, totalRevenue });
    } catch (error) {
        next(error);
    }
};

// 6. Update Product (Admin)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) { res.status(404); throw new Error('Product not found'); }
    
    // Admin override
    Object.assign(product, req.body);
    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// 7. Update User (Admin)
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { res.status(404); throw new Error('User not found'); }
    
    Object.assign(user, req.body);
    const updated = await user.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// 8. Delete User (Admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { res.status(404); throw new Error('User not found'); }

    if (user.role === 'vendor') {
      const vendor = await Vendor.findOne({ user: user._id });
      if (vendor) {
        await Product.deleteMany({ vendor: vendor._id });
        await vendor.deleteOne();
      }
    }
    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  createVendor, 
  getAllVendors, 
  updateVendorStatus, 
  updateVendor, 
  getDashboardStats,
  updateProduct,
  updateUser,
  deleteUser
};