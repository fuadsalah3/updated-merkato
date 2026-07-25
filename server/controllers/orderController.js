import { supabase, generateUUID } from '../config/supabase.js';
import { sendEmail, emailTemplates } from '../utils/emailService.js';

export const createOrder = async (req, res) => {
  try {
    const { items, customer } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Order must have at least one item',
      });
    }

    if (!customer || !customer.name || !customer.phone || !customer.address) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, phone, and address are required',
      });
    }

    // SECURITY FIX: Validate stock availability BEFORE creating order
    const stockValidation = [];
    for (const item of items) {
      if (!item.id) continue;
      
      const { data: product, error } = await supabase
        .from('products')
        .select('id, name, stock')
        .eq('id', item.id)
        .single();
      
      if (error || !product) {
        return res.status(404).json({
          success: false,
          message: `Product "${item.name}" not found`,
        });
      }
      
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.stock} available.`,
          data: {
            productId: product.id,
            productName: product.name,
            requested: item.quantity,
            available: product.stock,
          },
        });
      }
      
      stockValidation.push({ productId: item.id, quantity: item.quantity });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
    const orderUuid = generateUUID();

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        id: orderUuid,
        order_id: orderId,
        customer: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          city: customer.city || '',
        },
        total,
        status: 'Pending',
        user_id: req.user ? req.user.id : null,
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Insert order items
    const orderItems = items.map(i => ({
      id: generateUUID(),
      order_id: orderUuid,
      product_id: String(i.id),
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      image: i.image,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // Decrement stock atomically after order creation
    for (const validation of stockValidation) {
      await supabase.rpc('decrement_stock', {
        p_product_id: validation.productId,
        p_quantity: validation.quantity
      });
    }

    // Add order items to response
    order.items = orderItems.map(item => ({
      productId: item.product_id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    }));

    // Format order for response (match MongoDB format)
    const formattedOrder = {
      id: order.order_id,
      orderId: order.order_id,
      items: order.items,
      total: order.total,
      customer: order.customer,
      status: order.status,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      date: order.created_at,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    };

    // Emit socket event for new order (admins will see this)
    const io = req.app.get('io');
    io.emit('order:created', formattedOrder);

    // Send order confirmation email
    try {
      const emailData = emailTemplates.orderConfirmation(formattedOrder, customer);
      await sendEmail({
        to: customer.email,
        ...emailData,
      });
    } catch (emailError) {
      console.error('Email send error:', emailError);
      // Don't fail the order if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: formattedOrder,
    });
  } catch (error) {
    console.error('createOrder error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating order',
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { includeAll, email } = req.query;
    
    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          product_id,
          name,
          price,
          quantity,
          image
        )
      `);
    
    if (req.user && req.user.role === 'admin') {
      // Admin can see all orders, but exclude cancelled by default
      if (!includeAll) {
        query = query.neq('status', 'Cancelled');
      }
    } else if (req.user) {
      // Logged-in customers see their own orders
      query = query
        .eq('user_id', req.user.id)
        .in('payment_status', ['paid', 'pending'])
        .neq('status', 'Cancelled');
    } else if (email) {
      // Guest users can fetch orders by email
      query = query
        .eq('customer->>email', email)
        .in('payment_status', ['paid', 'pending'])
        .neq('status', 'Cancelled');
    } else {
      return res.status(401).json({
        success: false,
        message: 'Authentication required or email parameter needed',
      });
    }

    query = query.order('created_at', { ascending: false });

    const { data: orders, error } = await query;

    if (error) throw error;

    // Format orders for response (match MongoDB format)
    const formattedOrders = orders.map(order => ({
      id: order.order_id,
      orderId: order.order_id,
      items: order.order_items.map(item => ({
        productId: item.product_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      total: order.total,
      customer: order.customer,
      status: order.status,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      transactionRef: order.transaction_ref,
      checkoutUrl: order.checkout_url,
      paidAt: order.paid_at,
      couponCode: order.coupon_code,
      discount: order.discount,
      date: order.created_at,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    }));

    res.json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders,
    });
  } catch (error) {
    console.error('getOrders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching orders',
    });
  }
};

export const getOrder = async (req, res) => {
  try {
    const { data: order, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          product_id,
          name,
          price,
          quantity,
          image
        )
      `)
      .eq('order_id', req.params.id)
      .single();

    if (error || !order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // SECURITY FIX: Handle unauthenticated users (optionalAuth middleware)
    if (!req.user) {
      // Guest users must provide email to verify ownership
      const { email } = req.query;
      if (!email || order.customer.email.toLowerCase() !== email.toLowerCase()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this order',
        });
      }
    } else if (req.user.role !== 'admin' && String(order.user_id) !== req.user.id) {
      // Authenticated users must own the order or be admin
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    // Format order for response
    const formattedOrder = {
      id: order.order_id,
      orderId: order.order_id,
      items: order.order_items.map(item => ({
        productId: item.product_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      total: order.total,
      customer: order.customer,
      status: order.status,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      transactionRef: order.transaction_ref,
      checkoutUrl: order.checkout_url,
      paidAt: order.paid_at,
      couponCode: order.coupon_code,
      discount: order.discount,
      date: order.created_at,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    };

    res.json({
      success: true,
      data: formattedOrder,
    });
  } catch (error) {
    console.error('getOrder error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching order',
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value',
      });
    }

    const { data: order, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('order_id', req.params.id)
      .select(`
        *,
        order_items (
          id,
          product_id,
          name,
          price,
          quantity,
          image
        )
      `)
      .single();

    if (error || !order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Format order for response
    const formattedOrder = {
      id: order.order_id,
      orderId: order.order_id,
      items: order.order_items.map(item => ({
        productId: item.product_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      total: order.total,
      customer: order.customer,
      status: order.status,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      date: order.created_at,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    };

    // Emit socket event for order status update
    const io = req.app.get('io');
    io.emit('order:updated', formattedOrder);

    // Send status update email
    try {
      const emailData = emailTemplates.orderStatusUpdate(formattedOrder, order.customer, status);
      await sendEmail({
        to: order.customer.email,
        ...emailData,
      });
    } catch (emailError) {
      console.error('Email send error:', emailError);
    }

    res.json({
      success: true,
      message: 'Order status updated',
      data: formattedOrder,
    });
  } catch (error) {
    console.error('updateOrderStatus error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating order',
    });
  }
};

// Clean up old cancelled/failed orders (older than 24 hours)
export const cleanupCancelledOrders = async () => {
  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    const { error, count } = await supabase
      .from('orders')
      .delete()
      .eq('status', 'Cancelled')
      .eq('payment_status', 'failed')
      .lt('created_at', oneDayAgo);

    if (error) {
      console.error('Cleanup error:', error);
      return 0;
    }

    console.log(`✓ Cleaned up ${count || 0} cancelled orders`);
    return count || 0;
  } catch (error) {
    console.error('Cleanup error:', error);
    return 0;
  }
};
