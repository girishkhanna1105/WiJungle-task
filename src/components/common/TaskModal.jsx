import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';

export default function TaskModal({
  isOpen,
  onClose,
  onSave,
  task = null, // if null, we are creating a task
  columnId = 'todo',
  isLoading = false
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setTitle(task.title || '');
        setDescription(task.description || '');
        setStatus(task.status || 'todo');
      } else {
        setTitle('');
        setDescription('');
        setStatus(columnId);
      }
      setErrors({});
    }
  }, [isOpen, task, columnId]);

  const validateForm = () => {
    const newErrors = {};
    
    // Title validations
    if (!title.trim()) {
      newErrors.title = 'Task title is required.';
    } else if (title.trim().length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters.';
    }

    // Description validations
    if (description && description.trim().length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters.';
    }

    // Predefined status validation
    const validStatuses = ['todo', 'in_progress', 'review', 'done'];
    if (!validStatuses.includes(status)) {
      newErrors.status = 'Invalid column status selection.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Sanitize user inputs
    const sanitizedTitle = title.trim();
    const sanitizedDesc = description.trim();

    onSave({
      title: sanitizedTitle,
      description: sanitizedDesc,
      status
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task ? 'Task Details' : 'Create New Task'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Input */}
        <Input
          id="task-title"
          label="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          placeholder="e.g. Implement drag-and-drop rollback"
          disabled={isLoading}
          required
        />

        {/* Description Textarea */}
        <div className="text-left">
          <label htmlFor="task-description" className="block text-xs font-semibold text-slate-600 mb-1 select-none">
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLoading}
            placeholder="Provide detail context for this task..."
            rows={4}
            className={`block w-full rounded-lg text-sm border p-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:opacity-50 disabled:bg-slate-50
              ${errors.description 
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 text-rose-900 placeholder-rose-300' 
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 text-slate-800 placeholder-slate-400 hover:border-slate-300'
              }`}
          />
          <div className="flex justify-between items-center mt-1 select-none">
            {errors.description ? (
              <p className="text-xs text-rose-600 font-medium">{errors.description}</p>
            ) : (
              <span className="text-[10px] text-slate-400">Max 500 characters</span>
            )}
            <span className={`text-[10px] ${description.length > 500 ? 'text-rose-500 font-semibold' : 'text-slate-400'}`}>
              {description.length}/500
            </span>
          </div>
        </div>

        {/* Status Dropdown */}
        <div className="text-left">
          <label htmlFor="task-status" className="block text-xs font-semibold text-slate-600 mb-1 select-none">
            Column / Status
          </label>
          <select
            id="task-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={isLoading}
            className="block w-full rounded-lg text-sm border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white p-2.5 transition-all outline-none"
          >
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-xs text-rose-600 font-medium select-none">{errors.status}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-6 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isLoading}
          >
            {task ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
