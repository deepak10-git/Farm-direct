import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const reviewService = {
  async getReviews(cropId, farmerId) {
    if (USE_DEMO_DATA) {
      return demoRepository.getReviews(cropId, farmerId);
    }
    const response = await apiClient.get('/reviews', { params: { cropId, farmerId } });
    return response.data;
  },

  async addReview(reviewData) {
    if (USE_DEMO_DATA) {
      return demoRepository.createReview(reviewData);
    }
    const response = await apiClient.post('/reviews', reviewData);
    return response.data;
  }
};
