import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Name must be at most 100 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price must be positive'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    stock: {
      type: Number,
      default: 1,
      min: [0, 'Stock cannot be negative'],
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    badge: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Description must be at most 1000 characters'],
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80',
    },
    images: {
      type: [String],
      default: [],
    },
    colors: {
      type: [String],
      default: ['#a855f7', '#131326'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

productSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  delete obj.__v;
  return obj;
};

const Product = mongoose.model('Product', productSchema);

export default Product;
