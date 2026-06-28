import api from './api';

export const boardApi = {
  getBoardsByWorkspace: async (workspaceId) => {
    const response = await api.get('/boards', { params: { workspaceId } });
    return response.data;
  },
  
  getBoard: async (boardId) => {
    const response = await api.get(`/board/${boardId}`);
    return response.data;
  },

  getPublicBoard: async (boardId) => {
    const response = await api.get(`/public/board/${boardId}`);
    return response.data;
  },

  getActivities: async (workspaceId, boardId) => {
    const response = await api.get('/activities', { params: { workspaceId, boardId } });
    return response.data;
  },

  simulateActivity: async (workspaceId, boardId) => {
    const response = await api.post('/activities/simulate', { workspaceId, boardId });
    return response.data;
  },

  createBoard: async (workspaceId, name) => {
    const response = await api.post('/board', { workspaceId, name });
    return response.data;
  }
};
