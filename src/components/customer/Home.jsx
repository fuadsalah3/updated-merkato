import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Zap, Truck, ShieldCheck, Headphones, Cpu, Shirt, Lamp, Send, Check, ChevronLeft, ChevronRight, Home as HomeIcon } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import ProductCard from '../ui/ProductCard';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';
import { StaggerContainer, StaggerItem, FadeIn } from '../ui/MotionWrap';
import api from '../../services/api';

const PRODUCTS_PER_PAGE = 12;

const categories = [
  { id: 'all', name: 'All', icon: 'Sparkles' },
  { id: 'Clothes', name: 'Clothes', icon: 'Shirt' },
  { id: 'Shoes', name: 'Shoes', icon: 'Zap' },
  { id: 'Electronics', name: 'Electronics', icon: 'Cpu' },
  { id: 'Furniture', name: 'Furniture', icon: 'HomeIcon' },
  { id: 'Miscellaneous', name: 'Miscellaneous', icon: 'Lamp' },
];

const categoryIcons = { Sparkles, Cpu, Shirt, Lamp, Zap, HomeIcon };

const Home = () => {
  const navigate = useNavigate();
  const { products } = useApp();
  const toast = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  // Pagination calculations
  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const currentProducts = products.slice(startIndex, endIndex);

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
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
    window.scrollTo({ top: 800, behavior: 'smooth' });
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    setSubscribing(true);
    try {
      await api.post('/subscribe', { email });
      toast.success('Subscribed! Check your email for 10% off.');
      setEmail('');
    } catch (err) {
      toast.error(err.message || 'Failed to subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  const titleWords = ['Curated', 'for', 'the', 'modern', 'taste.'];

  return (
    <div className="relative">
      {/* HERO */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-hero">
        <div className="absolute inset-0 bg-mesh pointer-events-none" />

        {/* Floating decorative cards */}
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 2, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute top-32 right-20 w-56 h-72 rounded-3xl bg-gradient-to-br from-brand-500 to-pink-500 shadow-2xl shadow-brand-500/40 -rotate-6"
        >
          <div className="p-6 text-white">
            <Sparkles className="h-6 w-6 mb-3" />
            <p className="text-sm font-bold">New Arrival</p>
            <p className="text-2xl font-black mt-1">Aurora Pro</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 20, 0], rotate: [0, -3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className="hidden lg:block absolute bottom-32 left-16 w-48 h-48 rounded-3xl bg-gradient-to-br from-accent-500 to-brand-500 shadow-2xl shadow-accent-500/40 rotate-6"
        >
          <div className="p-5 text-white flex flex-col h-full justify-end">
            <Zap className="h-5 w-5 mb-2" />
            <p className="text-xs font-bold uppercase tracking-wider">Limited drop</p>
            <p className="text-lg font-black">24h only</p>
          </div>
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <FadeIn>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 dark:bg-ink-900/60 backdrop-blur border border-ink-200/60 dark:border-ink-800/60 mb-6">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="h-2 w-2 rounded-full bg-emerald-500"
              />
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-200">New collection live</span>
            </div>
          </FadeIn>

          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95] mb-6">
            {titleWords.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 40, rotateX: -90 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block mr-3"
              >
                {word === 'modern' ? (
                  <span className="text-gradient italic">{word}</span>
                ) : (
                  word
                )}
              </motion.span>
            ))}
          </h1>

          <FadeIn delay={0.6}>
            <p className="text-lg sm:text-xl text-ink-600 dark:text-ink-300 max-w-xl mb-10 leading-relaxed">
              Premium electronics, fashion, and home goods — handpicked, beautifully made, delivered fast.
            </p>
          </FadeIn>

          <FadeIn delay={0.7}>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate('/products')} iconRight={ArrowRight}>
                Shop the collection
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/products')}>
                Browse categories
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="py-10 border-y border-ink-200 dark:border-ink-800 bg-surface dark:bg-ink-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: 'Free delivery', desc: 'On orders over 2,000 ETB' },
            { icon: ShieldCheck, title: 'Secure checkout', desc: 'Encrypted & protected' },
            { icon: Headphones, title: '24/7 support', desc: 'Real humans, fast help' },
            { icon: Sparkles, title: 'Curated quality', desc: 'Every product tested' },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3"
            >
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-500/10 to-accent-500/10 flex items-center justify-center flex-shrink-0">
                <f.icon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              </div>
              <div>
                <p className="font-bold text-sm text-ink-900 dark:text-ink-50">{f.title}</p>
                <p className="text-xs text-ink-500">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">Explore</p>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight">Shop by category</h2>
            </div>
            <Link to="/products" className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:gap-2.5 transition-all">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-4" staggerChildren={0.08}>
          {categories.map(cat => {
            const Icon = categoryIcons[cat.icon] || Sparkles;
            return (
              <StaggerItem key={cat.id}>
                <Link
                  to="/products"
                  className="group relative h-40 rounded-3xl overflow-hidden bg-gradient-to-br from-ink-100 to-ink-200 dark:from-ink-800 dark:to-ink-900 p-6 flex flex-col justify-between hover:shadow-glow transition-shadow duration-500"
                >
                  <div className="absolute inset-0 bg-gradient-brand opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative">
                    <div className="h-10 w-10 rounded-xl bg-white/80 dark:bg-ink-900/80 backdrop-blur flex items-center justify-center group-hover:bg-white/95 transition-colors">
                      <Icon className="h-5 w-5 text-brand-600" />
                    </div>
                  </div>
                  <div className="relative">
                    <p className="text-lg font-black text-ink-900 dark:text-ink-50 group-hover:text-white transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-xs text-ink-500 group-hover:text-white/80 transition-colors">
                      {products.filter(p => cat.id === 'all' || p.category === cat.id).length} items
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">Just dropped</p>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight">All products</h2>
              <p className="text-sm text-ink-500 mt-2">
                Showing {startIndex + 1}-{Math.min(endIndex, products.length)} of {products.length} products
              </p>
            </div>
          </div>
        </FadeIn>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {currentProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="h-10 w-10 rounded-xl border-2 border-ink-200 dark:border-ink-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-brand-500 hover:text-brand-600 transition-all"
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
                  className={`h-10 w-10 rounded-xl border-2 font-bold transition-all ${
                    currentPage === page
                      ? 'border-brand-500 bg-brand-500 text-white shadow-glow'
                      : 'border-ink-200 dark:border-ink-800 hover:border-brand-500 hover:text-brand-600'
                  }`}
                >
                  {page}
                </button>
              )
            ))}

            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="h-10 w-10 rounded-xl border-2 border-ink-200 dark:border-ink-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-brand-500 hover:text-brand-600 transition-all"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[2.5rem] p-10 sm:p-16 bg-gradient-brand bg-[length:200%_200%] animate-[gradient-pan_12s_ease_infinite] text-center"
        >
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight mb-4">
              Get 10% off your first order
            </h2>
            <p className="text-white/90 max-w-xl mx-auto mb-8 text-lg">
              Sign up to our newsletter and unlock exclusive drops, restocks, and a welcome discount.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-wrap justify-center gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="h-14 px-6 rounded-2xl bg-white/20 backdrop-blur border border-white/30 text-white placeholder:text-white/60 outline-none focus:bg-white/30 transition-colors w-full sm:w-80"
              />
              <Button type="submit" size="lg" variant="secondary" className="!bg-white !text-brand-700 hover:!bg-white/90" disabled={subscribing}>
                {subscribing ? 'Sending...' : 'Subscribe'}
              </Button>
            </form>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
