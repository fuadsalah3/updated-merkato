import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, AlertTriangle, CheckCircle2, Search, RefreshCw } from 'lucide-react';
import Card, { CardBody } from '../ui/Card';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import { useApp } from '../../store/AppContext';
import { useToast } from '../ui/Toast';
import api from '../../services/api';

const Inventory = () => {
  const { products } = useApp();
  const toast = useToast();
  const [edits, setEdits] = useState({});
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState({});

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const totalUnits = products.reduce((s, p) => s + p.stock, 0);
  const lowStock = products.filter(p => p.stock < 5 && p.stock > 0).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  const updateStock = async (id) => {
    const newStock = edits[id];
    if (newStock == null || newStock < 0) {
      toast.error('Please enter a valid stock value');
      return;
    }
    setSaving(prev => ({ ...prev, [id]: true }));
    try {
      await api.patch(`/products/${id}/stock`, { stock: newStock });
      toast.success('Stock updated in database');
      setEdits(prev => ({ ...prev, [id]: undefined }));
      window.location.reload();
    } catch {
      toast.error('Failed to update stock');
    } finally {
      setSaving(prev => ({ ...prev, [id]: false }));
    }
  };

  return (
    <div className="p-8 bg-bg min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Stock</p>
        <h1 className="text-5xl font-black tracking-tighter">Inventory</h1>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total units', value: totalUnits, icon: Package, color: 'from-brand-500 to-pink-500' },
          { label: 'Low stock', value: lowStock, icon: AlertTriangle, color: 'from-amber-500 to-rose-500' },
          { label: 'Out of stock', value: outOfStock, icon: AlertTriangle, color: 'from-rose-500 to-rose-600' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card>
              <CardBody className="flex items-center gap-4">
                <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-glow`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-ink-500 font-semibold">{s.label}</p>
                  <p className="text-3xl font-black">{s.value}</p>
                </div>
              </CardBody>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card>
        <div className="p-5 border-b border-ink-200 dark:border-ink-800 flex flex-wrap gap-3 items-center justify-between">
          <h2 className="font-bold text-lg">Stock levels</h2>
          <Input
            icon={Search}
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-ink-200 dark:border-ink-800">
              <tr>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Product</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Category</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Stock</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Status</th>
                <th className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink-500">Update</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-ink-200/50 dark:border-ink-800/50 hover:bg-ink-50 dark:hover:bg-ink-800/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-ink-100">
                        <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                      </div>
                      <span className="font-bold">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-ink-500">{p.category}</td>
                  <td className="px-6 py-4 font-bold">{p.stock}</td>
                  <td className="px-6 py-4">
                    {p.stock === 0 ? (
                      <Badge variant="danger" size="sm">Out of stock</Badge>
                    ) : p.stock < 5 ? (
                      <Badge variant="warning" size="sm">Low stock</Badge>
                    ) : (
                      <Badge variant="success" size="sm" icon={CheckCircle2}>In stock</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        value={edits[p.id] ?? p.stock}
                        onChange={(e) => setEdits({ ...edits, [p.id]: parseInt(e.target.value) || 0 })}
                        className="w-20 h-9 px-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                      <button
                        onClick={() => updateStock(p.id)}
                        disabled={saving[p.id]}
                        className="h-9 px-3 rounded-lg bg-gradient-brand text-white text-xs font-bold hover:shadow-glow transition-shadow disabled:opacity-50 flex items-center gap-1"
                      >
                        {saving[p.id] ? <RefreshCw className="h-3 w-3 animate-spin" /> : null}
                        Save
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Inventory;
