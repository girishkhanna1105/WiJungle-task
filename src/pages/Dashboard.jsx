import React from 'react';
import Board from '../components/board/Board';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <Board isReadOnly={!isAuthenticated} />
    </div>
  );
}
