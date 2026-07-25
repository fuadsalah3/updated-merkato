import api from './api';

const mapOrder = (o) => ({
  id: o.id || o.orderId,
  items: (o.items || []).map(i => ({
    id: i.productId || i.id,
    name: i.name,
    price: i.price,
    quantity: i.quantity,
    image: i.image,
  })),
  total: o.total,
  customer: o.customer || {},
  status: o.status || 'Pending',
  date: o.createdAt || o.date,
});

export const createOrderApi = async (orderData) => {
  const { data } = await api.post('/orders', orderData);
  return mapOrder(data.data);
};

export const fetchOrders = async () => {
  const { data } = await api.get('/orders');
  return (data.data || []).map(mapOrder);
};

export const fetchOrder = async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return mapOrder(data.data);
};

export const updateOrderStatusApi = async (id, status) => {
  const { data } = await api.patch(`/orders/${id}/status`, { status });
  return mapOrder(data.data);
};
