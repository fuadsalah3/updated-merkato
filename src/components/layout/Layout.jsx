import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import AdminSidebar from './AdminSidebar';
import Chatbot from '../shared/Chatbot';
import { clsx } from '../../utils/cn';

const Layout = ({ children }) => {
  const [cartOpen, setCartOpen] = useState(false);
  const [adminMobileOpen, setAdminMobileOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-bg text-fg">
      {isAdmin ? (
        <>
          {/* Mobile hamburger */}
          <div className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-white dark:bg-ink-900 border-b border-ink-200 dark:border-ink-800 flex items-center px-4 gap-3">
            <button
              onClick={() => setAdminMobileOpen(true)}
              className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-bold text-sm">Admin Panel</span>
          </div>

          {/* Mobile sidebar overlay */}
          <AnimatePresence>
            {adminMobileOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setAdminMobileOpen(false)}
                  className="fixed inset-0 z-[60] bg-ink-950/50 backdrop-blur-sm md:hidden"
                />
                <motion.aside
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="fixed top-0 left-0 bottom-0 w-64 z-[70] bg-white dark:bg-ink-900 shadow-2xl md:hidden"
                >
                  <div className="p-4 flex items-center justify-between border-b border-ink-200 dark:border-ink-800">
                    <span className="font-bold">Menu</span>
                    <button
                      onClick={() => setAdminMobileOpen(false)}
                      className="h-9 w-9 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <AdminSidebar mobile onClose={() => setAdminMobileOpen(false)} />
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Desktop sidebar */}
          <div className="hidden md:block">
            <AdminSidebar />
          </div>

          <main className={clsx('pt-14 md:pl-64 min-h-screen')}>
            {children}
          </main>
        </>
      ) : (
        <>
          <Navbar onOpenCart={() => setCartOpen(true)} />
          <div className="h-16" />

          <AnimatePresence>
            <motion.main
              key={location.pathname}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
              <Footer />
            </motion.main>
          </AnimatePresence>
        </>
      )}

      {!isAdmin && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />}
      {!isAdmin && <Chatbot />}
    </div>
  );
};

export default Layout;
