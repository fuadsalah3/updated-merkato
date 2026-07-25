import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: String },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
  },
  items: {
    type: [orderItemSchema],
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, default: '' },
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending',
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  // Chapa Payment Fields
  paymentMethod: {
    type: String,
    enum: ['Chapa', 'Cash on Delivery'],
    default: 'Chapa',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  transactionRef: {
    type: String,
    unique: true,
    sparse: true,
  },
  checkoutUrl: {
    type: String,
  },
  paidAt: {
    type: Date,
  },
  // Coupon Fields
  couponCode: {
    type: String,
  },
  discount: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

orderSchema.pre('save', function () {
  if (!this.orderId) {
    this.orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
  }
});

orderSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj.orderId;
  obj.date = obj.createdAt; // Add date field for frontend
  delete obj.orderId;
  delete obj.__v;
  delete obj.user;
  return obj;
};

const Order = mongoose.model('Order', orderSchema);

export default Order;
