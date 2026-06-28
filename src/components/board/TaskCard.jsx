import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, AlignLeft, Edit2, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';

export default function TaskCard({ task, onClick, onDelete, isReadOnly = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id, disabled: isReadOnly });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'todo': return 'default';
      case 'in_progress': return 'warning';
      case 'review': return 'info';
      case 'done': return 'success';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo': return 'Todo';
      case 'in_progress': return 'In Progress';
      case 'review': return 'Review';
      case 'done': return 'Done';
      default: return status;
    }
  };

  const dragProps = isReadOnly ? {} : { ...attributes, ...listeners };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 bg-white border border-slate-200/80 rounded-xl shadow-xs hover:shadow-md hover:border-indigo-200 transition-all duration-200 group text-left select-none relative
        ${isReadOnly ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}
        ${isDragging ? 'ring-2 ring-indigo-500 border-indigo-500' : ''}`}
      {...dragProps}
      onClick={(e) => {
        if (isReadOnly) return;
        // Prevent trigger edit modal on delete click
        if (e.target.closest('.action-btn')) return;
        onClick(task);
      }}
    >
      {/* Title */}
      <h4 className="text-xs font-semibold text-slate-800 line-clamp-2 pr-6 group-hover:text-indigo-700 transition-colors">
        {task.title}
      </h4>

      {/* Description preview */}
      {task.description && (
        <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Footer Info */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 shrink-0">
        <Badge variant={getStatusBadgeVariant(task.status)}>
          {getStatusLabel(task.status)}
        </Badge>
        
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
          <Calendar className="h-3 w-3" />
          <span>{new Date(task.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Actions Hover Overlay */}
      {!isReadOnly && (
        <div className="absolute right-2 top-2 hidden group-hover:flex items-center gap-1">
          <button
            className="action-btn p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task);
            }}
            title="Delete Task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
