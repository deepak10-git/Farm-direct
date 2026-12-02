import apiClient, { USE_DEMO_DATA } from './apiClient';
import { demoRepository } from '../repositories/demoRepository';

export const productService = {
  async getProducts(filters = {}) {
    if (USE_DEMO_DATA) {
      return demoRepository.getCrops(filters);
    }
    const response = await apiClient.get('/products', { params: filters });
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
  },

  async getProductById(id) {
    if (USE_DEMO_DATA) {
      return demoRepository.getCropById(id);
    }
    const response = await apiClient.get(`/products/${id}`);
    return response.data?.data || response.data;
  },

  async createProduct(productData) {
    if (USE_DEMO_DATA) {
      return demoRepository.createCrop(productData);
    }
    const response = await apiClient.post('/products', productData);
    return response.data;
  },

  async updateProduct(id, updateData) {
    if (USE_DEMO_DATA) {
      return demoRepository.updateCrop(id, updateData);
    }
    const response = await apiClient.put(`/products/${id}`, updateData);
    return response.data;
  },

  async deleteProduct(id) {
    if (USE_DEMO_DATA) {
      return demoRepository.deleteCrop(id);
    }
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
  }
};
