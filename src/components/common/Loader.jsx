import React from 'react';

export function Spinner({ className = 'h-8 w-8 text-indigo-600', label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      {label && <p className="mt-2 text-xs font-medium text-slate-500">{label}</p>}
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-slate-200 rounded-md ${className}`} />
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="p-4 bg-white border border-slate-100 rounded-xl space-y-3 shadow-xs">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-10 w-full" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 overflow-x-auto h-full items-start">
      {[1, 2, 3, 4].map((col) => (
        <div key={col} className="bg-slate-100/70 p-4 rounded-xl space-y-4 min-w-[260px]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((card) => (
              <TaskCardSkeleton key={card} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Loader({ variant = 'spinner', ...props }) {
  if (variant === 'board') return <BoardSkeleton {...props} />;
  if (variant === 'card') return <TaskCardSkeleton {...props} />;
  if (variant === 'skeleton') return <Skeleton {...props} />;
  return <Spinner {...props} />;
}
