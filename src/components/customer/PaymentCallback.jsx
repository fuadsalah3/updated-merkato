import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Button from '../ui/Button';
import { verifyPayment } from '../../services/paymentApi';

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, failed
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    const verifyTransaction = async () => {
      // Try both parameter names (Chapa uses 'trx_ref' in callback)
      const tx_ref = searchParams.get('trx_ref') || searchParams.get('tx_ref');
      
      console.log('Payment callback URL params:', {
        trx_ref: searchParams.get('trx_ref'),
        tx_ref: searchParams.get('tx_ref'),
        all: Object.fromEntries(searchParams.entries())
      });

      if (!tx_ref) {
        console.error('No transaction reference found in URL');
        setStatus('failed');
        return;
      }

      try {
        console.log('Verifying payment with tx_ref:', tx_ref);
        const response = await verifyPayment(tx_ref);
        console.log('Verification response:', response);
        
        if (response.success) {
          setStatus('success');
          setOrderData(response.data.order);
        } else {
          console.error('Verification failed:', response);
          setStatus('failed');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        setStatus('failed');
      }
    };

    verifyTransaction();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-50 via-accent-50 to-pink-50 dark:from-ink-950 dark:via-ink-900 dark:to-ink-950">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 text-center"
      >
        {status === 'verifying' && (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="h-16 w-16 mx-auto mb-4"
            >
              <Loader2 className="h-full w-full text-brand-500" />
            </motion.div>
            <h1 className="text-2xl font-black mb-2">Verifying Payment</h1>
            <p className="text-ink-500">Please wait while we confirm your payment...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="h-16 w-16 mx-auto mb-4"
            >
              <CheckCircle className="h-full w-full text-emerald-500" />
            </motion.div>
            <h1 className="text-2xl font-black mb-2 text-emerald-600">Payment Successful! 🎉</h1>
            <p className="text-ink-500 mb-6">
              Your payment has been confirmed and your order is being processed.
            </p>
            {orderData && (
              <div className="p-4 rounded-xl bg-ink-50 dark:bg-ink-800/50 text-left text-sm mb-6">
                <p className="mb-1">
                  <span className="text-ink-500">Order ID:</span>{' '}
                  <span className="font-bold">{orderData.orderId || orderData._id}</span>
                </p>
                <p className="mb-1">
                  <span className="text-ink-500">Amount:</span>{' '}
                  <span className="font-bold">{orderData.total || orderData.totalAmount} ETB</span>
                </p>
                <p>
                  <span className="text-ink-500">Status:</span>{' '}
                  <span className="font-bold capitalize">{orderData.status}</span>
                </p>
              </div>
            )}
            <div className="flex flex-col gap-3">
              <Button onClick={() => navigate(`/track?order=${orderData._id || orderData.orderId}`)}>Track Order</Button>
              <Button variant="ghost" onClick={() => navigate('/')}>
                Continue Shopping
              </Button>
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="h-16 w-16 mx-auto mb-4"
            >
              <XCircle className="h-full w-full text-red-500" />
            </motion.div>
            <h1 className="text-2xl font-black mb-2 text-red-600">Payment Failed</h1>
            <p className="text-ink-500 mb-6">
              Unfortunately, your payment could not be processed. Please try again or contact support.
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => navigate('/checkout')}>Try Again</Button>
              <Button variant="ghost" onClick={() => navigate('/')}>
                Back to Home
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentCallback;
