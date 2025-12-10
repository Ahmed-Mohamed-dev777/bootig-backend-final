const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/productModel");
const Vendor = require("./models/vendorModel");
const User = require("./models/userModel");

dotenv.config();

// قائمة المنتجات (أرقام الواتساب بتبدأ بـ +222)
const bestSellers = [
  {
    name: 'Classic Leather Jacket',
    category: 'man',
    price: 149.99,
    image: 'https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Timeless black leather jacket for a bold look.',
    vendorName: 'Levi’s',
    whatsapp: '+22210000001', 
  },
  {
    name: 'Summer Floral Dress',
    category: 'woman',
    price: 59.99,
    image: 'https://images.pexels.com/photos/428338/pexels-photo-428338.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Light floral dress perfect for summer days.',
    vendorName: 'Zara',
    whatsapp: '+22210000002',
  },
  {
    name: 'Wireless Headphones',
    category: 'electronics',
    price: 129.99,
    image: 'https://images.pexels.com/photos/3394652/pexels-photo-3394652.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Noise-cancelling over-ear wireless headphones.',
    vendorName: 'Sony',
    whatsapp: '+22210000003',
  },
  {
    name: 'Running Sneakers',
    category: 'man',
    price: 89.99,
    image: 'https://images.pexels.com/photos/3756042/pexels-photo-3756042.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Lightweight breathable running sneakers.',
    vendorName: 'Nike',
    whatsapp: '+22210000004',
  },
  {
    name: 'Kids Denim Jacket',
    category: 'kids',
    price: 39.99,
    image: 'https://images.pexels.com/photos/1007066/pexels-photo-1007066.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Cool denim jacket for kids.',
    vendorName: 'H&M',
    whatsapp: '+22210000005',
  },
  {
    name: 'Smartwatch Series 8',
    category: 'electronics',
    price: 249.99,
    image: 'https://images.pexels.com/photos/277394/pexels-photo-277394.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Next-gen smartwatch with fitness and health tracking.',
    vendorName: 'Apple',
    whatsapp: '+22210000006',
  },
  {
    name: 'Matte Lipstick Set',
    category: 'beauty',
    price: 29.99,
    image: 'https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Set of 5 long-lasting matte lipsticks.',
    vendorName: 'Sephora',
    whatsapp: '+22210000007',
  },
  {
    name: 'Women’s Handbag',
    category: 'woman',
    price: 74.99,
    image: 'https://images.pexels.com/photos/298864/pexels-photo-298864.jpeg?auto=compress&cs=tinysrgb&w=600',
    description: 'Stylish leather handbag for daily use.',
    vendorName: 'Michael Kors',
    whatsapp: '+22210000008',
  }
];

const seedProducts = async () => {
  try {
    // 1. الاتصال
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/my-ecommerce-app');
    console.log("✅ DB Connected");

    // 2. التنظيف
    await Product.deleteMany({});
    await Vendor.deleteMany({});
    await User.deleteMany({});
    console.log("🗑️  Old data cleared");

    const productsToInsert = [];

    // 3. التكرار لإنشاء البيانات
    for (const item of bestSellers) {
        
        // أ. إنشاء اليوزر
        let user = await User.findOne({ whatsapp: item.whatsapp });
        
        if (!user) {
            user = await User.create({
                name: `${item.vendorName} Owner`,
                whatsapp: item.whatsapp,
                role: 'vendor'
            });
            console.log(`👤 Created User for: ${item.vendorName} (Wa: ${item.whatsapp})`);
        }

        // ب. إنشاء الفيندور
        let vendor = await Vendor.findOne({ user: user._id });
        if (!vendor) {
            vendor = await Vendor.create({
                user: user._id,
                storeName: item.vendorName,
                storeDescription: `Official store for ${item.vendorName}`,
                status: 'active',
                commissionRate: 10
            });
            user.vendorDetails = vendor._id;
            await user.save();
        }

        // ج. إنشاء المنتج
        productsToInsert.push({
            name: item.name,
            category: item.category,
            price: item.price,
            image: item.image,
            images: [item.image],
            description: item.description,
            vendor: vendor._id,
            stock: 50,
            status: 'active',
            bestSeller: true
        });
    }

    // 4. الحفظ
    await Product.insertMany(productsToInsert);
    console.log(`✨ Successfully seeded ${productsToInsert.length} products with +222 numbers!`);
    
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding:", err);
    process.exit(1);
  }
};

seedProducts();