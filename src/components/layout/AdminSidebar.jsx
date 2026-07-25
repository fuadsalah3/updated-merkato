import { NavLink, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Package, Boxes, ShoppingCart, BarChart3, Users, ArrowLeft, Sun, Moon, X, Mail } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { clsx } from '../../utils/cn';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Mail },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

const AdminSidebar = ({ mobile, onClose }) => {
  const { theme, toggleTheme } = useApp();

  const handleNav = () => {
    if (mobile && onClose) onClose();
  };

  return (
    <aside className={clsx(
      'flex flex-col h-full',
      !mobile && 'fixed top-0 left-0 bottom-0 w-64 z-40 bg-white dark:bg-ink-900 border-r border-ink-200 dark:border-ink-800'
    )}>
      <div className="p-5 border-b border-ink-200 dark:border-ink-800 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" onClick={handleNav}>
          <div className="h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
            <LayoutDashboard className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-black tracking-tight text-ink-900 dark:text-ink-50">Merkato</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-600">Admin</p>
          </div>
        </Link>
        {mobile && (
          <button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={handleNav}
            className={({ isActive }) =>
              clsx(
                'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                isActive
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="admin-pill"
                    className="absolute inset-0 bg-gradient-to-r from-brand-500/15 to-accent-500/10 rounded-xl"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-ink-200 dark:border-ink-800 space-y-1">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
        <Link
          to="/"
          onClick={handleNav}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
      </div>
    </aside>
  );
};

export default AdminSidebar;
