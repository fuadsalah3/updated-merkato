import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import Badge from '../ui/Badge';

const SUGGESTIONS = ['Headphones', 'Watch', 'Lamp', 'Bag', 'Coffee', 'Keyboard'];

const ProductSearch = () => {
  const { products } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  const trending = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 4), [products]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-5xl sm:text-6xl font-black tracking-tighter mb-3">Search</h1>
        <p className="text-ink-500">Find exactly what you're looking for.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative mb-10"
      >
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-400" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products, categories, brands..."
          className="w-full h-16 pl-14 pr-14 rounded-2xl bg-white dark:bg-ink-900 border-2 border-ink-200 dark:border-ink-700 text-lg outline-none focus:border-brand-500 focus:shadow-[0_0_0_4px_rgba(168,85,247,0.12)] transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </motion.div>

      {!query && (
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-ink-500 mb-3">Try</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="px-4 py-2 rounded-full bg-ink-100 dark:bg-ink-800 hover:bg-brand-500 hover:text-white text-sm font-semibold text-ink-700 dark:text-ink-200 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {query && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="text-sm text-ink-500 mb-4">
              {results.length} {results.length === 1 ? 'result' : 'results'} for "<span className="font-bold text-ink-900 dark:text-ink-50">{query}</span>"
            </p>
            <div className="space-y-3">
              {results.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-2xl font-black mb-2">No results</p>
                  <p className="text-ink-500">Try a different search term.</p>
                </div>
              ) : (
                results.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link
                      to={`/product/${p.id}`}
                      className="group flex gap-4 p-3 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 hover:shadow-card-hover hover:-translate-y-0.5 transition-all"
                    >
                      <div className="h-24 w-24 rounded-xl overflow-hidden bg-ink-100 dark:bg-ink-800 flex-shrink-0">
                        <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <Badge variant="neutral" size="sm">{p.category}</Badge>
                          <h3 className="font-bold mt-1 line-clamp-1 group-hover:text-brand-600 transition-colors">
                            {p.name}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="font-black text-lg">{p.price.toLocaleString()} <span className="text-xs font-semibold text-ink-500">ETB</span></p>
                          {p.stock === 0 && <Badge variant="sold" size="sm">Sold out</Badge>}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {!query && (
          <motion.div
            key="trending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4 text-brand-600" />
              <p className="text-xs font-bold uppercase tracking-widest text-ink-500">Trending now</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trending.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link to={`/product/${p.id}`} className="group block">
                    <div className="aspect-square rounded-2xl overflow-hidden bg-ink-100 dark:bg-ink-800 mb-2">
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    <p className="font-bold text-sm line-clamp-1 group-hover:text-brand-600 transition-colors">{p.name}</p>
                    <p className="text-sm font-black mt-0.5">{p.price.toLocaleString()} ETB</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductSearch;
