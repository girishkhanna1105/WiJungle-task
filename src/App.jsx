import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { WorkspaceProvider } from './contexts/WorkspaceContext';

import DashboardLayout from './layouts/DashboardLayout';
import PublicLayout from './layouts/PublicLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WorkspacePage from './pages/Workspace';
import BoardPage from './pages/Board';
import PublicBoard from './pages/PublicBoard';
import NotFound from './pages/NotFound';

import ProtectedRoute from './routes/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <WorkspaceProvider>
            <Routes>
              {/* Public Unauthenticated Routes */}
              <Route path="/login" element={<Login />} />
              
              {/* Public Shareable View (Read-Only) */}
              <Route element={<PublicLayout />}>
                <Route path="/public/board/:boardId" element={<PublicBoard />} />
              </Route>

              {/* Protected Dashboard Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<Dashboard />} />
                <Route path="/workspace/:workspaceId" element={<WorkspacePage />} />
                <Route path="/board/:boardId" element={<BoardPage />} />
              </Route>

              {/* Fallbacks */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </WorkspaceProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
