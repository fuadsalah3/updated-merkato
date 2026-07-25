import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mail, Trash2, Loader, TrendingUp, Users } from 'lucide-react';
import Card, { CardBody } from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { fetchSubscribers, deleteSubscriber, fetchSubscriberStats } from '../../services/subscriberApi';
import { useToast } from '../ui/Toast';

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const Subscribers = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [stats, setStats] = useState({ totalSubscribers: 0, newSubscribers: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const toast = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subsData, statsData] = await Promise.all([
        fetchSubscribers(),
        fetchSubscriberStats(),
      ]);
      setSubscribers(subsData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load subscribers:', error);
      toast.error('Failed to load subscribers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, email) => {
    if (!confirm(`Remove ${email} from newsletter?`)) return;

    try {
      await deleteSubscriber(id);
      setSubscribers(subscribers.filter((s) => s._id !== id));
      setStats((prev) => ({ ...prev, totalSubscribers: prev.totalSubscribers - 1 }));
      toast.success('Subscriber removed');
    } catch (error) {
      console.error('Failed to delete subscriber:', error);
      toast.error('Failed to remove subscriber');
    }
  };

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 bg-bg min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Marketing</p>
        <h1 className="text-5xl font-black tracking-tighter">Newsletter Subscribers</h1>
        <p className="text-ink-500 mt-2">Manage your email list and send updates.</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <Card hover>
          <CardBody>
            <div className="flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-brand-500 to-pink-500 flex items-center justify-center text-white shadow-glow">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="text-sm text-ink-500 font-semibold mt-4">Total Subscribers</p>
            <p className="text-3xl font-black mt-1">{stats.totalSubscribers.toLocaleString()}</p>
          </CardBody>
        </Card>

        <Card hover>
          <CardBody>
            <div className="flex items-start justify-between">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-accent-500 flex items-center justify-center text-white shadow-glow">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <p className="text-sm text-ink-500 font-semibold mt-4">New (Last 30 days)</p>
            <p className="text-3xl font-black mt-1">{stats.newSubscribers.toLocaleString()}</p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <div className="p-5 border-b border-ink-200 dark:border-ink-800">
          <Input
            icon={Search}
            placeholder="Search by email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-ink-200 dark:border-ink-800">
              <tr>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Email</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Subscribed</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3" className="px-6 py-20 text-center">
                    <Loader className="h-8 w-8 animate-spin text-brand-500 mx-auto" />
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                <AnimatePresence>
                  {filtered.map((s, i) => (
                    <motion.tr
                      key={s._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-ink-200/50 dark:border-ink-800/50 hover:bg-ink-50 dark:hover:bg-ink-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                            <Mail className="h-4 w-4" />
                          </div>
                          <span className="font-semibold">{s.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-ink-500 text-sm">{formatDate(s.createdAt)}</td>
                      <td className="px-6 py-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(s._id, s.email)}
                          icon={Trash2}
                        >
                          Remove
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan="3" className="px-6 py-20 text-center text-ink-500">
                    {search ? 'No subscribers found matching your search' : 'No subscribers yet'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Subscribers;
