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

const cleanProducts = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected\n');

    // Get all products
    const allProducts = await Product.find();
    console.log(`📦 Total products in database: ${allProducts.length}`);

    // 1. Remove products without valid images
    console.log('\n🗑️  Removing products without images...');
    const productsToDelete = [];
    
    for (const product of allProducts) {
      const hasValidImage = product.image && 
                           product.image.trim() !== '' && 
                           product.image !== 'https://i.imgur.com/' &&
                           !product.image.includes('[') && // Remove placeholder URLs
                           !product.image.includes('example');
      
      if (!hasValidImage) {
        productsToDelete.push(product._id);
      }
    }

    if (productsToDelete.length > 0) {
      await Product.deleteMany({ _id: { $in: productsToDelete } });
      console.log(`✓ Removed ${productsToDelete.length} products without valid images`);
    } else {
      console.log('✓ All products have valid images');
    }

    // 2. Reset fake stats (ratings, reviews, badges)
    console.log('\n🧹 Cleaning up fake data...');
    
    const updateResult = await Product.updateMany(
      {},
      {
        $set: {
          rating: 0,           // Reset to 0
          reviewCount: 0,      // Reset to 0
          badge: null,         // Remove badges
          originalPrice: null, // Remove fake original price
        }
      }
    );
    
    console.log(`✓ Cleaned ${updateResult.modifiedCount} products`);
    console.log('  - Reset ratings to 0');
    console.log('  - Reset review counts to 0');
    console.log('  - Removed all badges');
    console.log('  - Removed fake original prices');

    // 3. Show final stats
    const finalCount = await Product.countDocuments();
    console.log(`\n✅ Final product count: ${finalCount}`);
    
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('\n📊 Products by category:');
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} products`);
    });

    console.log('\n🎉 Cleanup complete! All products are now clean and ready.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

cleanProducts();
