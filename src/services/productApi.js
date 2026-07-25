import api from './api';

const mapProduct = (p) => ({
  id: p._id || p.id,
  name: p.name,
  price: p.price,
  originalPrice: p.originalPrice || Math.round(p.price * 1.25),
  category: p.category || 'Miscellaneous',
  stock: p.stock ?? 1,
  rating: p.rating || 0,
  reviews: p.reviews || 0,
  badge: p.badge || null,
  description: p.description || '',
  image: p.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80',
  colors: p.colors || ['#a855f7', '#131326'],
});

export const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return (data.data || []).map(mapProduct);
};

export const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return mapProduct(data.data);
};

export const searchProductsApi = async (query) => {
  const { data } = await api.get('/products', { params: { search: query } });
  return (data.data || []).map(mapProduct);
};

export const createProduct = async (productData) => {
  const { data } = await api.post('/products', productData);
  return mapProduct(data.data);
};

export const updateProductApi = async (id, productData) => {
  const { data } = await api.put(`/products/${id}`, productData);
  return mapProduct(data.data);
};

export const deleteProductApi = async (id) => {
  await api.delete(`/products/${id}`);
};
