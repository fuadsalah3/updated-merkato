import mongoose from 'mongoose';
import 'dotenv/config';

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

const checkCategories = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected\n');

    // Get categories
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('📊 Categories in database:');
    categories.forEach(cat => {
      const icon = cat._id === 'Furniture' ? '🏠 ✅' : '';
      console.log(`   ${cat._id}: ${cat.count} products ${icon}`);
    });

    // Check for "Updated Category Name"
    const oldCategory = await Product.countDocuments({ category: 'Updated Category Name' });
    console.log(`\n📝 "Updated Category Name": ${oldCategory} products`);
    
    if (oldCategory > 0) {
      console.log('⚠️  Still has old category name!');
    } else {
      console.log('✅ No old category name found - rename was successful!');
    }

    // Total products
    const total = await Product.countDocuments();
    console.log(`\n📦 Total products: ${total}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkCategories();
