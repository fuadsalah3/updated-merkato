import { supabase } from '../config/supabase.js';

export const getAllCustomers = async (req, res) => {
  try {
    const { data: customers, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .eq('role', 'customer')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Get order counts for each customer
    const customersWithStats = await Promise.all(
      customers.map(async (customer) => {
        const { count: orderCount } = await supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('customer->>email', customer.email);

        const { data: orders } = await supabase
          .from('orders')
          .select('total')
          .eq('customer->>email', customer.email);

        const totalSpent = (orders || []).reduce((sum, order) => sum + (order.total || 0), 0);
        
        return {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          role: customer.role,
          joinedAt: customer.created_at,
          orderCount: orderCount || 0,
          totalSpent,
        };
      })
    );

    res.json({ success: true, data: customersWithStats });
  } catch (error) {
    console.error('getAllCustomers error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customers' });
  }
};

export const getCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: customer, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .eq('id', id)
      .single();

    if (error || !customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const { data: orders } = await supabase
      .from('orders')
      .select('order_id, total, status, created_at')
      .eq('customer->>email', customer.email)
      .order('created_at', { ascending: false });
    
    const totalSpent = (orders || []).reduce((sum, order) => sum + (order.total || 0), 0);

    res.json({
      success: true,
      data: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
        joinedAt: customer.created_at,
        orderCount: (orders || []).length,
        totalSpent,
        orders: (orders || []).map(order => ({
          id: order.id,
          orderId: order.order_id,
          total: order.total,
          status: order.status,
          date: order.created_at,
        })),
      },
    });
  } catch (error) {
    console.error('getCustomer error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customer' });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const { data: customer, error: findError } = await supabase
      .from('users')
      .select('id, name, email, role')
      .eq('id', id)
      .single();

    if (findError || !customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (email && email !== customer.email) {
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existing) {
        return res.status(400).json({ success: false, message: 'Email already in use' });
      }
    }

    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;

    const { data: updated, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('id, name, email, role')
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: updated,
      message: 'Customer updated successfully',
    });
  } catch (error) {
    console.error('updateCustomer error:', error);
    res.status(500).json({ success: false, message: 'Server error updating customer' });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: customer, error: findError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', id)
      .single();

    if (findError || !customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (customer.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete admin users' });
    }

    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('deleteCustomer error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting customer' });
  }
};

export const getCustomerStats = async (req, res) => {
  try {
    const { count: totalCustomers } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'customer');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { count: newCustomers } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'customer')
      .gte('created_at', thirtyDaysAgo.toISOString());

    // Get all customers with their order data for top customers
    const { data: customers } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('role', 'customer');

    const customersWithOrders = await Promise.all(
      (customers || []).map(async (customer) => {
        const { data: orders } = await supabase
          .from('orders')
          .select('total')
          .eq('customer->>email', customer.email);
        const totalSpent = (orders || []).reduce((sum, order) => sum + (order.total || 0), 0);
        return { customer, totalSpent, orderCount: (orders || []).length };
      })
    );

    const topCustomers = customersWithOrders
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5)
      .map(({ customer, totalSpent, orderCount }) => ({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        totalSpent,
        orderCount,
      }));

    res.json({
      success: true,
      data: {
        totalCustomers: totalCustomers || 0,
        newCustomers: newCustomers || 0,
        topCustomers,
      },
    });
  } catch (error) {
    console.error('getCustomerStats error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching customer stats' });
  }
};
