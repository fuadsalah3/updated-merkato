import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true,
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0,
  },
  minPurchase: {
    type: Number,
    default: 0,
  },
  maxDiscount: {
    type: Number,
    default: null, // For percentage discounts
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  usageLimit: {
    type: Number,
    default: null, // null = unlimited
  },
  usedCount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  applicableCategories: [{ type: String }], // Empty = all categories
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

couponSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  delete obj.__v;
  return obj;
};

couponSchema.methods.isValid = function () {
  if (!this.isActive) return { valid: false, message: 'Coupon is inactive' };
  if (new Date() > this.expiryDate) return { valid: false, message: 'Coupon has expired' };
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Coupon usage limit reached' };
  }
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (subtotal, cartItems = []) {
  // Check if coupon applies to cart items
  if (this.applicableCategories.length > 0) {
    const hasApplicableItem = cartItems.some(item => 
      this.applicableCategories.includes(item.category)
    );
    if (!hasApplicableItem) {
      return { discount: 0, message: 'Coupon not applicable to cart items' };
    }
  }

  // Check minimum purchase
  if (subtotal < this.minPurchase) {
    return { 
      discount: 0, 
      message: `Minimum purchase of ${this.minPurchase} ETB required` 
    };
  }

  let discount = 0;
  
  if (this.discountType === 'percentage') {
    discount = (subtotal * this.discountValue) / 100;
    if (this.maxDiscount && discount > this.maxDiscount) {
      discount = this.maxDiscount;
    }
  } else {
    discount = this.discountValue;
  }

  // Don't exceed subtotal
  discount = Math.min(discount, subtotal);

  return { discount: Math.round(discount), message: 'Coupon applied successfully' };
};

const Coupon = mongoose.model('Coupon', couponSchema);

export default Coupon;
