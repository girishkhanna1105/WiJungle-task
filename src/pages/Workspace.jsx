import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../contexts/WorkspaceContext';
import Loader from '../components/common/Loader';
import NotFound from './NotFound';

export default function WorkspacePage() {
  const { workspaceId } = useParams();
  const { workspaces, switchWorkspace } = useWorkspace();
  const navigate = useNavigate();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (workspaces.length === 0) return;

    const ws = workspaces.find(w => w.id === workspaceId);
    if (ws) {
      switchWorkspace(workspaceId);
      // Redirect to dashboard page which loads the current board
      navigate('/', { replace: true });
    } else {
      setError(true);
    }
  }, [workspaceId, workspaces, navigate, switchWorkspace]);

  if (error) {
    return (
      <NotFound 
        title="Workspace Not Found" 
        message="The workspace you are looking for does not exist or you do not have permission to access it." 
      />
    );
  }

  return (
    <div className="h-full flex items-center justify-center p-12">
      <Loader variant="spinner" label="Switching workspace..." />
    </div>
  );
}
