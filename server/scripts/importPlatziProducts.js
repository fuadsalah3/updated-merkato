import mongoose from 'mongoose';
import axios from 'axios';
import 'dotenv/config';

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  description: String,
  image: String,
  stock: Number,
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

const categoryMap = {
  'Clothes': 'Clothes',
  'Electronics': 'Electronics',
  'Furniture': 'Furniture',
  'Shoes': 'Shoes',
  'Miscellaneous': 'Miscellaneous',
  'Change title': 'Miscellaneous',
  'nuevo': 'Miscellaneous',
  // Platzi API categories mapping
  'Clothing': 'Clothes',
  'Technology': 'Electronics',
  'Home': 'Furniture',
  'Footwear': 'Shoes',
  'Other': 'Miscellaneous',
};

const mapCategory = (apiCategory) => {
  if (!apiCategory) return 'Miscellaneous';
  
  // Check direct mapping
  if (categoryMap[apiCategory]) {
    return categoryMap[apiCategory];
  }
  
  // Check if category name contains keywords
  const lowerCategory = apiCategory.toLowerCase();
  if (lowerCategory.includes('cloth') || lowerCategory.includes('shirt') || lowerCategory.includes('dress')) {
    return 'Clothes';
  }
  if (lowerCategory.includes('electron') || lowerCategory.includes('phone') || lowerCategory.includes('laptop')) {
    return 'Electronics';
  }
  if (lowerCategory.includes('furnitur') || lowerCategory.includes('chair') || lowerCategory.includes('table')) {
    return 'Furniture';
  }
  if (lowerCategory.includes('shoe') || lowerCategory.includes('boot') || lowerCategory.includes('sneaker')) {
    return 'Shoes';
  }
  
  return 'Miscellaneous';
};

const importProducts = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected\n');

    console.log('🌐 Fetching products from Platzi API...');
    const response = await axios.get('https://api.escuelajs.co/api/v1/products', {
      params: {
        offset: 0,
        limit: 50
      }
    });

    const apiProducts = response.data;
    console.log(`✓ Fetched ${apiProducts.length} products from API\n`);

    // Clear existing products
    console.log('🗑️  Clearing existing products...');
    await Product.deleteMany({});
    console.log('✓ Existing products cleared\n');

    // Transform and import products
    console.log('📦 Importing products...');
    const products = apiProducts.map((p, index) => {
      // Get category name from category object
      const categoryName = p.category?.name || 'Miscellaneous';
      const mappedCategory = mapCategory(categoryName);
      
      // Get first image if images array exists
      const imageUrl = Array.isArray(p.images) && p.images.length > 0 
        ? p.images[0].replace(/[\[\]"]/g, '') // Remove brackets and quotes
        : p.image || 'https://via.placeholder.com/400x400?text=No+Image';

      return {
        name: p.title || `Product ${index + 1}`,
        price: p.price || Math.floor(Math.random() * 5000) + 500,
        category: mappedCategory,
        description: p.description || 'No description available',
        image: imageUrl,
        stock: Math.floor(Math.random() * 50) + 10,
      };
    });

    await Product.insertMany(products);
    console.log(`✓ Imported ${products.length} products\n`);

    // Show category distribution
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('📊 Category distribution:');
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} products`);
    });

    // Show sample products
    console.log('\n📋 Sample products:');
    const samples = await Product.find().limit(5);
    samples.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.name} (${p.category}) - ${p.price} Birr`);
    });

    console.log('\n🎉 Import complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('API Error:', error.response.data);
    }
    process.exit(1);
  }
};

importProducts();
