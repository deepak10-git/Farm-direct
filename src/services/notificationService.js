import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const notificationService = {
  async getNotifications(role, recipientId) {
    if (USE_DEMO_DATA) {
      return demoRepository.getNotifications(role, recipientId);
    }
    const response = await apiClient.get('/notifications');
    return response.data;
  },

  async markAsRead(id) {
    if (USE_DEMO_DATA) {
      return demoRepository.markNotificationRead(id);
    }
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  }
};
