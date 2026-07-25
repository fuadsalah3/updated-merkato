import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Truck, CreditCard, Sparkles, ArrowRight, ArrowLeft, MapPin, User as UserIcon, Phone } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Input, Textarea } from '../ui/Input';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';
import { clsx } from '../../utils/cn';
import { initializePayment } from '../../services/paymentApi';

const steps = [
  { id: 1, label: 'Shipping', icon: Truck },
  { id: 2, label: 'Payment', icon: CreditCard },
  { id: 3, label: 'Review', icon: Sparkles },
];

const CheckoutPipeline = () => {
  const { cartItems, cartTotal, placeOrder, cartCount, isAuthenticated, user } = useApp();
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('chapa');
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '', city: '', notes: '' });

  if (cartCount === 0) {
    navigate('/cart');
    return null;
  }

  const shipping = cartTotal > 2000 ? 0 : 150;
  const grandTotal = cartTotal + shipping;

  const handleNext = () => {
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.phone || !formData.address) {
        toast.error('Please fill in all required fields');
        return;
      }
    }
    
    if (step === 2) {
      // If Chapa payment selected, skip review and go directly to payment
      if (paymentMethod === 'chapa') {
        handlePlaceOrder();
        return;
      }
    }
    
    setStep(s => Math.min(3, s + 1));
  };

  const handlePlaceOrder = async () => {
    if (processing) return;
    
    try {
      setProcessing(true);

      if (paymentMethod === 'chapa') {
        // Initialize Chapa payment
        const [firstName, ...lastNameParts] = formData.name.trim().split(' ');
        const lastName = lastNameParts.join(' ') || firstName;

        const paymentData = {
          amount: grandTotal,
          email: formData.email || user?.email || 'customer@merkato.com',
          firstName: firstName,
          lastName: lastName,
          phoneNumber: formData.phone,
          items: cartItems.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
          shippingAddress: {
            address: formData.address,
            city: formData.city || 'Addis Ababa',
          },
        };

        const response = await initializePayment(paymentData);

        if (response.success) {
          if (response.data.localMode) {
            // Local mode - order placed without Chapa
            toast.success('Order placed successfully! (Local Mode)');
            navigate(`/track?order=${response.data.orderId}`);
          } else if (response.data.checkoutUrl) {
            // Production mode - redirect to Chapa
            toast.success('Redirecting to Chapa payment...');
            window.location.href = response.data.checkoutUrl;
          }
        } else {
          toast.error('Failed to initialize payment');
        }
      } else {
        // Cash on Delivery - use existing flow
        const order = await placeOrder(formData);
        toast.success('Order placed successfully!');
        navigate(`/track?order=${order.id}`);
      }
    } catch (error) {
      console.error('Order placement error:', error);
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-5xl sm:text-6xl font-black tracking-tighter">Checkout</h1>
        <p className="text-ink-500 mt-2">Complete your order in a few simple steps.</p>
      </motion.div>

      {/* Stepper */}
      <div className="mb-10 flex items-center justify-center">
        <div className="flex items-center gap-2 sm:gap-4">
          {steps.map((s, i) => {
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <div key={s.id} className="flex items-center gap-2 sm:gap-4">
                <div className="flex flex-col items-center">
                  <motion.div
                    animate={{
                      backgroundColor: isActive || isDone ? 'rgb(168,85,247)' : 'rgb(229,229,238)',
                      scale: isActive ? 1.1 : 1,
                    }}
                    className={clsx(
                      'h-12 w-12 rounded-2xl flex items-center justify-center font-bold transition-colors',
                      isActive || isDone ? 'text-white shadow-glow' : 'text-ink-500'
                    )}
                  >
                    {isDone ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                  </motion.div>
                  <span className={clsx(
                    'text-xs font-bold uppercase tracking-wider mt-2',
                    isActive || isDone ? 'text-brand-600' : 'text-ink-400'
                  )}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="w-12 sm:w-24 h-0.5 bg-ink-200 dark:bg-ink-800 rounded-full overflow-hidden -mt-6">
                    <motion.div
                      initial={false}
                      animate={{ width: step > s.id ? '100%' : '0%' }}
                      transition={{ duration: 0.4 }}
                      className="h-full bg-gradient-brand"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="p-8 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800"
            >
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">Shipping details</h2>
                    <p className="text-sm text-ink-500 mt-1">Where should we deliver your order?</p>
                  </div>
                  <Input
                    label="Full name *"
                    icon={UserIcon}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Abel Tesfaye"
                  />
                  <Input
                    label="Email *"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="abel@example.com"
                  />
                  <Input
                    label="Phone *"
                    icon={Phone}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+251 9..."
                  />
                  <Input
                    label="Address *"
                    icon={MapPin}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Bole, Addis Ababa"
                  />
                  <Input
                    label="City"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Addis Ababa"
                  />
                  <Textarea
                    label="Delivery notes (optional)"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any specific delivery instructions?"
                  />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">Payment method</h2>
                    <p className="text-sm text-ink-500 mt-1">Choose how you'd like to pay.</p>
                  </div>
                  {[
                    { 
                      id: 'chapa', 
                      name: 'Chapa Payment', 
                      desc: 'Pay with Telebirr, CBE Birr, Amole, M-Pesa, or Bank', 
                      icon: '💳',
                      badge: 'Recommended'
                    },
                    { 
                      id: 'cod', 
                      name: 'Cash on Delivery', 
                      desc: 'Pay when your order arrives', 
                      icon: '💵' 
                    },
                  ].map((m) => (
                    <label
                      key={m.id}
                      className={clsx(
                        'flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all relative',
                        paymentMethod === m.id 
                          ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/20' 
                          : 'border-ink-200 dark:border-ink-800 hover:border-brand-300'
                      )}
                    >
                      <input 
                        type="radio" 
                        name="payment" 
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="h-4 w-4 accent-brand-500" 
                      />
                      <div className="text-2xl">{m.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold">{m.name}</p>
                          {m.badge && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500 text-white font-semibold">
                              {m.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-ink-500">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">Review your order</h2>
                    <p className="text-sm text-ink-500 mt-1">Make sure everything looks good.</p>
                  </div>
                  <div className="space-y-3">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-ink-50 dark:bg-ink-800/50">
                        <div className="h-14 w-14 rounded-lg overflow-hidden bg-ink-200 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm line-clamp-1">{item.name}</p>
                          <p className="text-xs text-ink-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-black">{(item.price * item.quantity).toLocaleString()} ETB</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-ink-50 dark:bg-ink-800/50 text-sm space-y-1.5">
                    <p><span className="text-ink-500">Name:</span> <span className="font-bold">{formData.name}</span></p>
                    <p><span className="text-ink-500">Phone:</span> <span className="font-bold">{formData.phone}</span></p>
                    <p><span className="text-ink-500">Address:</span> <span className="font-bold">{formData.address}, {formData.city}</span></p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-ink-200 dark:border-ink-800">
                {step > 1 ? (
                  <Button variant="ghost" onClick={() => setStep(s => s - 1)} icon={ArrowLeft}>Back</Button>
                ) : <div />}
                {step < 3 ? (
                  <Button onClick={handleNext} iconRight={ArrowRight}>Continue</Button>
                ) : (
                  <Button onClick={handlePlaceOrder} iconRight={ArrowRight} disabled={processing}>
                    {processing ? 'Processing...' : `Place order — ${grandTotal.toLocaleString()} ETB`}
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Summary */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:sticky lg:top-24 h-fit"
        >
          <div className="p-6 rounded-3xl bg-gradient-to-br from-ink-900 to-ink-800 dark:from-ink-800 dark:to-ink-900 text-white space-y-5">
            <h3 className="font-bold text-lg">Order summary</h3>
            <div className="space-y-2 text-sm text-white/80">
              {cartItems.map(i => (
                <div key={i.id} className="flex justify-between">
                  <span className="line-clamp-1">{i.name} × {i.quantity}</span>
                  <span className="font-semibold text-white">{(i.price * i.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="h-px bg-white/10" />
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-white/80">
                <span>Subtotal</span>
                <span>{cartTotal.toLocaleString()} ETB</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Delivery</span>
                <span>{shipping === 0 ? 'Free' : `${shipping} ETB`}</span>
              </div>
            </div>
            <div className="h-px bg-white/10" />
            <div className="flex justify-between items-baseline">
              <span className="font-bold">Total</span>
              <span className="text-2xl font-black">{grandTotal.toLocaleString()} <span className="text-sm font-semibold text-white/60">ETB</span></span>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
};

export default CheckoutPipeline;
