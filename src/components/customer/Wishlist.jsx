import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import ProductCard from '../ui/ProductCard';

const Wishlist = () => {
  const { products, wishlist, toggleWishlist } = useApp();
  const likedProducts = products.filter(p => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">Saved</p>
        <h1 className="text-5xl sm:text-6xl font-black tracking-tighter">Your Wishlist</h1>
        <p className="text-ink-500 mt-2">{likedProducts.length} {likedProducts.length === 1 ? 'item' : 'items'} saved</p>
      </motion.div>

      {likedProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-16 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-16 w-16 rounded-2xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4"
          >
            <Heart className="h-8 w-8 text-rose-500" />
          </motion.div>
          <h2 className="text-2xl font-black mb-2">Your wishlist is empty</h2>
          <p className="text-ink-500 mb-6">Save your favorite products by tapping the heart icon.</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-brand text-white font-bold shadow-glow hover:shadow-lg transition-shadow"
          >
            <ShoppingBag className="h-4 w-4" /> Browse products
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {likedProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
