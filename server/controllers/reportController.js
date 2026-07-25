import { supabase } from '../config/supabase.js';

export const getReports = async (req, res) => {
  try {
    const { data: orders } = await supabase.from('orders').select('status, total, created_at');
    const { data: products } = await supabase.from('products').select('category');
    const { count: totalUsers } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true });

    const allOrders = orders || [];
    const allProducts = products || [];

    const completedOrders = allOrders.filter(o => o.status === 'Delivered');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);

    const orderValues = allOrders.map(o => o.total);
    const avgOrderValue = orderValues.length
      ? Math.round(orderValues.reduce((a, b) => a + b, 0) / orderValues.length)
      : 0;

    const today = new Date();
    const last14Days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (13 - i));
      return d.toDateString();
    });

    const salesData = last14Days.map(dateStr => {
      const dayOrders = allOrders.filter(o => {
        const oDate = new Date(o.created_at).toDateString();
        return oDate === dateStr && o.status === 'Delivered';
      });
      return Math.round(dayOrders.reduce((sum, o) => sum + o.total, 0) / 1000);
    });

    const categoryCounts = {};
    allProducts.forEach(p => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });
    const totalProducts = allProducts.length || 1;
    const topCategories = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      value: Math.round((count / totalProducts) * 100),
    }));

    // Period-over-period changes
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const currentPeriodOrders = allOrders.filter(o => new Date(o.created_at) >= thirtyDaysAgo);
    const currentPeriodCompleted = currentPeriodOrders.filter(o => o.status === 'Delivered');
    const currentPeriodRevenue = currentPeriodCompleted.reduce((sum, o) => sum + o.total, 0);

    const previousPeriodOrders = allOrders.filter(o => {
      const date = new Date(o.created_at);
      return date >= sixtyDaysAgo && date < thirtyDaysAgo;
    });
    const previousPeriodCompleted = previousPeriodOrders.filter(o => o.status === 'Delivered');
    const previousPeriodRevenue = previousPeriodCompleted.reduce((sum, o) => sum + o.total, 0);

    const revenueChange = previousPeriodRevenue > 0
      ? Math.round(((currentPeriodRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100)
      : 0;
    
    const ordersChange = previousPeriodCompleted.length > 0
      ? Math.round(((currentPeriodCompleted.length - previousPeriodCompleted.length) / previousPeriodCompleted.length) * 100)
      : 0;

    const { count: recentUsers } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());

    const { count: previousUsers } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', sixtyDaysAgo.toISOString())
      .lt('created_at', thirtyDaysAgo.toISOString());

    const customerChange = (previousUsers || 0) > 0
      ? Math.round(((recentUsers - previousUsers) / previousUsers) * 100)
      : 0;

    const currentAvgOrder = currentPeriodOrders.length > 0
      ? currentPeriodOrders.reduce((sum, o) => sum + o.total, 0) / currentPeriodOrders.length
      : 0;
    const previousAvgOrder = previousPeriodOrders.length > 0
      ? previousPeriodOrders.reduce((sum, o) => sum + o.total, 0) / previousPeriodOrders.length
      : 0;
    const avgOrderChange = previousAvgOrder > 0
      ? Math.round(((currentAvgOrder - previousAvgOrder) / previousAvgOrder) * 100)
      : 0;

    const formatChange = (change) => {
      if (change === 0) return '0%';
      return change > 0 ? `+${change}%` : `${change}%`;
    };

    res.json({
      success: true,
      data: {
        metrics: [
          {
            title: 'Total revenue',
            value: totalRevenue.toLocaleString(),
            change: formatChange(revenueChange),
            icon: 'DollarSign',
            color: 'from-brand-500 to-pink-500',
          },
          {
            title: 'Orders completed',
            value: completedOrders.length.toLocaleString(),
            change: formatChange(ordersChange),
            icon: 'ShoppingBag',
            color: 'from-accent-500 to-brand-500',
          },
          {
            title: 'New customers',
            value: ((totalUsers || 1) - 1).toLocaleString(),
            change: formatChange(customerChange),
            icon: 'Users',
            color: 'from-emerald-500 to-accent-500',
          },
          {
            title: 'Avg. order value',
            value: avgOrderValue.toLocaleString(),
            change: formatChange(avgOrderChange),
            icon: 'TrendingUp',
            color: 'from-amber-500 to-rose-500',
          },
        ],
        salesData,
        topCategories: topCategories.length ? topCategories : [
          { name: 'Electronics', value: 58 },
          { name: 'Fashion', value: 24 },
          { name: 'Home', value: 18 },
        ],
        totalOrders: allOrders.length,
      },
    });
  } catch (error) {
    console.error('getReports error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching reports' });
  }
};

export const getHomeStats = async (req, res) => {
  try {
    const { count: totalCustomers } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .neq('role', 'admin');

    const { data: reviews } = await supabase
      .from('reviews')
      .select('rating');

    const avgRating = (reviews || []).length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

    let customerDisplay;
    const count = totalCustomers || 0;
    if (count >= 1000) {
      customerDisplay = `${Math.floor(count / 1000)}K+`;
    } else if (count > 0) {
      customerDisplay = `${count}`;
    } else {
      customerDisplay = '0';
    }

    res.json({
      success: true,
      data: {
        customers: customerDisplay,
        customersCount: count,
        rating: avgRating,
        reviewCount: (reviews || []).length,
      },
    });
  } catch (error) {
    console.error('getHomeStats error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching home stats' });
  }
};
