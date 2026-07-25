import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Package, Truck, MapPin, Clock, Sparkles, ArrowRight, ChevronRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { calculateDeliveryWindow } from '../../utils/DeliveryEngine';
import { clsx } from '../../utils/cn';
import DeliveryMap from './DeliveryMap';

const steps = [
  { id: 'Pending', label: 'Order placed', desc: 'We received your order', icon: Package },
  { id: 'Processing', label: 'Processing', desc: 'Preparing your items', icon: Sparkles },
  { id: 'Shipped', label: 'Shipped', desc: 'On the way to you', icon: Truck },
  { id: 'Delivered', label: 'Delivered', desc: 'Enjoy your order!', icon: MapPin },
];

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day ago`;
};

const OrderTracking = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { orders, user } = useApp();
  const orderId = searchParams.get('order');
  const order = orders.find(o => o.id === orderId);

  const userOrders = user
    ? orders.filter(o => o.customer?.email === user.email).sort((a, b) => new Date(b.date) - new Date(a.date))
    : [];

  if (orderId && order) {
    const currentStatus = order.status;
    const activeIndex = steps.findIndex(s => s.id === currentStatus);
    const eta = calculateDeliveryWindow(order.date);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => navigate('/track')}
          className="text-sm font-semibold text-brand-600 hover:text-brand-500 mb-6 inline-flex items-center gap-1"
        >
          <ChevronRight className="h-4 w-4 rotate-180" /> Back to orders
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-ink-900 to-ink-800 dark:from-ink-800 dark:to-ink-900 text-white mb-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white/60">Order</p>
              <h2 className="text-2xl sm:text-3xl font-black mt-1">{order.id}</h2>
              <p className="text-white/70 mt-1 text-sm">
                {order.items.length} {order.items.length === 1 ? 'item' : 'items'} &middot; {order.total.toLocaleString()} ETB
              </p>
            </div>
            <div className="px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-bold border border-emerald-500/30">
              {order.status}
            </div>
          </div>
          {eta && (
            <div className="mt-6 flex items-center gap-2 text-white/80">
              <Truck className="h-4 w-4" />
              <span className="text-sm">Estimated delivery: <span className="font-bold text-white">{eta}</span></span>
            </div>
          )}
        </motion.div>

        <div className="p-6 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 mb-6">
          <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-500" />
            Delivery Location
          </h3>
          <DeliveryMap address={order.customer?.address} city={order.customer?.city} />
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {steps.map((s, i) => {
              const isActive = i === activeIndex;
              const isDone = i < activeIndex;
              return (
                <div key={s.id} className="relative">
                  {i < steps.length - 1 && (
                    <div className="hidden sm:block absolute top-6 left-[60%] w-full h-0.5">
                      <div className="h-full bg-ink-200 dark:bg-ink-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: i < activeIndex ? '100%' : 0 }}
                          transition={{ duration: 0.6, delay: 0.2 }}
                          className="h-full bg-gradient-brand"
                        />
                      </div>
                    </div>
                  )}
                  <div className="relative flex flex-col items-center text-center">
                    <motion.div
                      initial={false}
                      animate={{
                        scale: isActive ? 1.1 : 1,
                        backgroundColor: isDone || isActive ? 'rgb(168,85,247)' : 'rgb(229,229,238)',
                      }}
                      className={clsx(
                        'relative z-10 h-12 w-12 rounded-2xl flex items-center justify-center transition-colors',
                        (isDone || isActive) ? 'text-white shadow-glow' : 'text-ink-400'
                      )}
                    >
                      {isDone ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                      {isActive && (
                        <motion.div
                          className="absolute inset-0 rounded-2xl bg-brand-500"
                          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      )}
                    </motion.div>
                    <h3 className={clsx('font-bold mt-3', (isDone || isActive) ? 'text-ink-900 dark:text-ink-50' : 'text-ink-400')}>
                      {s.label}
                    </h3>
                    <p className="text-xs text-ink-500 mt-0.5">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800">
          <h3 className="font-bold text-lg mb-4">Items in this order</h3>
          <div className="space-y-3">
            {order.items.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-xl overflow-hidden bg-ink-100 flex-shrink-0">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm line-clamp-1">{item.name}</p>
                  <p className="text-xs text-ink-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-bold text-sm">{(item.price * item.quantity).toLocaleString()} ETB</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-5xl sm:text-6xl font-black tracking-tighter">Track order</h1>
        <p className="text-ink-500 mt-2">Real-time updates on your packages.</p>
      </motion.div>

      {userOrders.length > 0 ? (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {userOrders.map((o, i) => (
              <motion.div
                key={o.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/track?order=${o.id}`}
                  className="block p-5 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 hover:shadow-card-hover hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-ink-500">Order</p>
                      <p className="font-mono font-bold">{o.id}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={clsx(
                        'px-3 py-1 rounded-full text-xs font-bold',
                        o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                        o.status === 'Shipped' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                        o.status === 'Processing' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' :
                        'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200'
                      )}>
                        {o.status}
                      </span>
                      <ChevronRight className="h-5 w-5 text-ink-400" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-500">
                      {o.items.length} {o.items.length === 1 ? 'item' : 'items'} &middot; {o.total.toLocaleString()} ETB
                    </span>
                    <span className="text-ink-400">{timeAgo(o.date)}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-8 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-center"
        >
          <Clock className="h-12 w-12 text-ink-300 mx-auto mb-3" />
          <h2 className="text-2xl font-black mb-2">No orders yet</h2>
          <p className="text-ink-500 mb-6">Place an order to see its tracking info here.</p>
          <Link to="/products" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-brand text-white font-bold shadow-glow hover:shadow-lg transition-shadow">
            Start shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      )}

      {orderId && !order && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-8 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-center mt-6"
        >
          <h2 className="text-2xl font-black mb-2">Order not found</h2>
          <p className="text-ink-500">We couldn't find an order with that ID.</p>
        </motion.div>
      )}
    </div>
  );
};

export default OrderTracking;
