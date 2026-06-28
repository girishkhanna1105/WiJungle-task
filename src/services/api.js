import axios from 'axios';
import { getDB, saveDB, generateMockActivity } from '../mock/mockData';

// Create central API client instance
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Request interceptor to append authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('taskboard_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling common error formats
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize client side error response format
    const customError = {
      message: error.message || 'An unexpected error occurred.',
      status: error.response?.status || 500,
      data: error.response?.data || null,
    };
    return Promise.reject(customError);
  }
);

// Custom Axios Adapter to intercept mock API requests and handle in-memory / localStorage DB
api.defaults.adapter = async (config) => {
  // Simulate network loading delay (300ms to 600ms)
  const delay = Math.floor(Math.random() * 300) + 300;
  await new Promise((resolve) => setTimeout(resolve, delay));

  const db = getDB();
  const { url, method, data, params, headers } = config;
  
  // Clean URL to handle potential queries
  const cleanUrl = url.replace('/api', '').split('?')[0];

  try {
    // ---------------------------------------------
    // AUTHENTICATION
    // ---------------------------------------------
    if (cleanUrl === '/login' && method === 'post') {
      const { email, password } = JSON.parse(data);
      const user = db.users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        return mockResponse(401, { message: 'Invalid email or password.' });
      }
      return mockResponse(200, {
        token: 'mock-jwt-token-xyz-12345',
        user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar }
      });
    }

    // Check auth for protected routes: Only write operations require a token
    const authHeader = headers.Authorization || headers.authorization;
    const isWriteMethod = ['post', 'patch', 'delete'].includes(method.toLowerCase());
    const isLoginSim = cleanUrl === '/login';

    if (isWriteMethod && !isLoginSim && (!authHeader || !authHeader.startsWith('Bearer '))) {
      return mockResponse(401, { message: 'Unauthorized. Missing or invalid token.' });
    }


    // ---------------------------------------------
    // WORKSPACES
    // ---------------------------------------------
    if (cleanUrl === '/workspaces' && method === 'get') {
      return mockResponse(200, db.workspaces);
    }

    if (cleanUrl === '/workspace' && method === 'post') {
      const { name } = JSON.parse(data);
      if (!name || !name.trim()) {
        return mockResponse(400, { message: 'Workspace name is required.' });
      }

      const newWorkspace = {
        id: `ws-${Date.now()}`,
        name: name.trim(),
        boards: []
      };

      db.workspaces.push(newWorkspace);
      saveDB(db);
      return mockResponse(201, newWorkspace);
    }

    // ---------------------------------------------
    // BOARDS
    // ---------------------------------------------
    if (cleanUrl === '/boards' && method === 'get') {
      const workspaceId = params?.workspaceId;
      if (!workspaceId) {
        return mockResponse(400, { message: 'workspaceId query parameter is required.' });
      }
      const boards = db.boards.filter(b => b.workspaceId === workspaceId);
      return mockResponse(200, boards);
    }

    if (cleanUrl.startsWith('/board/') && method === 'get') {
      const boardId = cleanUrl.split('/board/')[1];
      const board = db.boards.find(b => b.id === boardId);
      if (!board) {
        return mockResponse(404, { message: `Board with ID ${boardId} not found.` });
      }
      return mockResponse(200, board);
    }

    if (cleanUrl === '/board' && method === 'post') {
      const { workspaceId, name } = JSON.parse(data);
      if (!name || !name.trim()) {
        return mockResponse(400, { message: 'Board name is required.' });
      }

      const newBoard = {
        id: `b-${Date.now()}`,
        workspaceId,
        name: name.trim(),
        columns: [
          { id: 'todo', title: 'Todo', taskIds: [] },
          { id: 'in_progress', title: 'In Progress', taskIds: [] },
          { id: 'review', title: 'Review', taskIds: [] },
          { id: 'done', title: 'Done', taskIds: [] }
        ]
      };

      db.boards.push(newBoard);

      // Append to the workspace's boards list
      const ws = db.workspaces.find(w => w.id === workspaceId);
      if (ws) {
        ws.boards.push(newBoard.id);
      }

      saveDB(db);
      return mockResponse(201, newBoard);
    }

    // ---------------------------------------------
    // TASKS
    // ---------------------------------------------
    if (cleanUrl === '/task' && method === 'post') {
      const taskInput = JSON.parse(data);
      
      // Validation checks
      if (!taskInput.title || !taskInput.title.trim()) {
        return mockResponse(400, { message: 'Task title is required.' });
      }
      if (!taskInput.boardId || !taskInput.columnId) {
        return mockResponse(400, { message: 'Board ID and Column ID are required.' });
      }

      const newTask = {
        id: `t-${Date.now()}`,
        title: taskInput.title.trim(),
        description: (taskInput.description || '').trim(),
        status: taskInput.columnId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Add to tasks list
      db.tasks.push(newTask);

      // Append to the board's column
      const board = db.boards.find(b => b.id === taskInput.boardId);
      if (!board) {
        return mockResponse(404, { message: 'Board not found' });
      }
      const column = board.columns.find(c => c.id === taskInput.columnId);
      if (!column) {
        return mockResponse(404, { message: 'Column not found' });
      }
      column.taskIds.push(newTask.id);

      // Log Activity
      db.activities.unshift({
        id: `act-${Date.now()}`,
        workspaceId: board.workspaceId,
        boardId: board.id,
        text: `Girish Khanna created task "${newTask.title}"`,
        timestamp: new Date().toISOString()
      });

      saveDB(db);
      return mockResponse(201, newTask);
    }

    if (cleanUrl.startsWith('/task/') && method === 'patch') {
      const taskId = cleanUrl.split('/task/')[1];
      const taskUpdates = JSON.parse(data);
      
      const taskIndex = db.tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) {
        return mockResponse(404, { message: `Task with ID ${taskId} not found.` });
      }

      const oldTask = db.tasks[taskIndex];
      const updatedTask = {
        ...oldTask,
        ...taskUpdates,
        updatedAt: new Date().toISOString()
      };

      if (taskUpdates.title !== undefined) {
        if (!taskUpdates.title || !taskUpdates.title.trim()) {
          return mockResponse(400, { message: 'Task title cannot be empty.' });
        }
        updatedTask.title = taskUpdates.title.trim();
      }

      if (taskUpdates.description !== undefined) {
        updatedTask.description = taskUpdates.description.trim();
      }

      db.tasks[taskIndex] = updatedTask;

      // Handle movement between columns / reordering
      if (taskUpdates.columnId && taskUpdates.boardId) {
        const board = db.boards.find(b => b.id === taskUpdates.boardId);
        if (board) {
          // Remove from original column if it changed
          board.columns.forEach(col => {
            col.taskIds = col.taskIds.filter(id => id !== taskId);
          });

          // Add to new column at index or append
          const targetCol = board.columns.find(c => c.id === taskUpdates.columnId);
          if (targetCol) {
            const index = taskUpdates.position !== undefined ? taskUpdates.position : targetCol.taskIds.length;
            targetCol.taskIds.splice(index, 0, taskId);
          }
          updatedTask.status = taskUpdates.columnId;
        }

        // Log Movement Activity
        if (oldTask.status !== taskUpdates.columnId) {
          const board = db.boards.find(b => b.id === taskUpdates.boardId);
          db.activities.unshift({
            id: `act-${Date.now()}`,
            workspaceId: board?.workspaceId,
            boardId: taskUpdates.boardId,
            text: `Girish Khanna moved "${updatedTask.title}" to ${getColumnName(taskUpdates.columnId)}`,
            timestamp: new Date().toISOString()
          });
        }
      } else if (taskUpdates.taskIdsOrder && taskUpdates.columnId && taskUpdates.boardId) {
        // Just reordering inside the same column
        const board = db.boards.find(b => b.id === taskUpdates.boardId);
        if (board) {
          const targetCol = board.columns.find(c => c.id === taskUpdates.columnId);
          if (targetCol) {
            targetCol.taskIds = taskUpdates.taskIdsOrder;
          }
        }
      } else if (taskUpdates.title !== undefined || taskUpdates.description !== undefined) {
        // Log Update Activity
        const board = db.boards.find(b => b.columns.some(col => col.taskIds.includes(taskId)));
        db.activities.unshift({
          id: `act-${Date.now()}`,
          workspaceId: board?.workspaceId,
          boardId: board?.id,
          text: `Girish Khanna updated task "${updatedTask.title}"`,
          timestamp: new Date().toISOString()
        });
      }

      saveDB(db);
      return mockResponse(200, updatedTask);
    }

    if (cleanUrl.startsWith('/task/') && method === 'delete') {
      const taskId = cleanUrl.split('/task/')[1];
      const task = db.tasks.find(t => t.id === taskId);
      
      if (!task) {
        return mockResponse(404, { message: `Task with ID ${taskId} not found.` });
      }

      // Remove from tasks list
      db.tasks = db.tasks.filter(t => t.id !== taskId);

      // Remove from boards' columns
      let affectedBoard = null;
      db.boards.forEach(board => {
        board.columns.forEach(col => {
          if (col.taskIds.includes(taskId)) {
            col.taskIds = col.taskIds.filter(id => id !== taskId);
            affectedBoard = board;
          }
        });
      });

      // Log Delete Activity
      if (affectedBoard) {
        db.activities.unshift({
          id: `act-${Date.now()}`,
          workspaceId: affectedBoard.workspaceId,
          boardId: affectedBoard.id,
          text: `Girish Khanna deleted task "${task.title}"`,
          timestamp: new Date().toISOString()
        });
      }

      saveDB(db);
      return mockResponse(200, { message: 'Task deleted successfully.' });
    }

    // ---------------------------------------------
    // PUBLIC VIEW
    // ---------------------------------------------
    if (cleanUrl.startsWith('/public/board/') && method === 'get') {
      const boardId = cleanUrl.split('/public/board/')[1];
      const board = db.boards.find(b => b.id === boardId);
      if (!board) {
        return mockResponse(404, { message: `Public board with ID ${boardId} not found.` });
      }
      
      // Gather all associated tasks for this board
      const taskIds = board.columns.flatMap(c => c.taskIds);
      const boardTasks = db.tasks.filter(t => taskIds.includes(t.id));

      return mockResponse(200, {
        board,
        tasks: boardTasks
      });
    }

    // ---------------------------------------------
    // ACTIVITIES & BACKGROUND EVENTS
    // ---------------------------------------------
    if (cleanUrl === '/activities' && method === 'get') {
      const workspaceId = params?.workspaceId;
      const boardId = params?.boardId;
      
      let filtered = db.activities;
      if (workspaceId) {
        filtered = filtered.filter(a => a.workspaceId === workspaceId);
      }
      if (boardId) {
        filtered = filtered.filter(a => a.boardId === boardId);
      }
      return mockResponse(200, filtered.slice(0, 15)); // Return top 15
    }

    if (cleanUrl === '/activities/simulate' && method === 'post') {
      const { workspaceId, boardId } = JSON.parse(data || '{}');
      const newActivity = generateMockActivity(workspaceId, boardId);
      return mockResponse(200, newActivity);
    }

    // Fallback 404
    return mockResponse(404, { message: `Mock API route ${method.toUpperCase()} ${cleanUrl} not found.` });

  } catch (err) {
    return mockResponse(500, { message: 'Internal Server Error in Mock DB Adapter', details: err.message });
  }
};

// Helpers for mock response mapping
function mockResponse(status, data) {
  const isSuccess = status >= 200 && status < 300;
  const response = {
    data,
    status,
    statusText: isSuccess ? 'OK' : 'Error',
    headers: {},
    config: {},
  };

  if (isSuccess) {
    return Promise.resolve(response);
  } else {
    // Build an Axios error wrapper
    const error = new Error(`Request failed with status code ${status}`);
    error.response = response;
    error.status = status;
    return Promise.reject(error);
  }
}

function getColumnName(colId) {
  switch (colId) {
    case 'todo': return 'Todo';
    case 'in_progress': return 'In Progress';
    case 'review': return 'Review';
    case 'done': return 'Done';
    default: return colId;
  }
}

export default api;
