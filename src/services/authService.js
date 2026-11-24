import apiClient, { USE_DEMO_DATA } from './apiClient';
import { initialFarmers } from '../data/farmers';
import { initialBuyers, initialAdmin } from '../data/buyers';

export const authService = {
  async login(credentials) {
    if (USE_DEMO_DATA) {
      // Simulate network delay
      await new Promise((r) => setTimeout(r, 200));

      const { phone, password, role } = credentials;

      // Match demo accounts
      if (phone === '9876543210' || role === 'farmer') {
        const user = {
          ...initialFarmers[0],
          token: 'demo-farmer-jwt-token'
        };
        localStorage.setItem('farmdirect_user', JSON.stringify(user));
        localStorage.setItem('farmdirect_token', user.token);
        return { user, token: user.token };
      }

      if (phone === '9123456780' || role === 'buyer') {
        const user = {
          ...initialBuyers[0],
          token: 'demo-buyer-jwt-token'
        };
        localStorage.setItem('farmdirect_user', JSON.stringify(user));
        localStorage.setItem('farmdirect_token', user.token);
        return { user, token: user.token };
      }

      if (phone === '9999999999' || role === 'admin') {
        const user = {
          ...initialAdmin,
          token: 'demo-admin-jwt-token'
        };
        localStorage.setItem('farmdirect_user', JSON.stringify(user));
        localStorage.setItem('farmdirect_token', user.token);
        return { user, token: user.token };
      }

      // Default fallback for any other phone number entered
      const fallbackUser = {
        id: `user-${Date.now()}`,
        name: credentials.name || 'Agri User',
        phone,
        role: role || 'farmer',
        location: 'Karnataka, India',
        token: 'demo-generic-jwt-token'
      };
      localStorage.setItem('farmdirect_user', JSON.stringify(fallbackUser));
      localStorage.setItem('farmdirect_token', fallbackUser.token);
      return { user: fallbackUser, token: fallbackUser.token };
    }

    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  async register(userData) {
    if (USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 250));
      const newUser = {
        id: `user-${Date.now()}`,
        name: userData.fullName,
        phone: userData.phone,
        role: userData.role,
        location: userData.location || 'Karnataka, India',
        language: userData.preferredLanguage || 'en',
        token: `demo-${userData.role}-jwt-token`
      };
      localStorage.setItem('farmdirect_user', JSON.stringify(newUser));
      localStorage.setItem('farmdirect_token', newUser.token);
      return { user: newUser, token: newUser.token };
    }

    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  async getCurrentUser() {
    const userStr = localStorage.getItem('farmdirect_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  logout() {
    localStorage.removeItem('farmdirect_user');
    localStorage.removeItem('farmdirect_token');
  }
};
