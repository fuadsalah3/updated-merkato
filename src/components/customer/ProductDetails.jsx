import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Truck, ShieldCheck, RotateCcw, Star, ChevronRight, Minus, Plus, Check } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import ProductCard from '../ui/ProductCard';
import { useToast } from '../ui/Toast';
import { clsx } from '../../utils/cn';
import ProductReviews from '../shared/ProductReviews';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, wishlist, toggleWishlist } = useApp();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  const product = products.find(p => String(p.id) === id);
  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-3xl font-bold">Product not found</h2>
        <Button onClick={() => navigate('/products')}>Back to shop</Button>
      </div>
    );
  }

  const isLiked = wishlist.includes(product.id);
  const isOutOfStock = product.stock === 0;
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    toast.cart(`Added ${quantity} × ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    setTimeout(() => navigate('/checkout'), 50);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumb */}
      <motion.nav
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 text-sm text-ink-500 mb-8"
      >
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-brand-600">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-brand-600">{product.category}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-ink-900 dark:text-ink-50 font-semibold line-clamp-1">{product.name}</span>
      </motion.nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-ink-100 to-ink-200 dark:from-ink-800 dark:to-ink-900 relative group">
            {!imgError ? (
              <motion.img
                key={product.id}
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                src={product.image}
                alt={product.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-brand">
                <span className="text-white font-black text-9xl">{product.name[0]}</span>
              </div>
            )}

            <button
              onClick={() => { toggleWishlist(product.id); toast.info(isLiked ? 'Removed from wishlist' : 'Saved to wishlist'); }}
              className="absolute top-5 right-5 h-12 w-12 rounded-full bg-white/95 dark:bg-ink-900/95 backdrop-blur flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            >
              <Heart className={clsx('h-5 w-5', isLiked ? 'fill-rose-500 text-rose-500' : 'text-ink-700 dark:text-ink-200')} />
            </button>

            {product.badge && (
              <div className="absolute top-5 left-5">
                <Badge variant="brand" size="lg">{product.badge}</Badge>
              </div>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-3">
            {product.category}
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={clsx('h-4 w-4', i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-ink-300')}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-ink-700 dark:text-ink-200">{product.rating}</span>
          </div>

          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-4xl font-black text-ink-900 dark:text-ink-50">
              {product.price.toLocaleString()}
            </span>
            <span className="text-base font-semibold text-ink-500">ETB</span>
            {product.originalPrice && (
              <>
                <span className="text-lg line-through text-ink-400">
                  {product.originalPrice.toLocaleString()}
                </span>
                <Badge variant="danger" size="sm">
                  Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </Badge>
              </>
            )}
          </div>

          <p className="text-ink-600 dark:text-ink-300 leading-relaxed mb-8 mt-4">
            {product.description}
          </p>

          {/* Stock */}
          <div className="mb-6">
            {isOutOfStock ? (
              <Badge variant="danger" size="lg" icon={null}>Out of stock</Badge>
            ) : product.stock < 5 ? (
              <Badge variant="warning" size="lg">Only {product.stock} left</Badge>
            ) : (
              <Badge variant="success" size="lg" icon={Check}>In stock</Badge>
            )}
          </div>

          {/* Quantity + Add */}
          {!isOutOfStock && (
            <div className="flex items-center gap-3 mb-4">
              <div className="inline-flex items-center rounded-2xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="h-12 w-12 flex items-center justify-center hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-bold tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="h-12 w-12 flex items-center justify-center hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button size="lg" fullWidth icon={ShoppingBag} onClick={handleAdd}>
                Add to cart
              </Button>
            </div>
          )}

          {!isOutOfStock && (
            <Button size="lg" fullWidth variant="secondary" onClick={handleBuyNow}>
              Buy it now
            </Button>
          )}

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { icon: Truck, label: 'Free delivery' },
              { icon: ShieldCheck, label: 'Secure pay' },
              { icon: RotateCcw, label: '30-day return' },
            ].map((t, i) => (
              <div key={i} className="flex flex-col items-center text-center p-3 rounded-2xl bg-ink-50 dark:bg-ink-800/50">
                <t.icon className="h-5 w-5 text-brand-600 mb-1.5" />
                <p className="text-[11px] font-semibold text-ink-700 dark:text-ink-200">{t.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-8">You might also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      {/* Product Reviews Section */}
      <ProductReviews productId={product.id} />
    </div>
  );
};

export default ProductDetails;
