import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, SlidersHorizontal, Sparkles, Cpu, Shirt, Lamp, ChevronLeft, ChevronRight, Zap, Home as HomeIcon } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import ProductCard from '../ui/ProductCard';
import Button from '../ui/Button';
import { clsx } from '../../utils/cn';

const PRODUCTS_PER_PAGE = 32;

const categories = [
  { id: 'all', name: 'All', icon: 'Sparkles' },
  { id: 'Clothes', name: 'Clothes', icon: 'Shirt' },
  { id: 'Shoes', name: 'Shoes', icon: 'Zap' },
  { id: 'Electronics', name: 'Electronics', icon: 'Cpu' },
  { id: 'Furniture', name: 'Furniture', icon: 'HomeIcon' },
  { id: 'Miscellaneous', name: 'Miscellaneous', icon: 'Lamp' },
];

const categoryIcons = { Sparkles, Cpu, Shirt, Lamp, Zap, HomeIcon };

const ProductList = () => {
  const { products } = useApp();
  const [active, setActive] = useState('all');
  const [sort, setSort] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    let list = active === 'all' ? products : products.filter(p => p.category === active);
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, active, sort]);

  // Pagination calculations
  const totalPages = Math.ceil(filtered.length / PRODUCTS_PER_PAGE);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const currentProducts = filtered.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [active, sort]);

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 7;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">Catalog</p>
        <h1 className="text-5xl sm:text-6xl font-black tracking-tighter">All products</h1>
        <p className="mt-3 text-ink-500 max-w-xl">
          Showing {filtered.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, filtered.length)} of {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
        </p>
      </motion.div>

      {/* Sticky Filter Bar */}
      <div className="sticky top-16 z-30 -mx-4 sm:mx-0 px-4 sm:px-0 py-4 bg-bg/80 backdrop-blur-xl border-b border-ink-200/40 dark:border-ink-800/40 mb-8">
        <div className="flex items-center justify-between gap-4">
          {/* Category tabs */}
          <div className="relative flex items-center gap-1 overflow-x-auto scrollbar-thin">
            {categories.map(cat => {
              const Icon = categoryIcons[cat.icon] || Sparkles;
              const isActive = active === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActive(cat.id)}
                  className={clsx(
                    'relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors',
                    isActive ? 'text-white' : 'text-ink-700 dark:text-ink-200 hover:text-ink-900'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="cat-pill"
                      className="absolute inset-0 bg-gradient-brand rounded-full shadow-glow"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className="relative h-3.5 w-3.5" />
                  <span className="relative">{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={SlidersHorizontal}
              onClick={() => setShowFilters(s => !s)}
              className="md:hidden"
            >
              Sort
            </Button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="hidden md:block h-9 px-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm font-semibold focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>

        {/* Mobile sort dropdown */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden mt-3"
            >
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm font-semibold"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="rating">Top rated</option>
              </select>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid */}
      <motion.div
        layout
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
      >
        <AnimatePresence mode="popLayout">
          {currentProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <div className="py-32 text-center">
          <Filter className="h-12 w-12 text-ink-300 mx-auto mb-3" />
          <p className="font-bold text-ink-500">No products found in this category.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex flex-col items-center gap-4">
          {/* Page info */}
          <p className="text-sm text-ink-500">
            Page {currentPage} of {totalPages}
          </p>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="h-10 w-10 rounded-xl border-2 border-ink-200 dark:border-ink-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-brand-500 hover:text-brand-600 transition-all"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            {getPageNumbers().map((page, index) => (
              page === '...' ? (
                <span key={`ellipsis-${index}`} className="px-2 text-ink-400">...</span>
              ) : (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={clsx(
                    'h-10 w-10 rounded-xl border-2 font-bold transition-all',
                    currentPage === page
                      ? 'border-brand-500 bg-brand-500 text-white shadow-glow'
                      : 'border-ink-200 dark:border-ink-800 hover:border-brand-500 hover:text-brand-600'
                  )}
                  aria-label={`Page ${page}`}
                  aria-current={currentPage === page ? 'page' : undefined}
                >
                  {page}
                </button>
              )
            ))}

            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="h-10 w-10 rounded-xl border-2 border-ink-200 dark:border-ink-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-brand-500 hover:text-brand-600 transition-all"
              aria-label="Next page"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
