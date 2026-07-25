import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { clsx } from '../../utils/cn';
import { useApp } from '../../store/AppContext';
import Badge from './Badge';
import { useToast } from './Toast';

const ProductCard = ({ product, index = 0, className = '' }) => {
  const { addToCart, wishlist, toggleWishlist } = useApp();
  const toast = useToast();
  const [imgError, setImgError] = useState(false);
  const isLiked = wishlist.includes(product.id);
  const isOutOfStock = product.stock === 0;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product);
    toast.cart(`Added ${product.name} to cart`);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    toast.info(isLiked ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      className={clsx('group relative', className)}
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-ink-900 border border-ink-200/60 dark:border-ink-800 shadow-card hover:shadow-card-hover transition-all duration-500">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-ink-100 to-ink-200 dark:from-ink-800 dark:to-ink-900">
            {!imgError ? (
              <motion.img
                src={product.image}
                alt={product.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-brand">
                <span className="text-white font-bold text-2xl">{product.name[0]}</span>
              </div>
            )}

            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.badge && (
                <Badge
                  variant={product.badge === 'Sold Out' ? 'sold' : product.badge === 'New' ? 'brand' : 'accent'}
                  size="sm"
                >
                  {product.badge}
                </Badge>
              )}
            </div>

            {/* Wishlist */}
            <button
              onClick={handleWishlist}
              className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 dark:bg-ink-900/90 backdrop-blur flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
              aria-label="Add to wishlist"
            >
              <Heart
                className={clsx('h-4 w-4 transition-colors', isLiked ? 'fill-rose-500 text-rose-500' : 'text-ink-600 dark:text-ink-300')}
              />
            </button>

            {/* Quick add */}
            {!isOutOfStock && (
              <motion.button
                onClick={handleAdd}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="absolute bottom-3 left-3 right-3 h-11 rounded-xl bg-white/95 dark:bg-ink-900/95 backdrop-blur text-ink-900 dark:text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:bg-gradient-brand hover:text-white"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to cart
              </motion.button>
            )}
          </div>

          {/* Content */}
          <div className="p-5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-xs font-semibold text-ink-500">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {product.rating}
              </div>
            </div>
            <h3 className="font-bold text-ink-900 dark:text-ink-50 line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {product.name}
            </h3>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-black text-ink-900 dark:text-ink-50">
                    {product.price.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-ink-500">ETB</span>
                </div>
                {product.originalPrice && (
                  <span className="text-xs line-through text-ink-400">
                    {product.originalPrice.toLocaleString()} ETB
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
