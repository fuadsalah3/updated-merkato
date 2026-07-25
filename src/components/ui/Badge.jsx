import { clsx } from '../../utils/cn';

const variants = {
  brand: 'bg-brand-500/10 text-brand-700 dark:text-brand-300 border border-brand-500/20',
  accent: 'bg-accent-500/10 text-accent-700 dark:text-accent-300 border border-accent-500/20',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20',
  danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
  neutral: 'bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-200 border border-ink-200 dark:border-ink-700',
  sold: 'bg-ink-200 dark:bg-ink-800 text-ink-500 border border-ink-300 dark:border-ink-700',
};

const sizes = {
  sm: 'text-[10px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
};

const Badge = ({ children, variant = 'neutral', size = 'md', icon: Icon, className = '' }) => {
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 rounded-full font-semibold uppercase tracking-wider',
      variants[variant],
      sizes[size],
      className
    )}>
      {Icon && <Icon className="h-3 w-3" />}
      {children}
    </span>
  );
};

export default Badge;
