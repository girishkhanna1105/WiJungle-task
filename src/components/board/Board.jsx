import React, { useState, useEffect } from 'react';
import {
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  closestCorners
} from '@dnd-kit/core';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { taskApi } from '../../services/taskApi';
import { boardApi } from '../../services/boardApi';
import { useToast } from '../../contexts/ToastContext';
import Column from './Column';
import TaskModal from './TaskModal';
import ConfirmationModal from '../common/ConfirmationModal';
import Loader from '../common/Loader';
import EmptyState from '../common/EmptyState';

export default function Board({ isReadOnly = false, publicData = null }) {
  const { currentBoard, setCurrentBoard } = useWorkspace();
  const { addToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(!isReadOnly);
  const [error, setError] = useState(null);

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedColumnId, setSelectedColumnId] = useState('todo');
  const [modalLoading, setModalLoading] = useState(false);

  // Delete modal state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Sensors for DnD (prevents clicks being captured as drag events)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Load board data (with silent background refresh option)
  const loadBoardTasks = async (boardId, silent = false) => {
    if (isReadOnly && publicData) {
      setTasks(publicData.tasks || []);
      setIsLoading(false);
      return;
    }

    if (!boardId) return;
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      // Fetch both the updated columns layout and task contents
      const boardDetails = await boardApi.getBoard(boardId);
      const data = await boardApi.getPublicBoard(boardId);
      
      if (!isReadOnly) {
        setCurrentBoard(boardDetails);
      }
      setTasks(data.tasks);
    } catch (err) {
      if (!silent) {
        setError('Unable to load board tasks. Please check your connection and try again.');
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isReadOnly && publicData) {
      setTasks(publicData.tasks || []);
      setIsLoading(false);
    } else if (currentBoard?.id) {
      loadBoardTasks(currentBoard.id);
    }
  }, [currentBoard?.id, isReadOnly, publicData]);

  // Listen to background updates/simulations and synchronize layout silently
  useEffect(() => {
    if (isReadOnly) return;

    const handleRefresh = () => {
      if (currentBoard?.id) {
        loadBoardTasks(currentBoard.id, true); // Silent reload
      }
    };

    window.addEventListener('board-updated', handleRefresh);
    return () => window.removeEventListener('board-updated', handleRefresh);
  }, [currentBoard?.id, isReadOnly]);

  if (isLoading) {
    return <Loader variant="board" />;
  }

  if (error) {
    return (
      <div className="p-8 flex flex-col items-center justify-center">
        <div className="bg-rose-50 text-rose-700 px-4 py-3 rounded-lg border border-rose-100 max-w-md text-sm mb-4">
          {error}
        </div>
        <button
          onClick={() => loadBoardTasks(isReadOnly ? publicData?.board?.id : currentBoard?.id)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const activeBoard = isReadOnly ? publicData?.board : currentBoard;

  if (!activeBoard) {
    return (
      <EmptyState
        title="No Active Board"
        description="Select a board from the sidebar to view your tasks."
      />
    );
  }

  // --- Drag and Drop Handling ---
  const handleDragEnd = async (event) => {
    if (isReadOnly) return;
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    // Locate source and destination columns
    let sourceCol = null;
    let destCol = null;

    activeBoard.columns.forEach(col => {
      if (col.taskIds.includes(activeId)) {
        sourceCol = col;
      }
      if (col.taskIds.includes(overId) || col.id === overId) {
        destCol = col;
      }
    });

    if (!sourceCol || !destCol) return;

    // If drag event ends up at the same position, do nothing
    const currentActiveIndex = sourceCol.taskIds.indexOf(activeId);
    let targetIndex;
    if (destCol.id === overId) {
      targetIndex = destCol.taskIds.length;
    } else {
      targetIndex = destCol.taskIds.indexOf(overId);
    }

    if (sourceCol.id === destCol.id && currentActiveIndex === targetIndex) {
      return;
    }

    // Save snapshot state for potential rollback
    const prevBoard = JSON.parse(JSON.stringify(activeBoard));
    const prevTasks = [...tasks];

    // Optimistic UI updates
    // Remove from source
    const updatedColumns = activeBoard.columns.map(col => {
      if (col.id === sourceCol.id) {
        return { ...col, taskIds: col.taskIds.filter(id => id !== activeId) };
      }
      return col;
    });

    // Add to destination
    const finalColumns = updatedColumns.map(col => {
      if (col.id === destCol.id) {
        const newIds = [...col.taskIds];
        // If reordering within the same column, adjust target index
        let insertIndex = targetIndex;
        if (sourceCol.id === destCol.id && currentActiveIndex < targetIndex) {
          insertIndex = targetIndex; // Adjust index because of removal
        }
        newIds.splice(insertIndex, 0, activeId);
        return { ...col, taskIds: newIds };
      }
      return col;
    });

    // Update tasks state
    const updatedTasks = tasks.map(t => {
      if (t.id === activeId) {
        return { ...t, status: destCol.id, updatedAt: new Date().toISOString() };
      }
      return t;
    });

    // Update local React state instantly
    const updatedBoard = { ...activeBoard, columns: finalColumns };
    setCurrentBoard(updatedBoard);
    setTasks(updatedTasks);

    // Call API in background
    try {
      await taskApi.updateTask(activeId, {
        boardId: activeBoard.id,
        columnId: destCol.id,
        position: targetIndex
      });
    } catch (err) {
      // Revert on error
      setCurrentBoard(prevBoard);
      setTasks(prevTasks);
      addToast('Unable to move the task. Please check your connection and try again.', 'error');
    }
  };

  // --- CRUD Modals Handlers ---
  const handleOpenAddTask = (colId) => {
    setSelectedTask(null);
    setSelectedColumnId(colId);
    setModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setSelectedTask(task);
    setSelectedColumnId(task.status);
    setModalOpen(true);
  };

  const handleOpenDeleteTask = (task) => {
    setTaskToDelete(task);
    setDeleteOpen(true);
  };

  const handleSaveTask = async (formData) => {
    setModalLoading(true);
    try {
      if (selectedTask) {
        // Edit Mode
        const updated = await taskApi.updateTask(selectedTask.id, {
          boardId: activeBoard.id,
          columnId: formData.status,
          title: formData.title,
          description: formData.description
        });

        // Update local tasks
        setTasks(prev => prev.map(t => t.id === selectedTask.id ? updated : t));

        // If status changed, we need to refresh the columns layout
        if (selectedTask.status !== formData.status) {
          const updatedBoard = {
            ...activeBoard,
            columns: activeBoard.columns.map(col => {
              if (col.id === selectedTask.status) {
                return { ...col, taskIds: col.taskIds.filter(id => id !== selectedTask.id) };
              }
              if (col.id === formData.status) {
                return { ...col, taskIds: [...col.taskIds, selectedTask.id] };
              }
              return col;
            })
          };
          setCurrentBoard(updatedBoard);
        }
        addToast('Task updated successfully.', 'success');
      } else {
        // Create Mode
        const created = await taskApi.createTask(
          activeBoard.id,
          selectedColumnId,
          formData.title,
          formData.description
        );

        setTasks(prev => [...prev, created]);
        
        // Append to current board column's taskIds
        const updatedBoard = {
          ...activeBoard,
          columns: activeBoard.columns.map(col => {
            if (col.id === selectedColumnId) {
              return { ...col, taskIds: [...col.taskIds, created.id] };
            }
            return col;
          })
        };
        setCurrentBoard(updatedBoard);
        addToast('Task created successfully.', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      addToast(err.message || 'Unable to save the task. Please try again.', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;
    setDeleteLoading(true);
    try {
      await taskApi.deleteTask(taskToDelete.id);
      
      // Update local state
      setTasks(prev => prev.filter(t => t.id !== taskToDelete.id));
      
      // Remove from Board Columns list
      const updatedBoard = {
        ...activeBoard,
        columns: activeBoard.columns.map(col => {
          if (col.id === taskToDelete.status) {
            return { ...col, taskIds: col.taskIds.filter(id => id !== taskToDelete.id) };
          }
          return col;
        })
      };
      setCurrentBoard(updatedBoard);
      addToast('Task deleted successfully.', 'success');
      setDeleteOpen(false);
    } catch (err) {
      addToast('Unable to delete the task. Please try again.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col overflow-hidden text-left">
      {/* Columns Grid */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-5 overflow-x-auto pb-4 pt-1 items-start flex-1 custom-scrollbar">
          {activeBoard.columns.map((column) => {
            // Group tasks dynamically by status to ensure no category mismatch in the UI
            const columnTasks = tasks.filter(t => t.status === column.id);

            return (
              <Column
                key={column.id}
                column={{
                  ...column,
                  taskIds: columnTasks.map(t => t.id)
                }}
                tasks={columnTasks}
                onAddTask={handleOpenAddTask}
                onEditTask={handleOpenEditTask}
                onDeleteTask={handleOpenDeleteTask}
                isReadOnly={isReadOnly}
              />
            );
          })}
        </div>
      </DndContext>

      {/* CRUD Task Modal */}
      {!isReadOnly && (
        <TaskModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveTask}
          task={selectedTask}
          columnId={selectedColumnId}
          isLoading={modalLoading}
        />
      )}

      {/* Delete Confirmation Modal */}
      {!isReadOnly && (
        <ConfirmationModal
          isOpen={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Task"
          message={`Are you sure you want to delete "${taskToDelete?.title || ''}"? This action cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          isLoading={deleteLoading}
          variant="danger"
        />
      )}
    </div>
  );
}
