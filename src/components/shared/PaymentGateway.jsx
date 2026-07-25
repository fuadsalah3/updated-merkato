import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';

const methods = [
  { id: 'cod', name: 'Cash on Delivery', desc: 'Pay when your order arrives', enabled: true },
  { id: 'chapa', name: 'Chapa / Telebirr', desc: 'Coming soon', enabled: false },
  { id: 'card', name: 'Credit / Debit Card', desc: 'Coming soon', enabled: false },
];

const PaymentGateway = ({ onConfirmPayment, orderTotal }) => {
  const navigate = useNavigate();
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 space-y-4">
      <h3 className="font-bold text-lg">Payment method</h3>
      <div className="space-y-2">
        {methods.map((m) => (
          <label
            key={m.id}
            className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
              m.enabled
                ? 'border-ink-200 dark:border-ink-700 cursor-pointer hover:border-brand-500 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-500/5'
                : 'border-ink-200/50 dark:border-ink-700/50 opacity-50 cursor-not-allowed'
            }`}
          >
            <input
              type="radio"
              name="payment"
              defaultChecked={m.id === 'cod'}
              disabled={!m.enabled}
              className="h-4 w-4 accent-brand-500"
            />
            <div className="flex-1">
              <p className="font-bold text-sm">{m.name}</p>
              <p className="text-xs text-ink-500">{m.desc}</p>
            </div>
            {m.id === 'cod' && (
              <Check className="h-4 w-4 text-brand-500" />
            )}
          </label>
        ))}
      </div>
      <Button
        fullWidth
        size="lg"
        onClick={() => (onConfirmPayment ? onConfirmPayment() : navigate('/checkout'))}
      >
        Confirm order {orderTotal ? `— ${orderTotal.toLocaleString()} ETB` : ''}
      </Button>
    </div>
  );
};

export default PaymentGateway;
