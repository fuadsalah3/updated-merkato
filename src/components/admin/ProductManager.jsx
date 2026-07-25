import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit3, Image as ImageIcon, Tag, DollarSign, Layers, Search } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input, { Textarea } from '../ui/Input';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import { useApp } from '../../store/AppContext';
import { useToast } from '../ui/Toast';

const empty = { name: '', category: 'Clothes', price: '', stock: '', description: '', image: '' };

const ProductManager = () => {
  const { products, addProduct, updateProduct, deleteProduct, searchProducts } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(empty);
  const [editForm, setEditForm] = useState(empty);
  const [search, setSearch] = useState('');

  const handleSearch = (e) => {
    const v = e.target.value;
    setSearch(v);
    searchProducts(v);
  };

  const add = async () => {
    if (!form.name || !form.price) {
      toast.error('Name and price are required');
      return;
    }
    try {
      await addProduct({
        ...form,
        image: form.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80',
      });
      setForm(empty);
      setOpen(false);
      toast.success('Product added');
    } catch {
      toast.error('Failed to add product');
    }
  };

  const remove = async (id) => {
    try {
      await deleteProduct(id);
      toast.info('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const openEdit = (p) => {
    setEditTarget(p);
    setEditForm({
      name: p.name,
      category: p.category,
      price: p.price.toString(),
      stock: p.stock.toString(),
      description: p.description,
      image: p.image,
    });
    setEditOpen(true);
  };

  const saveEdit = async () => {
    if (!editForm.name || !editForm.price) {
      toast.error('Name and price are required');
      return;
    }
    try {
      await updateProduct(editTarget.id, editForm);
      toast.success('Product updated');
      setEditOpen(false);
    } catch {
      toast.error('Failed to update product');
    }
  };

  return (
    <div className="p-8 bg-bg min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Catalog</p>
          <h1 className="text-5xl font-black tracking-tighter">Products</h1>
        </div>
        <Button icon={Plus} onClick={() => setOpen(true)}>Add product</Button>
      </motion.div>

      <div className="mb-6">
        <Input
          icon={Search}
          placeholder="Search products from API..."
          value={search}
          onChange={handleSearch}
          className="w-full sm:w-96"
        />
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
          <AnimatePresence mode="popLayout">
            {products.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.03 }}
                className="group relative rounded-2xl overflow-hidden bg-ink-50 dark:bg-ink-800/40 border border-ink-200 dark:border-ink-800"
              >
                <div className="aspect-square overflow-hidden bg-ink-100">
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
                <div className="p-4">
                  <Badge variant="brand" size="sm" className="mb-2">{p.category}</Badge>
                  <h3 className="font-bold line-clamp-1">{p.name}</h3>
                  <div className="flex items-baseline justify-between mt-2">
                    <p className="font-black text-lg">{p.price.toLocaleString()} <span className="text-xs font-semibold text-ink-500">ETB</span></p>
                    <p className="text-xs text-ink-500">Stock: {p.stock}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => openEdit(p)} className="flex-1 h-8 rounded-lg bg-ink-100 dark:bg-ink-800 hover:bg-brand-500 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors">
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button onClick={() => remove(p.id)} className="flex-1 h-8 rounded-lg bg-ink-100 dark:bg-ink-800 hover:bg-rose-500 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors">
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} size="lg">
        <div className="p-7">
          <h2 className="text-2xl font-black tracking-tight mb-1">Add new product</h2>
          <p className="text-sm text-ink-500 mb-6">Fill in the details below.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Name *"
              icon={Tag}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Product name"
              className="md:col-span-2"
            />
            <div>
              <label className="block text-sm font-semibold text-ink-700 dark:text-ink-200 mb-2">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
              >
                <option>Clothes</option>
                <option>Shoes</option>
                <option>Electronics</option>
                <option>Furniture</option>
                <option>Miscellaneous</option>
              </select>
            </div>
            <Input
              label="Price *"
              type="number"
              icon={DollarSign}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="0"
            />
            <Input
              label="Stock"
              type="number"
              icon={Layers}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="0"
            />
            <Input
              label="Image URL"
              icon={ImageIcon}
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
            />
            <Textarea
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Tell customers about this product..."
              className="md:col-span-2"
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={add}>Add product</Button>
          </div>
        </div>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} size="lg">
        <div className="p-7">
          <h2 className="text-2xl font-black tracking-tight mb-1">Edit product</h2>
          <p className="text-sm text-ink-500 mb-6">Update the product details.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Name *"
              icon={Tag}
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              placeholder="Product name"
              className="md:col-span-2"
            />
            <div>
              <label className="block text-sm font-semibold text-ink-700 dark:text-ink-200 mb-2">Category</label>
              <select
                value={editForm.category}
                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
              >
                <option>Clothes</option>
                <option>Shoes</option>
                <option>Electronics</option>
                <option>Furniture</option>
                <option>Miscellaneous</option>
              </select>
            </div>
            <Input
              label="Price *"
              type="number"
              icon={DollarSign}
              value={editForm.price}
              onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
              placeholder="0"
            />
            <Input
              label="Stock"
              type="number"
              icon={Layers}
              value={editForm.stock}
              onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
              placeholder="0"
            />
            <Input
              label="Image URL"
              icon={ImageIcon}
              value={editForm.image}
              onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
              placeholder="https://..."
            />
            <Textarea
              label="Description"
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              placeholder="Tell customers about this product..."
              className="md:col-span-2"
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveEdit}>Save changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProductManager;
