import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFound({
  title = 'Page Not Found',
  message = 'The page you are looking for does not exist, has been removed, or is temporarily unavailable.',
  isPublic = false
}) {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="p-4 bg-rose-50 text-rose-600 rounded-full mb-6">
        <AlertCircle className="h-10 w-10 animate-bounce" />
      </div>
      <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">
        {title}
      </h1>
      <p className="text-xs text-slate-500 max-w-sm leading-relaxed mb-8">
        {message}
      </p>

      {isPublic ? (
        <Link to="/login">
          <Button variant="primary" size="sm" icon={ArrowLeft}>
            Back to Sign In
          </Button>
        </Link>
      ) : (
        <Link to={isAuthenticated ? '/' : '/login'}>
          <Button variant="primary" size="sm" icon={ArrowLeft}>
            {isAuthenticated ? 'Back to Dashboard' : 'Back to Sign In'}
          </Button>
        </Link>
      )}
    </div>
  );
}
