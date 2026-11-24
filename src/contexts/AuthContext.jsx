import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check initial user from storage
    const storedUser = localStorage.getItem('farmdirect_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse user data from storage:', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      const data = await authService.login(credentials);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name || 'User'}!`);
      return data.user;
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check credentials.');
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      setUser(data.user);
      toast.success('Registration successful!');
      return data.user;
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
      throw err;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    toast.success('Signed out successfully.');
  };

  const quickDemoLogin = async (role = 'farmer') => {
    let credentials = { role };
    if (role === 'farmer') {
      credentials.phone = '9876543210';
      credentials.name = 'Ramesh Gowda';
    } else if (role === 'buyer') {
      credentials.phone = '9123456780';
      credentials.name = 'Priya Sharma';
    } else if (role === 'admin') {
      credentials.phone = '9999999999';
      credentials.name = 'Dr. Arvind Rao';
    }
    return login(credentials);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        quickDemoLogin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
