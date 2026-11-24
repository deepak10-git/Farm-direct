import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const orderService = {
  async getOrders(filters = {}) {
    if (USE_DEMO_DATA) {
      return demoRepository.getOrders(filters);
    }
    const response = await apiClient.get('/orders', { params: filters });
    return response.data;
  },

  async getOrderById(id) {
    if (USE_DEMO_DATA) {
      return demoRepository.getOrderById(id);
    }
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  async createOrder(orderData) {
    if (USE_DEMO_DATA) {
      return demoRepository.createOrder(orderData);
    }
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  async updateOrderStatus(id, newStatus) {
    if (USE_DEMO_DATA) {
      return demoRepository.updateOrderStatus(id, newStatus);
    }
    const response = await apiClient.patch(`/orders/${id}/status`, { status: newStatus });
    return response.data;
  }
};
