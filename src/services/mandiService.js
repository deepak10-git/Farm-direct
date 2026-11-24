import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const mandiService = {
  async getMandiPrices(filters = {}) {
    if (USE_DEMO_DATA) {
      return demoRepository.getMandiPrices(filters);
    }
    const response = await apiClient.get('/mandi/prices', { params: filters });
    return response.data;
  },

  async getMarkets() {
    if (USE_DEMO_DATA) {
      return demoRepository.getMandiMarkets();
    }
    const response = await apiClient.get('/mandi/markets');
    return response.data;
  },

  async getPriceTrends(crop, days = 7) {
    if (USE_DEMO_DATA) {
      return demoRepository.getMandiHistory(crop, days);
    }
    const response = await apiClient.get('/mandi/trends', { params: { crop, days } });
    return response.data;
  }
};
