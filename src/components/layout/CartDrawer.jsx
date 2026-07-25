import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import Stepper from '../ui/Stepper';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';

const CartDrawer = ({ open, onClose }) => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useApp();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleRemove = (id, name) => {
    removeFromCart(id);
    toast.info(`Removed ${name}`);
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-md"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute top-0 right-0 bottom-0 w-full max-w-md bg-white dark:bg-ink-900 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-ink-200 dark:border-ink-800">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-ink-900 dark:text-ink-50">Your Cart</h2>
                  <p className="text-xs text-ink-500">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-3">
              <AnimatePresence mode="popLayout">
                {cartItems.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full text-center py-16"
                  >
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="h-20 w-20 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center mb-4"
                    >
                      <ShoppingBag className="h-10 w-10 text-ink-400" />
                    </motion.div>
                    <h3 className="font-bold text-ink-900 dark:text-ink-50 mb-1">Your cart is empty</h3>
                    <p className="text-sm text-ink-500 mb-6">Add some products to get started.</p>
                    <Button onClick={() => { onClose(); navigate('/products'); }} icon={ArrowRight}>
                      Browse Products
                    </Button>
                  </motion.div>
                ) : (
                  cartItems.map(item => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 60, height: 0, marginTop: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="flex gap-3 p-3 rounded-2xl bg-ink-50 dark:bg-ink-800/50 border border-ink-200/60 dark:border-ink-700/60"
                    >
                      <div className="h-20 w-20 rounded-xl overflow-hidden bg-ink-200 dark:bg-ink-700 flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-ink-900 dark:text-ink-50 line-clamp-1">{item.name}</h4>
                        <p className="text-xs text-ink-500 mt-0.5">{item.price.toLocaleString()} ETB</p>
                        <div className="mt-2 flex items-center justify-between">
                          <Stepper
                            value={item.quantity}
                            onChange={(q) => updateQuantity(item.id, q)}
                            size="sm"
                          />
                          <button
                            onClick={() => handleRemove(item.id, item.name)}
                            className="h-8 w-8 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 text-ink-500 flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="p-5 border-t border-ink-200 dark:border-ink-800 space-y-3 bg-white dark:bg-ink-900"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm text-ink-500">
                    <span>Subtotal</span>
                    <span>{cartTotal.toLocaleString()} ETB</span>
                  </div>
                  <div className="flex justify-between text-sm text-ink-500">
                    <span>Delivery</span>
                    <span className="text-emerald-500 font-semibold">Free</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg text-ink-900 dark:text-ink-50 pt-2 border-t border-ink-200 dark:border-ink-800">
                    <span>Total</span>
                    <span>{cartTotal.toLocaleString()} ETB</span>
                  </div>
                </div>
                <Button fullWidth size="lg" onClick={handleCheckout} iconRight={ArrowRight}>
                  Checkout
                </Button>
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="block text-center text-sm font-semibold text-ink-500 hover:text-brand-600 transition-colors"
                >
                  View full cart
                </Link>
              </motion.div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
