import React from 'react';

export default function Input({
  label,
  id,
  type = 'text',
  error,
  placeholder,
  value,
  onChange,
  className = '',
  disabled = false,
  required = false,
  icon: Icon,
  ...props
}) {
  return (
    <div className={`w-full text-left ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-600 mb-1 select-none">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <div className="relative rounded-lg shadow-sm">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon className="h-4 w-4" />
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`block w-full rounded-lg text-sm border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:opacity-50 disabled:bg-slate-50
            ${Icon ? 'pl-9' : 'pl-3'} pr-3 py-2
            ${error 
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 text-rose-900 placeholder-rose-300' 
              : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 text-slate-800 placeholder-slate-400 hover:border-slate-300'
            }`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-xs text-rose-600 font-medium select-none" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
