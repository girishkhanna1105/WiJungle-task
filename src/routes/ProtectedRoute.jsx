import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/common/Loader';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader variant="spinner" label="Verifying session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save current location to redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
