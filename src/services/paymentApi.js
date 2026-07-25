import client from './api';

export const initializePayment = async (paymentData) => {
  const response = await client.post('/payment/initialize', paymentData);
  return response.data;
};

export const verifyPayment = async (tx_ref) => {
  const response = await client.get(`/payment/verify/${tx_ref}`);
  return response.data;
};

export const getPaymentStatus = async (orderId) => {
  const response = await client.get(`/payment/status/${orderId}`);
  return response.data;
};
