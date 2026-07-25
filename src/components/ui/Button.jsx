import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { clsx } from '../../utils/cn';

const variants = {
  primary: 'bg-gradient-brand text-white shadow-glow hover:shadow-[0_0_0_1px_rgba(168,85,247,0.25),0_20px_60px_-10px_rgba(168,85,247,0.55)]',
  secondary: 'bg-ink-900 text-white hover:bg-ink-800',
  accent: 'bg-accent-500 text-white hover:bg-accent-600 shadow-[0_8px_30px_-8px_rgba(6,182,212,0.55)]',
  outline: 'border border-ink-200 dark:border-ink-700 text-ink-900 dark:text-ink-50 hover:bg-ink-100 dark:hover:bg-ink-800',
  ghost: 'text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800',
  glass: 'bg-glass border border-white/20 text-ink-900 dark:text-white hover:bg-white/30 dark:hover:bg-ink-800/50',
  danger: 'bg-rose-500 text-white hover:bg-rose-600',
};

const sizes = {
  sm: 'h-9 px-3 text-sm rounded-lg gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-14 px-7 text-base rounded-2xl gap-2.5',
  xl: 'h-16 px-9 text-lg rounded-2xl gap-3',
  icon: 'h-10 w-10 rounded-xl',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  fullWidth = false,
  className = '',
  animate = true,
  ...props
}) => {
  const classes = clsx(
    'relative inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 select-none focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:ring-offset-2 focus:ring-offset-bg disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    className
  );

  const Comp = animate ? motion.button : 'button';
  const motionProps = animate ? {
    whileHover: { scale: 1.03 },
    whileTap: { scale: 0.97 },
    transition: { type: 'spring', stiffness: 400, damping: 20 }
  } : {};

  return (
    <Comp className={classes} {...motionProps} {...props}>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className="h-4 w-4" />
      ) : null}
      {children}
      {IconRight && <IconRight className="h-4 w-4" />}
    </Comp>
  );
};

export default Button;
