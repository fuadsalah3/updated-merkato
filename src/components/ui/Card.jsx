import { clsx } from '../../utils/cn';

const variants = {
  elevated: 'bg-white dark:bg-ink-900 border border-ink-200/60 dark:border-ink-800 shadow-card hover:shadow-card-hover',
  glass: 'bg-glass border border-white/20 dark:border-white/10 shadow-card',
  outline: 'border border-ink-200 dark:border-ink-800 bg-white/40 dark:bg-ink-900/40',
  flat: 'bg-ink-100 dark:bg-ink-800',
};

const Card = ({ children, variant = 'elevated', hover = false, className = '', ...props }) => {
  return (
    <div
      className={clsx(
        'rounded-2xl transition-all duration-300',
        variants[variant],
        hover && 'hover:-translate-y-1 hover:shadow-card-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ className = '', children }) => (
  <div className={clsx('p-6 pb-0', className)}>{children}</div>
);
export const CardBody = ({ className = '', children }) => (
  <div className={clsx('p-6', className)}>{children}</div>
);
export const CardFooter = ({ className = '', children }) => (
  <div className={clsx('p-6 pt-0', className)}>{children}</div>
);

export default Card;
