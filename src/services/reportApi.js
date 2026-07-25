import api from './api';

export const fetchReports = async () => {
  const { data } = await api.get('/reports');
  return data.data;
};
