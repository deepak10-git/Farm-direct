import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

async function withDemoFallback(apiCall, demoFallback) {
  if (USE_DEMO_DATA) {
    return demoFallback();
  }
  try {
    return await apiCall();
  } catch (err) {
    // Fall back to local demo repository when /orders backend endpoints are not yet available
    const status = err?.response?.status;
    if (!err?.response || status === 404 || status === 501) {
      return demoFallback();
    }
    throw err;
  }
}

export const orderService = {
  async getOrders(filters = {}) {
    return withDemoFallback(
      async () => {
        const response = await apiClient.get('/orders', { params: filters });
        return response.data;
      },
      () => demoRepository.getOrders(filters)
    );
  },

  async getOrderById(id) {
    return withDemoFallback(
      async () => {
        const response = await apiClient.get(`/orders/${id}`);
        return response.data;
      },
      () => demoRepository.getOrderById(id)
    );
  },

  async createOrder(orderData) {
    return withDemoFallback(
      async () => {
        const response = await apiClient.post('/orders', orderData);
        return response.data;
      },
      () => demoRepository.createOrder(orderData)
    );
  },

  async updateOrderStatus(id, newStatus) {
    return withDemoFallback(
      async () => {
        const response = await apiClient.patch(`/orders/${id}/status`, { status: newStatus });
        return response.data;
      },
      () => demoRepository.updateOrderStatus(id, newStatus)
    );
  },

  async discardPendingOrder(id) {
    return withDemoFallback(
      async () => {
        const response = await apiClient.delete(`/orders/${id}`);
        return response.data;
      },
      () => demoRepository.discardPendingOrder(id)
    );
  }
};
