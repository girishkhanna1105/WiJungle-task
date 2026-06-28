// Mock database and local state store
const STORAGE_KEY = 'taskboard_mock_db';

const DEFAULT_DB = {
  users: [
    {
      id: 'usr-1',
      email: 'admin@example.com',
      password: 'password123',
      name: 'Girish Khanna',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
    }
  ],
  workspaces: [
    {
      id: 'ws-1',
      name: 'Engineering Workspace',
      boards: ['b-1', 'b-2']
    },
    {
      id: 'ws-2',
      name: 'Marketing Workspace',
      boards: ['b-3']
    }
  ],
  boards: [
    {
      id: 'b-1',
      workspaceId: 'ws-1',
      name: 'Sprint Board (Q3)',
      columns: [
        { id: 'todo', title: 'Todo', taskIds: ['t-1', 't-2'] },
        { id: 'in_progress', title: 'In Progress', taskIds: ['t-3'] },
        { id: 'review', title: 'Review', taskIds: ['t-4'] },
        { id: 'done', title: 'Done', taskIds: [] }
      ]
    },
    {
      id: 'b-2',
      workspaceId: 'ws-1',
      name: 'Product Roadmap',
      columns: [
        { id: 'todo', title: 'Todo', taskIds: [] },
        { id: 'in_progress', title: 'In Progress', taskIds: [] },
        { id: 'review', title: 'Review', taskIds: [] },
        { id: 'done', title: 'Done', taskIds: [] }
      ]
    },
    {
      id: 'b-3',
      workspaceId: 'ws-2',
      name: 'Social Media Campaign',
      columns: [
        { id: 'todo', title: 'Todo', taskIds: ['t-5'] },
        { id: 'in_progress', title: 'In Progress', taskIds: [] },
        { id: 'review', title: 'Review', taskIds: [] },
        { id: 'done', title: 'Done', taskIds: [] }
      ]
    }
  ],
  tasks: [
    {
      id: 't-1',
      title: 'Implement DnD Kit',
      description: 'Integrate DnD Kit for smooth column and card reordering. Ensure optimistic updates and error rollback work correctly.',
      status: 'todo',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 24).toISOString()
    },
    {
      id: 't-2',
      title: 'Create Reusable UI Kit',
      description: 'Design premium components for Button, Input, Modal, Toast, Badge, and Loader.',
      status: 'todo',
      createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 20).toISOString()
    },
    {
      id: 't-3',
      title: 'Configure Axios Mock Adapter',
      description: 'Bypass actual network requests with an Axios custom adapter that intercepts calls and returns mock data with latency.',
      status: 'in_progress',
      createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 9).toISOString()
    },
    {
      id: 't-4',
      title: 'Setup React Router & Protected Routes',
      description: 'Establish public layout, dashboard layout, login pages, and auth-protected routes.',
      status: 'review',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 't-5',
      title: 'Draft Campaign Copy',
      description: 'Draft initial Twitter and LinkedIn copies for the product launch.',
      status: 'todo',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ],
  activities: [
    {
      id: 'act-1',
      workspaceId: 'ws-1',
      boardId: 'b-1',
      text: 'Girish Khanna created task "Implement DnD Kit"',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'act-2',
      workspaceId: 'ws-1',
      boardId: 'b-1',
      text: 'Girish Khanna moved task "Setup React Router & Protected Routes" to Review',
      timestamp: new Date(Date.now() - 3600000 * 0.5).toISOString()
    }
  ]
};

// Load or Initialize DB with self-healing repairs
export const getDB = () => {
  const dbStr = localStorage.getItem(STORAGE_KEY);
  if (!dbStr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DB));
    return DEFAULT_DB;
  }
  
  const db = JSON.parse(dbStr);
  let updated = false;

  // Self-Healing Routine: Ensure task ID uniqueness and match status properties
  db.boards.forEach(board => {
    const seenTaskIds = new Set();
    board.columns.forEach(col => {
      const uniqueIds = [];
      col.taskIds.forEach(id => {
        if (!seenTaskIds.has(id)) {
          seenTaskIds.add(id);
          uniqueIds.push(id);
        } else {
          updated = true; // Duplicate task ID across columns found and pruned
        }
      });
      
      if (col.taskIds.length !== uniqueIds.length) {
        col.taskIds = uniqueIds;
      }

      // Sync status property with the actual column the task resides in
      col.taskIds.forEach(id => {
        const task = db.tasks.find(t => t.id === id);
        if (task && task.status !== col.id) {
          task.status = col.id;
          updated = true;
        }
      });
    });
  });

  if (updated) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  return db;
};

export const saveDB = (db) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

// Helpers for automated updates
const ACTIVITY_TEMPLATES = [
  { text: 'Girish Khanna updated task "Implement DnD Kit"', status: 'todo' },
  { text: 'Girish Khanna moved "Create Reusable UI Kit" to In Progress', status: 'in_progress' },
  { text: 'Girish Khanna created task "Write API Tests"', status: 'todo' },
  { text: 'Girish Khanna moved "Configure Axios Mock Adapter" to Review', status: 'review' }
];

export const generateMockActivity = (workspaceId, boardId) => {
  const db = getDB();
  
  let template = null;
  let taskToMove = null;
  let oldStatus = null;
  let newStatus = null;
  
  // Try up to 5 times to select an activity template that represents a real change
  for (let attempt = 0; attempt < 5; attempt++) {
    template = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
    if (template.text.includes('moved') && boardId) {
      taskToMove = db.tasks.find(t => 
        template.text.toLowerCase().includes(t.title.toLowerCase()) || 
        template.text.toLowerCase().includes(`"${t.title.toLowerCase()}"`)
      );
      if (taskToMove) {
        oldStatus = taskToMove.status;
        newStatus = template.status;
        if (oldStatus !== newStatus) {
          break; // Found a valid state-changing movement template
        }
      }
    } else {
      break; // Non-movement templates are always valid
    }
  }

  // Fallback to avoid logging no-op card moves if no valid templates are resolved
  if (template.text.includes('moved') && (!taskToMove || oldStatus === newStatus)) {
    template = { text: 'Girish Khanna updated project timeline details', status: null };
  }

  const newActivity = {
    id: `act-${Date.now()}`,
    workspaceId,
    boardId,
    text: template.text,
    timestamp: new Date().toISOString()
  };

  db.activities.unshift(newActivity);
  
  // Perform columns array shift only if we have a valid state change
  if (template.text.includes('moved') && boardId && taskToMove && oldStatus !== newStatus) {
    const board = db.boards.find(b => b.id === boardId);
    if (board) {
      board.columns.forEach(col => {
        col.taskIds = col.taskIds.filter(id => id !== taskToMove.id);
      });
      const newCol = board.columns.find(c => c.id === newStatus);
      if (newCol) {
        if (!newCol.taskIds.includes(taskToMove.id)) {
          newCol.taskIds.push(taskToMove.id);
        }
      }
      taskToMove.status = newStatus;
      taskToMove.updatedAt = new Date().toISOString();
    }
  }

  saveDB(db);
  return newActivity;
};
