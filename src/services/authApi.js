import api from './api';

export const authApi = {
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    return response.data;
  },
  
  // Simulated verification of current local session
  getCurrentUser: () => {
    const userStr = localStorage.getItem('taskboard_user');
    const token = localStorage.getItem('taskboard_token');
    if (userStr && token) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  }
};
