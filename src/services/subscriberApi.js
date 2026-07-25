import api from './api';

export const subscribeEmail = async (email) => {
  const { data } = await api.post('/subscribe', { email });
  return data;
};

export const fetchSubscribers = async () => {
  const { data } = await api.get('/subscribe');
  return data.data || [];
};

export const deleteSubscriber = async (id) => {
  await api.delete(`/subscribe/${id}`);
};

export const fetchSubscriberStats = async () => {
  const { data } = await api.get('/subscribe/stats');
  return data.data;
};
