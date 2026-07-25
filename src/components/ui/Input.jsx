import { forwardRef } from 'react';
import { clsx } from '../../utils/cn';

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className = '',
  inputClassName = '',
  ...props
}, ref) => {
  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <label className="block text-sm font-semibold text-ink-700 dark:text-ink-200 mb-2">
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400 group-focus-within:text-brand-500 transition-colors" />
        )}
        <input
          ref={ref}
          className={clsx(
            'w-full h-12 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900',
            'text-ink-900 dark:text-ink-50 placeholder:text-ink-400',
            'transition-all duration-200 outline-none',
            'focus:border-brand-500 focus:shadow-[0_0_0_4px_rgba(168,85,247,0.12)]',
            'hover:border-ink-300 dark:hover:border-ink-600',
            Icon ? 'pl-11 pr-4' : 'px-4',
            error && 'border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.12)]',
            inputClassName
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export const Textarea = forwardRef(({
  label,
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <label className="block text-sm font-semibold text-ink-700 dark:text-ink-200 mb-2">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={clsx(
          'w-full min-h-[120px] p-4 rounded-xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900',
          'text-ink-900 dark:text-ink-50 placeholder:text-ink-400',
          'transition-all duration-200 outline-none resize-none',
          'focus:border-brand-500 focus:shadow-[0_0_0_4px_rgba(168,85,247,0.12)]',
          'hover:border-ink-300 dark:hover:border-ink-600',
          error && 'border-rose-500',
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export { Input };
export default Input;
