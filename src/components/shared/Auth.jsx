import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, Sparkles, ShieldCheck, Truck, LogOut } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import client from '../../services/api';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';

const Auth = () => {
  const { login, logout, user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  if (user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-sm"
        >
          <div className="h-16 w-16 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-6 shadow-glow">
            <UserIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter mb-2">Signed in</h1>
          <p className="text-ink-500 mb-2">
            You are signed in as <strong className="text-ink-900 dark:text-ink-50">{user.name}</strong>
          </p>
          <p className="text-xs text-ink-400 mb-6 capitalize">Role: {user.role}</p>
          <Button
            onClick={() => { logout(); toast.success('Signed out'); navigate('/'); }}
            variant="ghost"
            icon={LogOut}
          >
            Sign out
          </Button>
        </motion.div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || (!isLogin && !form.name)) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };

      const res = await client.post(endpoint, payload);
      const { user: userData, token } = res.data.data;

      login({ user: userData, token });
      toast.success(isLogin ? 'Welcome back!' : 'Account created');

      const isAdmin = userData.role === 'admin';
      if (isAdmin) {
        navigate('/admin/dashboard');
      } else {
        const params = new URLSearchParams(location.search);
        navigate(params.get('redirect') || '/');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      {/* Left brand panel */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-brand items-center justify-center p-12"
      >
        <div className="absolute inset-0 bg-mesh" />
        <div className="relative text-white max-w-md">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-20 w-20 rounded-3xl bg-white/15 backdrop-blur flex items-center justify-center mb-8 shadow-glow"
          >
            <Sparkles className="h-10 w-10" />
          </motion.div>
          <h2 className="text-5xl font-black tracking-tighter leading-tight mb-4">
            Shop smarter,<br />live better.
          </h2>
          <p className="text-white/85 text-lg leading-relaxed">
            Join thousands of happy customers enjoying premium products, fast delivery, and exclusive member perks.
          </p>
          <div className="mt-10 space-y-3">
            {[
              { icon: Truck, text: 'Free delivery on orders 2,000+ ETB' },
              { icon: ShieldCheck, text: 'Secure encrypted checkout' },
              { icon: Sparkles, text: '10% off your first order' },
            ].map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                  <p.icon className="h-4 w-4" />
                </div>
                <span className="font-semibold">{p.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Right form */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 flex items-center justify-center p-6 sm:p-12"
      >
        <div className="w-full max-w-md">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">
              {isLogin ? 'Welcome back' : 'Create account'}
            </p>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter">
              {isLogin ? 'Sign in to Merkato' : 'Join Merkato'}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Input
                label="Full name"
                icon={UserIcon}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Abel Tesfaye"
              />
            )}
            <Input
              label="Email"
              type="email"
              icon={Mail}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@email.com"
              required
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                className="absolute right-3 top-[42px] h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {isLogin && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="h-4 w-4 rounded accent-brand-500" />
                  <span className="text-ink-500">Remember me</span>
                </label>
                <a href="#" className="text-brand-600 font-semibold hover:underline">Forgot?</a>
              </div>
            )}

            <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} className="mt-2" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-ink-200 dark:bg-ink-800" />
            <span className="text-xs text-ink-500 font-semibold uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-ink-200 dark:bg-ink-800" />
          </div>

          <button
            onClick={() => window.location.href = `${window.location.origin}/api/auth/google`}
            type="button"
            className="w-full h-12 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:bg-ink-50 dark:hover:bg-ink-800 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-ink-500 mt-8">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-brand-600 font-bold hover:underline"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
