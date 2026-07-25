import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X, ShoppingBag } from 'lucide-react';

const ToastContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  cart: ShoppingBag,
};

const colors = {
  success: 'from-emerald-500 to-emerald-600',
  error: 'from-rose-500 to-rose-600',
  info: 'from-brand-500 to-brand-600',
  cart: 'from-brand-500 to-pink-500',
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, options = {}) => {
    const id = Date.now() + Math.random();
    const { type = 'info', duration = 3000 } = options;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const value = {
    success: (msg, opts) => toast(msg, { ...opts, type: 'success' }),
    error: (msg, opts) => toast(msg, { ...opts, type: 'error' }),
    info: (msg, opts) => toast(msg, { ...opts, type: 'info' }),
    cart: (msg, opts) => toast(msg, { ...opts, type: 'cart' }),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-20 right-4 z-[200] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => {
            const Icon = icons[t.type] || Info;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 100, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 100, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="pointer-events-auto flex items-center gap-3 px-4 py-3 min-w-[280px] max-w-sm bg-white dark:bg-ink-900 rounded-2xl shadow-card-hover border border-ink-200 dark:border-ink-800"
              >
                <div className={`flex-shrink-0 h-9 w-9 rounded-full bg-gradient-to-br ${colors[t.type]} flex items-center justify-center text-white shadow-glow`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="flex-1 text-sm font-medium text-ink-900 dark:text-ink-50">{t.message}</p>
                <button
                  onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
                  className="text-ink-400 hover:text-ink-900 dark:hover:text-ink-50 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
