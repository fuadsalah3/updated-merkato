export const calculateDeliveryWindow = (orderDate) => {
  const date = new Date(orderDate);
  const deliveryDate = new Date(date);
  deliveryDate.setDate(deliveryDate.getDate() + 3);
  return deliveryDate.toDateString();
};

export const getStatusColor = (status) => {
  const colors = {
    'Pending': 'text-gray-500',
    'Processing': 'text-blue-500',
    'Shipped': 'text-yellow-600',
    'Delivered': 'text-green-600'
  };
  return colors[status] || 'text-secondary';
};

export const getNearestHub = () => {
  return { name: 'Addis Ababa Central Hub', lat: 9.0192, lng: 38.7525 };
};
