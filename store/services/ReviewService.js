// services/ReviewService.js
import api from "../api/appApi";

const ReviewService = {
  // GET /products/:productId/reviews - Get all reviews for a product
  // BaseURL already has /api/v1, so we just need /products/...
  getProductReviews: async (productId, params = {}) => {
    try {
      console.log('📡 Fetching reviews from:', `/products/${productId}/reviews`);
      const response = await api.get(`/products/${productId}/reviews`, {
        params
      });
      return response;
    } catch (error) {
      console.error('❌ getProductReviews error:', error);
      throw error;
    }
  },

  // GET /reviews/:id - Get single review
  getReview: async (reviewId) => {
    try {
      const response = await api.get(`/reviews/${reviewId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // POST /products/:productId/reviews - Create new review
  createReview: async (productId, reviewData) => {
    try {
      const response = await api.post(`/products/${productId}/reviews`, reviewData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // PUT /reviews/:id - Update review
  updateReview: async (reviewId, reviewData) => {
    try {
      const response = await api.put(`/reviews/${reviewId}`, reviewData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // DELETE /reviews/:id - Delete review
  deleteReview: async (reviewId) => {
    try {
      const response = await api.delete(`/reviews/${reviewId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // POST /reviews/:id/helpful - Mark review as helpful
  markHelpful: async (reviewId) => {
    try {
      const response = await api.post(`/reviews/${reviewId}/helpful`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // GET /users/me/reviews - Get user's reviews
  getUserReviews: async (params = {}) => {
    try {
      const response = await api.get('/users/me/reviews', { params });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default ReviewService;