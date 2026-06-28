import api from './api';

export const taskApi = {
  createTask: async (boardId, columnId, title, description = '') => {
    const response = await api.post('/task', { boardId, columnId, title, description });
    return response.data;
  },

  updateTask: async (taskId, updates) => {
    const response = await api.patch(`/task/${taskId}`, updates);
    return response.data;
  },

  deleteTask: async (taskId) => {
    const response = await api.delete(`/task/${taskId}`);
    return response.data;
  },

  // Extra helper to get single task details if needed (locally we resolve from board or global list)
  getTasks: async () => {
    // In our mock database, we get tasks loaded via public board or via local DB state.
    // However, we can also fetch all tasks, but normally we load board details,
    // which has column ids. Tasks can be retrieved from local state.
  }
};
