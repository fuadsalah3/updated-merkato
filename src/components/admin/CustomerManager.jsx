import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mail, ShoppingBag, Loader, Calendar, TrendingUp } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { fetchCustomers, fetchCustomer, deleteCustomer } from '../../services/customerApi';

const statusVariants = { VIP: 'brand', Active: 'success', New: 'accent' };
const avatarColors = [
  'from-brand-500 to-pink-500',
  'from-accent-500 to-brand-500',
  'from-emerald-500 to-accent-500',
  'from-amber-500 to-rose-500',
];

const getCustomerStatus = (orderCount, totalSpent) => {
  if (totalSpent >= 30000 || orderCount >= 10) return 'VIP';
  if (orderCount >= 3) return 'Active';
  return 'New';
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const CustomerManager = () => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await fetchCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewCustomer = async (customer) => {
    setSelected(customer);
    setDetailsLoading(true);
    try {
      const details = await fetchCustomer(customer.id);
      setSelectedDetails(details);
    } catch (error) {
      console.error('Failed to load customer details:', error);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDeleteCustomer = async (customerId) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    
    try {
      await deleteCustomer(customerId);
      setCustomers(customers.filter(c => c.id !== customerId));
      setSelected(null);
      setSelectedDetails(null);
    } catch (error) {
      console.error('Failed to delete customer:', error);
      alert('Failed to delete customer');
    }
  };

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 bg-bg min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">People</p>
        <h1 className="text-5xl font-black tracking-tighter">Customers</h1>
      </motion.div>

      <Card>
        <div className="p-5 border-b border-ink-200 dark:border-ink-800">
          <Input
            icon={Search}
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-ink-200 dark:border-ink-800">
              <tr>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Customer</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Email</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Orders</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Spent</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Status</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Joined</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <Loader className="h-8 w-8 animate-spin text-brand-500 mx-auto" />
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                <AnimatePresence>
                  {filtered.map((c, i) => {
                    const status = getCustomerStatus(c.orderCount, c.totalSpent);
                    return (
                      <motion.tr
                        key={c.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="border-b border-ink-200/50 dark:border-ink-800/50 hover:bg-ink-50 dark:hover:bg-ink-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white font-bold text-sm`}>
                              {c.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold">{c.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-ink-500 text-sm">{c.email}</td>
                        <td className="px-6 py-4 font-bold">{c.orderCount}</td>
                        <td className="px-6 py-4 font-bold">{c.totalSpent.toLocaleString()} ETB</td>
                        <td className="px-6 py-4"><Badge variant={statusVariants[status]} size="sm">{status}</Badge></td>
                        <td className="px-6 py-4 text-ink-500 text-sm">{formatDate(c.joinedAt)}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleViewCustomer(c)}
                            className="text-xs font-bold text-brand-600 hover:underline"
                          >
                            View
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center text-ink-500">
                    {search ? 'No customers found matching your search' : 'No customers yet'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!selected} onClose={() => { setSelected(null); setSelectedDetails(null); }} size="md">
        {selected && (
          <div className="p-7">
            {detailsLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader className="h-8 w-8 animate-spin text-brand-500" />
              </div>
            ) : selectedDetails ? (
              <>
                <div className="flex items-center gap-4 mb-6">
                  <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${avatarColors[0]} flex items-center justify-center text-white text-2xl font-black shadow-glow`}>
                    {selectedDetails.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">{selectedDetails.name}</h2>
                    <Badge variant={statusVariants[getCustomerStatus(selectedDetails.orderCount, selectedDetails.totalSpent)]} size="md">
                      {getCustomerStatus(selectedDetails.orderCount, selectedDetails.totalSpent)} customer
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-ink-50 dark:bg-ink-800/50">
                    <Mail className="h-4 w-4 text-ink-500" />
                    <span className="text-sm">{selectedDetails.email}</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-ink-50 dark:bg-ink-800/50">
                    <Calendar className="h-4 w-4 text-ink-500" />
                    <span className="text-sm">Joined {formatDate(selectedDetails.joinedAt)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="p-4 rounded-xl bg-ink-50 dark:bg-ink-800/50">
                    <p className="text-xs text-ink-500 font-semibold uppercase tracking-wider flex items-center gap-1">
                      <ShoppingBag className="h-3 w-3" /> Total orders
                    </p>
                    <p className="text-2xl font-black mt-1">{selectedDetails.orderCount}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-ink-50 dark:bg-ink-800/50">
                    <p className="text-xs text-ink-500 font-semibold uppercase tracking-wider flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> Lifetime spent
                    </p>
                    <p className="text-2xl font-black mt-1">{selectedDetails.totalSpent.toLocaleString()}</p>
                  </div>
                </div>

                {selectedDetails.orders && selectedDetails.orders.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-bold text-sm mb-3">Recent Orders</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {selectedDetails.orders.slice(0, 5).map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-ink-50 dark:bg-ink-800/50 text-sm">
                          <div>
                            <p className="font-mono font-bold text-xs">{order.orderId || order.id}</p>
                            <p className="text-xs text-ink-500">{formatDate(order.date)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{order.total.toLocaleString()} ETB</p>
                            <Badge variant={statusVariants.Active} size="sm">{order.status}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button 
                    fullWidth 
                    variant="danger" 
                    onClick={() => handleDeleteCustomer(selectedDetails.id)}
                  >
                    Delete Customer
                  </Button>
                  <Button 
                    fullWidth 
                    onClick={() => { setSelected(null); setSelectedDetails(null); }}
                  >
                    Close
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center text-ink-500 py-10">
                Failed to load customer details
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CustomerManager;
