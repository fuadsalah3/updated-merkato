import client from './api';

// Get reviews for a product
export const getProductReviews = async (productId, params = {}) => {
  const query = new URLSearchParams(params).toString();
  const response = await client.get(`/reviews/product/${productId}?${query}`);
  return response.data;
};

// Create a review
export const createReview = async (reviewData) => {
  const response = await client.post('/reviews', reviewData);
  return response.data;
};

// Update a review
export const updateReview = async (reviewId, reviewData) => {
  const response = await client.put(`/reviews/${reviewId}`, reviewData);
  return response.data;
};

// Delete a review
export const deleteReview = async (reviewId) => {
  const response = await client.delete(`/reviews/${reviewId}`);
  return response.data;
};

// Mark review as helpful
export const markReviewHelpful = async (reviewId) => {
  const response = await client.post(`/reviews/${reviewId}/helpful`);
  return response.data;
};
