import React from 'react';
import { KanbanSquare } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  title = 'No data available',
  description = 'Get started by creating a new entry.',
  icon: Icon = KanbanSquare,
  actionLabel,
  onAction,
  isLoading = false,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl border border-slate-100 shadow-sm max-w-md mx-auto my-8 animate-fade-in">
      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl mb-4">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-base font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 mb-5 max-w-xs leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button 
          variant="primary" 
          size="sm" 
          onClick={onAction}
          isLoading={isLoading}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
