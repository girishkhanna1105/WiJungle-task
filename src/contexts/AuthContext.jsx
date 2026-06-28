import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/authApi';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const savedUser = localStorage.getItem('taskboard_user');
    const savedToken = localStorage.getItem('taskboard_token');
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (e) {
        localStorage.removeItem('taskboard_user');
        localStorage.removeItem('taskboard_token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authApi.login(email, password);
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('taskboard_user', JSON.stringify(data.user));
      localStorage.setItem('taskboard_token', data.token);
      addToast('Logged in successfully.', 'success');
      return true;
    } catch (err) {
      addToast(err.message || 'Login failed. Please check your credentials.', 'error');
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('taskboard_user');
    localStorage.removeItem('taskboard_token');
    addToast('Logged out successfully.', 'info');
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, logout, isLoading }}>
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
