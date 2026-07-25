import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight, Tag, Truck, ShieldCheck } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import Stepper from '../ui/Stepper';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';

const ShoppingCart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, cartCount } = useApp();
  const navigate = useNavigate();
  const toast = useToast();
  const shipping = cartTotal > 2000 ? 0 : 150;
  const grandTotal = cartTotal + shipping;

  if (cartCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 px-4">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="h-28 w-28 rounded-3xl bg-gradient-brand flex items-center justify-center shadow-glow"
        >
          <ShoppingBag className="h-14 w-14 text-white" />
        </motion.div>
        <h2 className="text-4xl font-black tracking-tight">Your cart is empty</h2>
        <p className="text-ink-500 max-w-md text-center">Add some products to your cart and they will appear here.</p>
        <Button size="lg" onClick={() => navigate('/products')} iconRight={ArrowRight}>
          Discover products
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-5xl sm:text-6xl font-black tracking-tighter">Cart</h1>
        <p className="text-ink-500 mt-2">{cartCount} {cartCount === 1 ? 'item' : 'items'} ready for checkout</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence mode="popLayout">
            {cartItems.map(item => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 100, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800"
              >
                <Link to={`/product/${item.id}`} className="h-28 w-28 sm:h-32 sm:w-32 rounded-2xl overflow-hidden bg-ink-100 dark:bg-ink-800 flex-shrink-0">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover hover:scale-110 transition-transform duration-500" />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/product/${item.id}`} className="font-bold text-ink-900 dark:text-ink-50 line-clamp-1 hover:text-brand-600 transition-colors">
                        {item.name}
                      </Link>
                      <p className="text-sm text-ink-500 mt-0.5">{item.category}</p>
                    </div>
                    <p className="font-black text-lg whitespace-nowrap">
                      {(item.price * item.quantity).toLocaleString()} <span className="text-xs font-semibold text-ink-500">ETB</span>
                    </p>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <Stepper
                      value={item.quantity}
                      onChange={(q) => updateQuantity(item.id, q)}
                    />
                    <button
                      onClick={() => { removeFromCart(item.id); toast.info(`Removed ${item.name}`); }}
                      className="text-sm font-semibold text-ink-500 hover:text-rose-500 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:sticky lg:top-24 h-fit"
        >
          <div className="p-6 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 space-y-5">
            <h2 className="font-bold text-xl">Order summary</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span className="font-semibold text-ink-900 dark:text-ink-50">{cartTotal.toLocaleString()} ETB</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Delivery</span>
                <span className={`font-semibold ${shipping === 0 ? 'text-emerald-500' : 'text-ink-900 dark:text-ink-50'}`}>
                  {shipping === 0 ? 'Free' : `${shipping} ETB`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-ink-500 flex items-center gap-1.5">
                  <Tag className="h-3 w-3" /> Add {(2000 - cartTotal).toLocaleString()} ETB more for free delivery
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-ink-200 dark:border-ink-800 flex justify-between items-baseline">
              <span className="font-bold">Total</span>
              <span className="text-2xl font-black">
                {grandTotal.toLocaleString()} <span className="text-sm font-semibold text-ink-500">ETB</span>
              </span>
            </div>

            <Button fullWidth size="lg" onClick={() => navigate('/checkout')} iconRight={ArrowRight}>
              Proceed to checkout
            </Button>

            <div className="flex items-center gap-2 text-xs text-ink-500 justify-center">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure encrypted checkout
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
};

export default ShoppingCart;
