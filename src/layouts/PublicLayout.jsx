import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Kanban } from 'lucide-react';
import Button from '../components/common/Button';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Simple Public Header */}
      <header className="h-16 bg-white border-b border-slate-150 flex items-center justify-between px-6 shrink-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg text-white">
            <Kanban className="h-5 w-5" />
          </div>
          <span className="font-bold text-slate-800 tracking-tight text-lg">TaskSphere</span>
          <span className="text-xs bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full select-none">
            Public View
          </span>
        </div>
        
        <div>
          <Link to="/login">
            <Button variant="primary" size="sm" className="font-semibold text-xs shadow-sm">
              Sign In
            </Button>
          </Link>
        </div>
      </header>
      
      {/* Content wrapper */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
