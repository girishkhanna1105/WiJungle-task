import api from './api';

export const workspaceApi = {
  getWorkspaces: async () => {
    const response = await api.get('/workspaces');
    return response.data;
  },

  createWorkspace: async (name) => {
    const response = await api.post('/workspace', { name });
    return response.data;
  }
};
