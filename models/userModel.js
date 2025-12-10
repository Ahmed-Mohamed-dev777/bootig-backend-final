const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, default: 1 },
    meta: { type: Object },
  },
  { _id: false }
);

const ShippingAddressSchema = new mongoose.Schema(
  {
    label: { type: String },
    address: { type: String },
    city: { type: String },
    phone: { type: String },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: 'Guest' },
    whatsapp: { type: String, required: true, unique: true },
    email: { type: String, trim: true, lowercase: true },
    password: { type: String },
    role: { type: String, enum: ['customer', 'vendor', 'admin'], default: 'customer' },
    isVIP: { type: Boolean, default: false },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    vendorDetails: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    shippingAddresses: [ShippingAddressSchema],
    cart: [CartItemSchema],
    otp: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);