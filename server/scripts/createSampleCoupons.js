import mongoose from 'mongoose';
import 'dotenv/config';

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  description: String,
  discountType: { type: String, enum: ['percentage', 'fixed'] },
  discountValue: Number,
  minPurchase: { type: Number, default: 0 },
  maxDiscount: Number,
  expiryDate: Date,
  usageLimit: Number,
  usedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  applicableCategories: [String],
}, { timestamps: true });

const Coupon = mongoose.model('Coupon', couponSchema);

const sampleCoupons = [
  {
    code: 'WELCOME10',
    description: '10% off for new customers',
    discountType: 'percentage',
    discountValue: 10,
    minPurchase: 500,
    maxDiscount: 1000,
    expiryDate: new Date('2027-12-31'),
    usageLimit: 1000,
    isActive: true,
  },
  {
    code: 'SAVE500',
    description: '500 ETB off on orders above 5000 ETB',
    discountType: 'fixed',
    discountValue: 500,
    minPurchase: 5000,
    expiryDate: new Date('2027-12-31'),
    usageLimit: null, // unlimited
    isActive: true,
  },
  {
    code: 'FLASHSALE',
    description: '25% off - Flash Sale!',
    discountType: 'percentage',
    discountValue: 25,
    minPurchase: 1000,
    maxDiscount: 2500,
    expiryDate: new Date('2027-12-31'),
    usageLimit: 500,
    isActive: true,
  },
  {
    code: 'ELECTRONICS20',
    description: '20% off on Electronics',
    discountType: 'percentage',
    discountValue: 20,
    minPurchase: 2000,
    maxDiscount: 3000,
    expiryDate: new Date('2027-12-31'),
    usageLimit: null,
    isActive: true,
    applicableCategories: ['Electronics'],
  },
  {
    code: 'FREESHIP',
    description: 'Free shipping (150 ETB off)',
    discountType: 'fixed',
    discountValue: 150,
    minPurchase: 1000,
    expiryDate: new Date('2027-12-31'),
    usageLimit: null,
    isActive: true,
  },
];

const createSampleCoupons = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected');

    console.log('🗑️  Clearing existing coupons...');
    await Coupon.deleteMany({});
    console.log('✓ Cleared existing coupons');

    console.log('💾 Creating sample coupons...');
    const created = await Coupon.insertMany(sampleCoupons);
    
    console.log(`\n✅ Successfully created ${created.length} coupons!`);
    console.log('\n📋 Sample Coupons:\n');
    
    created.forEach(coupon => {
      console.log(`   ${coupon.code} - ${coupon.description}`);
      console.log(`   Type: ${coupon.discountType}, Value: ${coupon.discountValue}`);
      console.log(`   Min Purchase: ${coupon.minPurchase} ETB\n`);
    });

    console.log('🎉 Coupons ready to use!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createSampleCoupons();
