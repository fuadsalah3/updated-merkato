import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import { useApp } from '../../store/AppContext';
import { useToast } from '../ui/Toast';

const statusOptions = ['Pending', 'Processing', 'Shipped', 'Delivered'];
const statusVariants = { Pending: 'warning', Processing: 'brand', Shipped: 'accent', Delivered: 'success' };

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

const OrderManager = () => {
  const { orders, updateOrderStatus } = useApp();
  const toast = useToast();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);

  const handleStatus = (id, newStatus) => {
    updateOrderStatus(id, newStatus);
    toast.success(`Order ${id} → ${newStatus}`);
  };

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'All' || o.status === filter;
    const customerName = o.customer?.name || '';
    const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || customerName.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="p-8 bg-bg min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Manage</p>
        <h1 className="text-5xl font-black tracking-tighter">Orders</h1>
      </motion.div>

      <Card>
        <div className="p-5 border-b border-ink-200 dark:border-ink-800 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {['All', ...statusOptions].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${
                  filter === s
                    ? 'bg-gradient-brand text-white shadow-glow'
                    : 'bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-200 dark:hover:bg-ink-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <Input
            icon={Search}
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-ink-200 dark:border-ink-800">
              <tr>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Order</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Customer</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Items</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Total</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Status</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o, i) => (
                <React.Fragment key={o.id}>
                  <motion.tr
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-b border-ink-200/50 dark:border-ink-800/50 hover:bg-ink-50 dark:hover:bg-ink-800/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setExpandedOrder(expandedOrder === o.id ? null : o.id)}
                          className="h-8 w-8 rounded-lg bg-ink-100 dark:bg-ink-800 hover:bg-brand-100 dark:hover:bg-brand-900 flex items-center justify-center transition-colors"
                        >
                          {expandedOrder === o.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                        <div>
                          <p className="font-mono font-bold text-sm">{o.id}</p>
                          <p className="text-xs text-ink-500">{timeAgo(o.date)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">{o.customer?.name || 'Unknown'}</p>
                      <p className="text-xs text-ink-500">{o.customer?.email || ''}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">{o.items?.length || 0} items</p>
                      <p className="text-xs text-ink-500">
                        {o.items?.reduce((sum, item) => sum + (item.quantity || 0), 0)} units
                      </p>
                    </td>
                    <td className="px-6 py-4 font-bold">{o.total.toLocaleString()} ETB</td>
                    <td className="px-6 py-4"><Badge variant={statusVariants[o.status]} size="md">{o.status}</Badge></td>
                    <td className="px-6 py-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatus(o.id, e.target.value)}
                        className="h-9 px-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm font-semibold focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      >
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </motion.tr>
                  
                  {/* Expanded Row - Order Items */}
                  <AnimatePresence>
                    {expandedOrder === o.id && (
                      <motion.tr
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-ink-50 dark:bg-ink-900/50"
                      >
                        <td colSpan="6" className="px-6 py-4">
                          <div className="space-y-3">
                            <p className="text-xs font-bold uppercase tracking-widest text-ink-500 mb-3">
                              Order Items
                            </p>
                            {o.items?.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-4 p-3 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800"
                              >
                                {/* Product Image */}
                                <div className="h-16 w-16 rounded-lg overflow-hidden bg-ink-100 dark:bg-ink-800 flex-shrink-0">
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="h-full w-full object-cover"
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'flex';
                                      }}
                                    />
                                  ) : null}
                                  <div
                                    className="h-full w-full items-center justify-center bg-gradient-brand text-white font-bold text-xl"
                                    style={{ display: item.image ? 'none' : 'flex' }}
                                  >
                                    {item.name?.[0] || '?'}
                                  </div>
                                </div>
                                
                                {/* Product Info */}
                                <div className="flex-1 min-w-0">
                                  <p className="font-bold text-sm line-clamp-1">{item.name || 'Unknown Product'}</p>
                                  <p className="text-xs text-ink-500 mt-1">
                                    {item.price?.toLocaleString() || 0} ETB × {item.quantity || 1}
                                  </p>
                                </div>
                                
                                {/* Item Total */}
                                <div className="text-right">
                                  <p className="font-black text-lg">
                                    {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                                  </p>
                                  <p className="text-xs text-ink-500">ETB</p>
                                </div>
                              </div>
                            ))}
                            
                            {/* Order Summary */}
                            <div className="mt-4 pt-4 border-t border-ink-200 dark:border-ink-800">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-ink-500">Delivery Address:</span>
                                <span className="text-sm font-semibold">
                                  {o.customer?.address || 'Not provided'}, {o.customer?.city || ''}
                                </span>
                              </div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-ink-500">Phone:</span>
                                <span className="text-sm font-semibold">{o.customer?.phone || 'Not provided'}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-ink-500">Payment Method:</span>
                                <span className="text-sm font-semibold">{o.paymentMethod || 'Not specified'}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <Filter className="h-10 w-10 text-ink-300 mx-auto mb-2" />
              <p className="font-bold text-ink-500">No orders match your filters.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default OrderManager;
