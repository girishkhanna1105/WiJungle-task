import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useAuth } from '../contexts/AuthContext';
import { boardApi } from '../services/boardApi';
import Board from '../components/board/Board';
import Loader from '../components/common/Loader';
import NotFound from './NotFound';

export default function BoardPage() {
  const { boardId } = useParams();
  const { switchWorkspace, switchBoard, workspaces } = useWorkspace();
  const { isAuthenticated } = useAuth();
  const [isValidating, setIsValidating] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    if (!boardId) return;

    const validateBoard = async () => {
      setIsValidating(true);
      try {
        // Guests can load the board details since GET requests are unauthenticated
        const board = await boardApi.getBoard(boardId);
        
        if (board && workspaces.length > 0) {
          switchWorkspace(board.workspaceId);
          switchBoard(board.id);
          setIsValid(true);
        }
      } catch (err) {
        setIsValid(false);
      } finally {
        setIsValidating(false);
      }
    };

    validateBoard();
  }, [boardId, workspaces]); 

  if (isValidating) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader variant="spinner" label="Loading board details..." />
      </div>
    );
  }

  if (!isValid) {
    return <NotFound title="Board Not Found" message="The board you are looking for does not exist or requires authentication." />;
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <Board isReadOnly={!isAuthenticated} />
    </div>
  );
}
