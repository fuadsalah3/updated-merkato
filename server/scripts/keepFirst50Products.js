import mongoose from 'mongoose';
import 'dotenv/config';

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  originalPrice: Number,
  category: String,
  stock: Number,
  description: String,
  image: String,
  images: [String],
  colors: [String],
  badge: String,
  rating: Number,
  reviewCount: Number,
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

const keepFirst50 = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected\n');

    // Get all products sorted by creation date (oldest first)
    const allProducts = await Product.find().sort({ createdAt: 1 });
    console.log(`📦 Total products in database: ${allProducts.length}`);

    if (allProducts.length <= 50) {
      console.log('✓ Already 50 or fewer products. Nothing to delete.');
      process.exit(0);
    }

    // Get products to keep (first 50)
    const productsToKeep = allProducts.slice(0, 50);
    console.log(`✅ Keeping first 50 products`);

    // Get products to delete (from 51 onwards)
    const productsToDelete = allProducts.slice(50);
    console.log(`🗑️  Will delete ${productsToDelete.length} products (from position 51 onwards)`);

    // Show which products will be deleted
    console.log('\nProducts to be deleted:');
    productsToDelete.slice(0, 5).forEach((p, i) => {
      console.log(`  ${i + 51}. ${p.name}`);
    });
    if (productsToDelete.length > 5) {
      console.log(`  ... and ${productsToDelete.length - 5} more`);
    }

    // Delete products
    const deleteIds = productsToDelete.map(p => p._id);
    const result = await Product.deleteMany({ _id: { $in: deleteIds } });
    
    console.log(`\n✅ Deleted ${result.deletedCount} products`);

    // Show final count
    const finalCount = await Product.countDocuments();
    console.log(`\n📊 Final product count: ${finalCount}`);

    // Show categories breakdown
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('\n📊 Products by category:');
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} products`);
    });

    console.log('\n🎉 Done! Kept first 50 products, removed the rest.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

keepFirst50();
