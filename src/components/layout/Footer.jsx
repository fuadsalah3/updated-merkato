import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Send, Mail, Check } from 'lucide-react';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';
import api from '../../services/api';

const Footer = () => {
  const toast = useToast();
  const [footerEmail, setFooterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!footerEmail) {
      toast.error('Please enter your email');
      return;
    }
    setSubscribing(true);
    try {
      await api.post('/subscribe', { email: footerEmail });
      toast.success('Subscribed! Check your email for 10% off.');
      setFooterEmail('');
    } catch (err) {
      toast.error(err.message || 'Failed to subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="relative mt-32 border-t border-ink-200 dark:border-ink-800 bg-surface dark:bg-ink-900">
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-black tracking-tight text-ink-900 dark:text-ink-50">
                Merkato
              </span>
            </Link>
            <p className="text-sm text-ink-500 leading-relaxed">
              Curated premium goods, made and shipped with care from Addis Ababa to the world.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-900 dark:text-ink-50 mb-4">Shop</h3>
            <ul className="space-y-2.5 text-sm text-ink-500">
              <li><Link to="/products" className="hover:text-brand-600 transition-colors">All Products</Link></li>
              <li><Link to="/products" className="hover:text-brand-600 transition-colors">Electronics</Link></li>
              <li><Link to="/products" className="hover:text-brand-600 transition-colors">Fashion</Link></li>
              <li><Link to="/products" className="hover:text-brand-600 transition-colors">Home</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-ink-900 dark:text-ink-50 mb-4">Support</h3>
            <ul className="space-y-2.5 text-sm text-ink-500">
              <li><Link to="/track" className="hover:text-brand-600 transition-colors">Track Order</Link></li>
              <li><Link to="/contact" className="hover:text-brand-600 transition-colors">Contact Us</Link></li>
              <li><Link to="/" className="hover:text-brand-600 transition-colors">Shipping Info</Link></li>
              <li><Link to="/" className="hover:text-brand-600 transition-colors">Returns</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-ink-900 dark:text-ink-50 mb-4">Stay in the loop</h3>
            <p className="text-sm text-ink-500 mb-3">Get drops, restocks, and 10% off your first order.</p>
            <form className="flex gap-2" onSubmit={handleSubscribe}>
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input
                  type="email"
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                />
              </div>
              <Button type="submit" size="sm" icon={subscribing ? undefined : Send} disabled={subscribing}>
                {subscribing ? '...' : ''}
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-ink-200 dark:border-ink-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-ink-500">
          <p>&copy; 2026 Merkato. Crafted in Addis Ababa.</p>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-brand-600">Privacy</Link>
            <Link to="/" className="hover:text-brand-600">Terms</Link>
            <Link to="/" className="hover:text-brand-600">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
