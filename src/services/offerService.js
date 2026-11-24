import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const offerService = {
  async getOffers(filters = {}) {
    if (USE_DEMO_DATA) {
      return demoRepository.getOffers(filters);
    }
    const response = await apiClient.get('/offers', { params: filters });
    return response.data;
  },

  async submitOffer(offerData) {
    if (USE_DEMO_DATA) {
      return demoRepository.createOffer(offerData);
    }
    const response = await apiClient.post('/offers', offerData);
    return response.data;
  },

  async respondToOffer(offerId, responseData) {
    if (USE_DEMO_DATA) {
      return demoRepository.respondOffer(offerId, responseData);
    }
    const response = await apiClient.patch(`/offers/${offerId}/respond`, responseData);
    return response.data;
  }
};
