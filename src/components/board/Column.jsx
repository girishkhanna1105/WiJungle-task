import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import Button from '../common/Button';

export default function Column({ column, tasks, onAddTask, onEditTask, onDeleteTask, isReadOnly = false }) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  });

  const getColHeaderColor = (colId) => {
    switch (colId) {
      case 'todo': return 'bg-slate-500/10 text-slate-700';
      case 'in_progress': return 'bg-amber-500/10 text-amber-700';
      case 'review': return 'bg-sky-500/10 text-sky-700';
      case 'done': return 'bg-emerald-500/10 text-emerald-700';
      default: return 'bg-slate-500/10 text-slate-700';
    }
  };

  return (
    <div className="flex flex-col w-72 shrink-0 bg-slate-100/60 rounded-xl border border-slate-200/50 max-h-[calc(100vh-12rem)] shadow-2xs select-none">
      {/* Column Header */}
      <div className="flex items-center justify-between p-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-1 rounded-md tracking-wide uppercase ${getColHeaderColor(column.id)}`}>
            {column.title}
          </span>
          <span className="text-xs font-semibold text-slate-400">
            {tasks.length}
          </span>
        </div>

        {!isReadOnly && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onAddTask(column.id)}
            className="p-1 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Task List container */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto px-3 pb-4 space-y-3 custom-scrollbar min-h-[150px]"
      >
        <SortableContext items={column.taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onEditTask}
              onDelete={onDeleteTask}
              isReadOnly={isReadOnly}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="py-8 text-center text-xs text-slate-400 italic border border-dashed border-slate-200 rounded-xl">
            Empty column
          </div>
        )}
      </div>
    </div>
  );
}
