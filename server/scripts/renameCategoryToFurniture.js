import mongoose from 'mongoose';
import 'dotenv/config';

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

const renameCategory = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected\n');

    // Find products with "Updated Category Name"
    const productsToUpdate = await Product.find({ category: 'Updated Category Name' });
    console.log(`📦 Found ${productsToUpdate.length} products with "Updated Category Name"`);

    if (productsToUpdate.length === 0) {
      console.log('✓ No products to update');
      process.exit(0);
    }

    // Update all to "Furniture"
    const result = await Product.updateMany(
      { category: 'Updated Category Name' },
      { $set: { category: 'Furniture' } }
    );

    console.log(`✅ Updated ${result.modifiedCount} products to "Furniture" category`);

    // Show final categories
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('\n📊 Updated categories:');
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} products`);
    });

    console.log('\n🎉 Done! Category renamed to "Furniture"');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

renameCategory();
