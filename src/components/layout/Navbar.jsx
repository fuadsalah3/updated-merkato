import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Search, Sun, Moon, Menu, X, User, Heart } from 'lucide-react';
import { clsx } from '../../utils/cn';
import { useApp } from '../../store/AppContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Shop' },
  { to: '/search', label: 'Search' },
  { to: '/track', label: 'Track' },
  { to: '/admin/dashboard', label: 'Admin' },
];

const Navbar = ({ onOpenCart }) => {
  const { cartCount, wishlist, theme, toggleTheme, user } = useApp();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const visibleLinks = navLinks.filter(link => {
    if (link.to.startsWith('/admin')) return isAdmin;
    return true;
  });
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={clsx(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-glass border-b border-ink-200/40 dark:border-ink-800/60 shadow-sm'
            : 'bg-transparent'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow group-hover:rotate-12 transition-transform duration-500">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-ink-900 dark:text-ink-50">
              Merkato
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {visibleLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'relative px-4 py-2 text-sm font-semibold transition-colors rounded-lg',
                    isActive
                      ? 'text-brand-600 dark:text-brand-400'
                      : 'text-ink-700 dark:text-ink-200 hover:text-ink-900 dark:hover:text-ink-50'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-brand rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate('/search')}
              className="h-10 w-10 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center transition-colors"
              aria-label="Search"
            >
              <Search className="h-5 w-5 text-ink-700 dark:text-ink-200" />
            </button>

            <Link
              to="/login"
              className="hidden sm:flex h-10 w-10 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 items-center justify-center transition-colors"
              aria-label="Account"
            >
              <User className="h-5 w-5 text-ink-700 dark:text-ink-200" />
            </Link>

            <button
              onClick={toggleTheme}
              className="h-10 w-10 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center transition-colors"
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={theme}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {theme === 'light' ? (
                    <Moon className="h-5 w-5 text-ink-700 dark:text-ink-200" />
                  ) : (
                    <Sun className="h-5 w-5 text-ink-700 dark:text-ink-200" />
                  )}
                </motion.div>
              </AnimatePresence>
            </button>

            <Link
              to="/wishlist"
              className="relative h-10 w-10 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 hidden sm:flex items-center justify-center transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5 text-ink-700 dark:text-ink-200" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={onOpenCart}
              className="relative h-10 w-10 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5 text-ink-700 dark:text-ink-200" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-full bg-gradient-brand text-white text-[10px] font-bold flex items-center justify-center shadow-glow"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden h-10 w-10 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center transition-colors"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5 text-ink-700 dark:text-ink-200" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[60] bg-ink-950/50 backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 w-72 z-[70] bg-white dark:bg-ink-900 shadow-2xl md:hidden"
            >
              <div className="p-4 flex items-center justify-between border-b border-ink-200 dark:border-ink-800">
                <span className="font-bold text-ink-900 dark:text-ink-50">Menu</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="p-4 space-y-1">
                {visibleLinks.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl font-semibold text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-xl font-semibold text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800"
                >
                  Account
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
