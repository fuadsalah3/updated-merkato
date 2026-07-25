import { clsx } from '../../utils/cn';

const sizes = {
  sm: 'h-7 px-2.5 text-xs',
  md: 'h-9 px-3.5 text-sm',
  lg: 'h-11 px-5 text-base',
};

const Stepper = ({ value, min = 1, max = 99, onChange, className = '', size = 'md' }) => {
  return (
    <div className={clsx(
      'inline-flex items-center rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 overflow-hidden',
      className
    )}>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="h-full px-3 text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed font-bold"
        aria-label="Decrease"
      >
        −
      </button>
      <span className={clsx(
        'min-w-[2.5rem] text-center font-bold tabular-nums text-ink-900 dark:text-ink-50',
        sizes[size]
      )}>
        {value}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="h-full px-3 text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed font-bold"
        aria-label="Increase"
      >
        +
      </button>
    </div>
  );
};

export default Stepper;
