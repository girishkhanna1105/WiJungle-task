import React, { createContext, useContext, useState, useEffect } from 'react';
import { workspaceApi } from '../services/workspaceApi';
import { boardApi } from '../services/boardApi';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [boards, setBoards] = useState([]);
  const [currentBoard, setCurrentBoard] = useState(null);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(false);
  const [isLoadingBoards, setIsLoadingBoards] = useState(false);

  // Load workspaces on mount or when authentication changes
  useEffect(() => {
    const fetchWorkspaces = async () => {
      setIsLoadingWorkspaces(true);
      try {
        const list = await workspaceApi.getWorkspaces();
        setWorkspaces(list);
        
        // Restore last selected workspace
        const savedWsId = localStorage.getItem('taskboard_selected_workspace_id');
        const found = list.find(ws => ws.id === savedWsId) || list[0];
        
        if (found) {
          setCurrentWorkspace(found);
          localStorage.setItem('taskboard_selected_workspace_id', found.id);
        }
      } catch (err) {
        addToast('Failed to load workspaces. Please retry.', 'error');
      } finally {
        setIsLoadingWorkspaces(false);
      }
    };

    fetchWorkspaces();
  }, [isAuthenticated, addToast]);


  // Load boards whenever currentWorkspace changes
  useEffect(() => {
    if (!currentWorkspace) {
      setBoards([]);
      setCurrentBoard(null);
      return;
    }

    const fetchBoards = async () => {
      setIsLoadingBoards(true);
      try {
        const boardList = await boardApi.getBoardsByWorkspace(currentWorkspace.id);
        setBoards(boardList);
        
        // Restore last selected board or select the first one
        const savedBoardId = localStorage.getItem(`taskboard_selected_board_id_${currentWorkspace.id}`);
        const found = boardList.find(b => b.id === savedBoardId) || boardList[0];
        
        if (found) {
          setCurrentBoard(found);
          localStorage.setItem(`taskboard_selected_board_id_${currentWorkspace.id}`, found.id);
        } else {
          setCurrentBoard(null);
        }
      } catch (err) {
        addToast('Failed to load boards for this workspace.', 'error');
      } finally {
        setIsLoadingBoards(false);
      }
    };

    fetchBoards();
  }, [currentWorkspace, addToast]);

  const switchWorkspace = (workspaceId) => {
    const found = workspaces.find(ws => ws.id === workspaceId);
    if (found) {
      setCurrentWorkspace(found);
      localStorage.setItem('taskboard_selected_workspace_id', found.id);
    } else {
      addToast('Invalid workspace ID.', 'error');
    }
  };

  const switchBoard = (boardId) => {
    const found = boards.find(b => b.id === boardId);
    if (found && currentWorkspace) {
      setCurrentBoard(found);
      localStorage.setItem(`taskboard_selected_board_id_${currentWorkspace.id}`, found.id);
    }
  };

  const createNewBoard = async (name) => {
    if (!currentWorkspace) return;
    try {
      const newBoard = await boardApi.createBoard(currentWorkspace.id, name);
      setBoards(prev => [...prev, newBoard]);
      setCurrentBoard(newBoard);
      localStorage.setItem(`taskboard_selected_board_id_${currentWorkspace.id}`, newBoard.id);
      addToast('Board created successfully.', 'success');
      return newBoard;
    } catch (err) {
      addToast(err.message || 'Failed to create board.', 'error');
      throw err;
    }
  };

  const createNewWorkspace = async (name) => {
    try {
      const newWs = await workspaceApi.createWorkspace(name);
      setWorkspaces(prev => [...prev, newWs]);
      setCurrentWorkspace(newWs);
      localStorage.setItem('taskboard_selected_workspace_id', newWs.id);
      addToast('Workspace created successfully.', 'success');
      return newWs;
    } catch (err) {
      addToast(err.message || 'Failed to create workspace.', 'error');
      throw err;
    }
  };

  return (
    <WorkspaceContext.Provider value={{
      workspaces,
      currentWorkspace,
      boards,
      currentBoard,
      isLoadingWorkspaces,
      isLoadingBoards,
      switchWorkspace,
      switchBoard,
      createNewBoard,
      createNewWorkspace,
      setBoards,
      setCurrentBoard
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
