import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export function ToastItem({ id, message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-rose-500 shrink-0" />,
    info: <Info className="h-5 w-5 text-blue-500 shrink-0" />,
  };

  const borderColors = {
    success: 'border-l-4 border-l-emerald-500',
    error: 'border-l-4 border-l-rose-500',
    info: 'border-l-4 border-l-blue-500',
  };

  return (
    <div className={`flex items-start gap-3 p-4 bg-white rounded-lg shadow-xl border border-slate-100 max-w-sm w-full md:w-80 transition-all duration-300 animate-slide-in ${borderColors[type]}`}>
      {icons[type]}
      <div className="flex-1 text-left">
        <p className="text-xs font-semibold text-slate-800 leading-tight">
          {type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info'}
        </p>
        <p className="text-xs text-slate-500 mt-0.5 leading-snug">{message}</p>
      </div>
      <button 
        onClick={() => onClose(id)}
        className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded-full hover:bg-slate-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function ToastContainer({ toasts, onClose }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem {...toast} onClose={onClose} />
        </div>
      ))}
    </div>
  );
}
