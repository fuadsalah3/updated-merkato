import { supabase, generateUUID } from '../config/supabase.js';
import { sendEmail, emailTemplates } from '../utils/emailService.js';

// Initialize payment
export const initializePayment = async (req, res) => {
  try {
    const { amount, email, firstName, lastName, phoneNumber, items, shippingAddress } = req.body;

    if (!amount || !email || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment fields',
      });
    }

    const isLocalMode = process.env.CHAPA_MODE === 'local';
    
    if (isLocalMode) {
      const formattedItems = (items || []).map(item => ({
        productId: String(item.id || ''),
        name: item.name || 'Unknown Product',
        price: item.price || 0,
        quantity: item.quantity || 1,
        image: item.image || '',
      }));

      const orderUuid = generateUUID();
      const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          id: orderUuid,
          order_id: orderId,
          customer: {
            name: `${firstName} ${lastName}`,
            email: email,
            phone: phoneNumber || '',
            address: shippingAddress?.address || '',
            city: shippingAddress?.city || '',
          },
          total: amount,
          status: 'Processing',
          payment_method: 'Cash on Delivery',
          payment_status: 'pending',
          user_id: req.user?.id || null,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Insert order items
      const orderItems = formattedItems.map(i => ({
        id: generateUUID(),
        order_id: orderUuid,
        product_id: i.productId,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      }));

      await supabase.from('order_items').insert(orderItems);

      const io = req.app.get('io');
      io.emit('order:created', { id: orderId, ...order });

      const responseData = {
        success: true,
        message: 'Order placed successfully (Local Mode)',
        data: {
          orderId: order.id,
          localMode: true,
        },
      };
      
      res.json(responseData);

      // Send email asynchronously
      setImmediate(async () => {
        try {
          const emailData = emailTemplates.orderConfirmation(
            { id: orderId, ...order, items: formattedItems },
            order.customer
          );
          await sendEmail({ to: order.customer.email, ...emailData });
        } catch (emailError) {
          console.error('Email error (async):', emailError.message);
        }
      });

      return;
    }

    // Production mode - use Chapa
    const Chapa = (await import('chapa')).default;
    const chapa = new Chapa(process.env.CHAPA_SECRET_KEY);

    let formattedPhone = phoneNumber || '';
    if (formattedPhone) {
      formattedPhone = formattedPhone.replace(/[\s\-\(\)]/g, '');
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '251' + formattedPhone.substring(1);
      }
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+' + formattedPhone;
      }
    }

    const tx_ref = `merkato-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    const paymentData = {
      amount: amount,
      currency: 'ETB',
      email: email,
      first_name: firstName,
      last_name: lastName,
      phone_number: formattedPhone,
      tx_ref: tx_ref,
      callback_url: `${process.env.CHAPA_CALLBACK_URL}?tx_ref=${tx_ref}`,
      return_url: `${process.env.CLIENT_URL}/payment/callback?tx_ref=${tx_ref}`,
      customization: {
        title: 'Merkato E-Commerce',
        description: 'Order Payment',
      },
    };

    const response = await chapa.initialize(paymentData);

    if (response.status === 'success') {
      const formattedItems = (items || []).map(item => ({
        productId: String(item.id || ''),
        name: item.name || 'Unknown Product',
        price: item.price || 0,
        quantity: item.quantity || 1,
        image: item.image || '',
      }));

      const orderUuid = generateUUID();
      const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          id: orderUuid,
          order_id: orderId,
          customer: {
            name: `${firstName} ${lastName}`,
            email: email,
            phone: phoneNumber || '',
            address: shippingAddress?.address || '',
            city: shippingAddress?.city || '',
          },
          total: amount,
          status: 'Pending',
          payment_method: 'Chapa',
          payment_status: 'pending',
          transaction_ref: tx_ref,
          checkout_url: response.data.checkout_url,
          user_id: req.user?.id || null,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = formattedItems.map(i => ({
        id: generateUUID(),
        order_id: orderUuid,
        product_id: i.productId,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      }));

      await supabase.from('order_items').insert(orderItems);

      const io = req.app.get('io');
      io.emit('order:created', { id: orderId, ...order });

      try {
        const emailData = emailTemplates.orderConfirmation(
          { id: orderId, ...order, items: formattedItems },
          order.customer
        );
        await sendEmail({ to: order.customer.email, ...emailData });
      } catch (emailError) {
        console.error('Email send error:', emailError);
      }

      res.json({
        success: true,
        message: 'Payment initialized successfully',
        data: {
          checkoutUrl: response.data.checkout_url,
          orderId: order.id,
          transactionRef: tx_ref,
        },
      });
    } else {
      res.status(400).json({
        success: false,
        message: response.message || 'Failed to initialize payment',
        error: response.message,
      });
    }
  } catch (error) {
    console.error('Payment initialization error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error initializing payment',
      error: error.message,
    });
  }
};

// Verify payment
export const verifyPayment = async (req, res) => {
  try {
    const { tx_ref } = req.params;

    if (!tx_ref) {
      return res.status(400).json({
        success: false,
        message: 'Transaction reference is required',
      });
    }

    const Chapa = (await import('chapa')).default;
    const chapa = new Chapa(process.env.CHAPA_SECRET_KEY);

    const response = await chapa.verify(tx_ref);

    const { data: order, error: findError } = await supabase
      .from('orders')
      .select('*')
      .eq('transaction_ref', tx_ref)
      .single();

    if (findError || !order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (response.status === 'success' && response.data.status === 'success') {
      // Payment successful - confirm the order
      await supabase
        .from('orders')
        .update({
          status: 'Processing',
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
        })
        .eq('id', order.id);

      // Decrease product stock
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('product_id, quantity')
        .eq('order_id', order.id);

      if (orderItems) {
        for (const item of orderItems) {
          if (item.product_id) {
            await supabase.rpc('decrement_stock', {
              p_product_id: item.product_id,
              p_quantity: item.quantity
            });
          }
        }
      }

      try {
        const emailData = emailTemplates.paymentSuccess({ id: order.order_id, ...order }, order.customer);
        await sendEmail({ to: order.customer.email, ...emailData });
      } catch (emailError) {
        console.error('Email send error:', emailError);
      }

      const io = req.app.get('io');
      io.emit('order:updated', { id: order.order_id, ...order, status: 'Processing', payment_status: 'paid' });

      res.json({
        success: true,
        message: 'Payment verified successfully',
        data: {
          order: { id: order.order_id, ...order },
          payment: response.data,
        },
      });
    } else {
      // Payment failed
      await supabase
        .from('orders')
        .update({ status: 'Cancelled', payment_status: 'failed' })
        .eq('id', order.id);

      res.status(400).json({
        success: false,
        message: 'Payment verification failed',
        data: response.data,
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error verifying payment',
      error: error.message,
    });
  }
};

// Webhook handler for Chapa callbacks
export const handleWebhook = async (req, res) => {
  try {
    const payload = req.body;

    if (payload.event === 'charge.success') {
      const { tx_ref, status } = payload.data;

      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('transaction_ref', tx_ref)
        .single();
      
      if (order && status === 'success' && order.payment_status !== 'paid') {
        await supabase
          .from('orders')
          .update({
            status: 'Processing',
            payment_status: 'paid',
            paid_at: new Date().toISOString(),
          })
          .eq('id', order.id);

        const io = req.app.get('io');
        io.emit('order:updated', { id: order.order_id, ...order, status: 'Processing' });
      }
    }

    res.json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};

// Get payment status
export const getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const { data: order, error } = await supabase
      .from('orders')
      .select('order_id, status, payment_status, transaction_ref, total')
      .eq('id', orderId)
      .single();

    if (error || !order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({
      success: true,
      data: {
        orderId: order.order_id,
        status: order.status,
        paymentStatus: order.payment_status,
        transactionRef: order.transaction_ref,
        amount: order.total,
      },
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching payment status',
    });
  }
};
