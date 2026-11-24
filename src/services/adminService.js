import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const adminService = {
  async getMetrics() {
    if (USE_DEMO_DATA) {
      return demoRepository.getAdminMetrics();
    }
    const response = await apiClient.get('/admin/metrics');
    return response.data;
  },

  async getFarmers() {
    if (USE_DEMO_DATA) {
      return demoRepository.getFarmers();
    }
    const response = await apiClient.get('/admin/farmers');
    return response.data;
  },

  async toggleFarmerVerification(farmerId) {
    if (USE_DEMO_DATA) {
      return demoRepository.toggleFarmerVerification(farmerId);
    }
    const response = await apiClient.patch(`/admin/farmers/${farmerId}/verify`);
    return response.data;
  },

  async toggleCropVisibility(cropId) {
    if (USE_DEMO_DATA) {
      return demoRepository.toggleCropVisibility(cropId);
    }
    const response = await apiClient.patch(`/admin/crops/${cropId}/visibility`);
    return response.data;
  }
};
