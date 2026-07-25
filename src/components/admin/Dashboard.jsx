import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  TrendingUp, ShoppingBag, Users, DollarSign, ArrowUpRight, ArrowDownRight,
  Package, Eye, Sparkles, Activity, Loader
} from 'lucide-react';
import Card, { CardBody } from '../ui/Card';
import Badge from '../ui/Badge';
import { StaggerContainer, StaggerItem, FadeIn } from '../ui/MotionWrap';
import { fetchReports } from '../../services/reportApi';
import { fetchOrders } from '../../services/orderApi';

const statusVariants = { Pending: 'warning', Processing: 'brand', Shipped: 'accent', Delivered: 'success' };

const formatTimeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

function AnimatedNumber({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = parseInt(value.replace(/,/g, ''));
    const duration = 800;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setN(Math.floor(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value]);
  return <span>{n.toLocaleString()}</span>;
}

const Sparkline = ({ data, color = '#a855f7' }) => (
  <svg viewBox="0 0 100 30" className="w-full h-8" preserveAspectRatio="none">
    <defs>
      <linearGradient id={`g-${color}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity="0.4" />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`M0,${30 - data[0]} L${100 / (data.length - 1)},${30 - data[0]} ${data.map((v, i) => `L${(100 / (data.length - 1)) * i},${30 - v}`).join(' ')} L100,30 L0,30 Z`} fill={`url(#g-${color})`} />
    <path d={`M0,${30 - data[0]} ${data.map((v, i) => `L${(100 / (data.length - 1)) * i},${30 - v}`).join(' ')}`} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

const Dashboard = () => {
  const [metrics, setMetrics] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const data = await fetchReports();
        setMetrics(data.metrics || []);
        // Calculate top products from available data if needed
      } catch (error) {
        console.error('Failed to load reports:', error);
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const orders = await fetchOrders();
        // Get the 5 most recent orders
        const recent = orders
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 5)
          .map(order => ({
            id: order.id,
            customer: order.customer?.name || 'Guest',
            total: order.total,
            status: order.status,
            time: formatTimeAgo(order.date),
          }));
        setRecentOrders(recent);
      } catch (error) {
        console.error('Failed to load orders:', error);
      } finally {
        setOrdersLoading(false);
      }
    };
    loadOrders();
  }, []);

  return (
    <div className="p-8 bg-bg min-h-screen">
      {/* Header */}
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Overview</p>
            <h1 className="text-5xl font-black tracking-tighter">Dashboard</h1>
            <p className="text-ink-500 mt-2">Welcome back. Here's what's happening today.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-sm font-bold">
            <Activity className="h-3.5 w-3.5" /> All systems operational
          </div>
        </div>
      </FadeIn>

      {/* Stats */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10" staggerChildren={0.08}>
        {loading ? (
          <div className="col-span-4 flex items-center justify-center py-20">
            <Loader className="h-8 w-8 animate-spin text-brand-500" />
          </div>
        ) : metrics.length > 0 ? (
          metrics.map((s) => {
            const IconComponent = {
              DollarSign,
              ShoppingBag,
              Users,
              TrendingUp,
            }[s.icon] || DollarSign;
            
            const trend = s.change?.startsWith('+') ? 'up' : 'down';
            
            return (
              <StaggerItem key={s.title}>
                <Card hover>
                  <CardBody>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-glow`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <Badge variant={trend === 'up' ? 'success' : 'danger'} size="sm">
                        <span className="flex items-center gap-0.5">
                          {trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                          {s.change}
                        </span>
                      </Badge>
                    </div>
                    <p className="text-sm text-ink-500 font-semibold">{s.title}</p>
                    <p className="text-3xl font-black mt-1">
                      <AnimatedNumber value={s.value} />
                    </p>
                    <div className="mt-3">
                      <Sparkline
                        data={[10, 18, 12, 22, 16, 28, 24, 32]}
                        color={trend === 'up' ? '#10b981' : '#f43f5e'}
                      />
                    </div>
                  </CardBody>
                </Card>
              </StaggerItem>
            );
          })
        ) : (
          <div className="col-span-4 text-center text-ink-500 py-10">
            No metrics data available
          </div>
        )}
      </StaggerContainer>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent orders */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between p-6 pb-3">
              <div>
                <h2 className="text-xl font-black tracking-tight">Recent orders</h2>
                <p className="text-sm text-ink-500">Latest 5 orders</p>
              </div>
              <Link to="/admin/orders" className="text-sm font-bold text-brand-600 hover:underline">View all</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-y border-ink-200 dark:border-ink-800">
                  <tr>
                    <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Order</th>
                    <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Customer</th>
                    <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Total</th>
                    <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Status</th>
                    <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersLoading ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center">
                        <Loader className="h-6 w-6 animate-spin text-brand-500 mx-auto" />
                      </td>
                    </tr>
                  ) : recentOrders.length > 0 ? (
                    recentOrders.map((o, i) => (
                      <motion.tr
                        key={o.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b border-ink-200/50 dark:border-ink-800/50 hover:bg-ink-50 dark:hover:bg-ink-800/30 transition-colors"
                      >
                        <td className="px-6 py-4 font-mono text-sm font-bold">{o.id}</td>
                        <td className="px-6 py-4">{o.customer}</td>
                        <td className="px-6 py-4 font-bold">{o.total.toLocaleString()} ETB</td>
                        <td className="px-6 py-4"><Badge variant={statusVariants[o.status]} size="sm">{o.status}</Badge></td>
                        <td className="px-6 py-4 text-ink-500 text-sm">{o.time}</td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-ink-500">
                        No orders yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Top products / Quick actions */}
        <div className="space-y-5">
          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Top products</h3>
                <Sparkles className="h-4 w-4 text-brand-500" />
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Aurora Headphones', sales: 142, change: 12 },
                  { name: 'Stride Runner Pro', sales: 98, change: 8 },
                  { name: 'Solace Pour-Over', sales: 76, change: 15 },
                ].map((p, i) => (
                  <div key={p.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-gradient-brand text-white text-xs font-black flex items-center justify-center">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-bold line-clamp-1">{p.name}</p>
                        <p className="text-xs text-ink-500">{p.sales} sold</p>
                      </div>
                    </div>
                    <Badge variant="success" size="sm">+{p.change}%</Badge>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card className="bg-gradient-brand text-white border-0">
            <CardBody>
              <h3 className="font-bold text-lg mb-1">Quick actions</h3>
              <p className="text-white/80 text-sm mb-4">Manage your store</p>
              <div className="space-y-2">
                {[
                  { to: '/admin/products', label: 'Manage products', icon: Package },
                  { to: '/admin/orders', label: 'View all orders', icon: ShoppingBag },
                  { to: '/admin/inventory', label: 'Check inventory', icon: Eye },
                ].map((a, i) => (
                  <Link
                    key={i}
                    to={a.to}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm font-semibold"
                  >
                    <a.icon className="h-4 w-4" />
                    {a.label}
                    <ArrowUpRight className="h-3.5 w-3.5 ml-auto" />
                  </Link>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
