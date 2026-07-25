import mongoose from 'mongoose';
import axios from 'axios';
import 'dotenv/config';

// Product Model Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, default: 'Miscellaneous' },
  stock: { type: Number, default: 50 },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  images: [{ type: String }],
  colors: [{ type: String }],
  badge: { type: String, default: null },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

const importProducts = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected');

    console.log('📦 Fetching products from Platzi Fake API...');
    const response = await axios.get('https://api.escuelajs.co/api/v1/products');
    const products = response.data;
    
    console.log(`✓ Fetched ${products.length} products`);

    console.log('🗑️  Clearing existing products...');
    await Product.deleteMany({});
    console.log('✓ Cleared existing products');

    console.log('💾 Importing products to MongoDB...');
    
    const importedProducts = [];
    
    for (const product of products) {
      try {
        // Map Platzi API product to our schema
        const newProduct = {
          name: product.title,
          price: Math.round(product.price * 100), // Convert to ETB
          category: product.category?.name || 'Miscellaneous',
          stock: Math.floor(Math.random() * 100) + 10, // Random stock 10-110
          description: product.description || '',
          image: product.images?.[0] || product.image || '',
          images: product.images || [product.image],
          colors: ['#a855f7', '#131326'], // Default colors
          rating: 0,           // Start at 0 (real reviews will update)
          reviewCount: 0,      // Start at 0
          badge: null,         // No fake badges
          originalPrice: null, // No fake discounts
        };

        const created = await Product.create(newProduct);
        importedProducts.push(created);
        
        process.stdout.write(`\r✓ Imported ${importedProducts.length}/${products.length} products`);
      } catch (err) {
        console.error(`\n✗ Failed to import product: ${product.title}`, err.message);
      }
    }

    console.log(`\n\n✅ Successfully imported ${importedProducts.length} products!`);
    console.log('\n📊 Products by category:');
    
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} products`);
    });

    console.log('\n🎉 Import complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Import failed:', error.message);
    process.exit(1);
  }
};

importProducts();
