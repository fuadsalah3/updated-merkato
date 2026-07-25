import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import Review from './models/Review.js';

dotenv.config();

const fixReviewCounts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB');

    // Get all reviews grouped by product
    const reviewStats = await Review.aggregate([
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    console.log(`\nFound ${reviewStats.length} products with reviews\n`);

    // Update each product
    for (const stat of reviewStats) {
      const product = await Product.findByIdAndUpdate(
        stat._id,
        {
          rating: Math.round(stat.avgRating * 10) / 10,
          reviewCount: stat.count,
        },
        { new: true }
      );

      if (product) {
        console.log(`✓ ${product.name}`);
        console.log(`  Rating: ${product.rating} ⭐`);
        console.log(`  Reviews: ${product.reviewCount}`);
        console.log('');
      }
    }

    // Reset products with no reviews
    const productsWithReviews = reviewStats.map(s => s._id);
    const result = await Product.updateMany(
      { _id: { $nin: productsWithReviews }, reviewCount: { $gt: 0 } },
      { rating: 0, reviewCount: 0 }
    );

    console.log(`✓ Reset ${result.modifiedCount} products with no reviews\n`);
    console.log('✅ All review counts fixed!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

fixReviewCounts();
