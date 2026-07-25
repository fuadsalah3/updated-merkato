import api from './api';

const mapCustomer = (c) => ({
  id: c.id || c._id,
  name: c.name,
  email: c.email,
  role: c.role,
  joinedAt: c.joinedAt || c.createdAt,
  orderCount: c.orderCount || 0,
  totalSpent: c.totalSpent || 0,
});

export const fetchCustomers = async () => {
  const { data } = await api.get('/customers');
  return (data.data || []).map(mapCustomer);
};

export const fetchCustomer = async (id) => {
  const { data } = await api.get(`/customers/${id}`);
  return {
    ...mapCustomer(data.data),
    orders: data.data.orders || [],
  };
};

export const updateCustomer = async (id, customerData) => {
  const { data } = await api.put(`/customers/${id}`, customerData);
  return mapCustomer(data.data);
};

export const deleteCustomer = async (id) => {
  await api.delete(`/customers/${id}`);
};

export const fetchCustomerStats = async () => {
  const { data } = await api.get('/customers/stats');
  return data.data;
};
