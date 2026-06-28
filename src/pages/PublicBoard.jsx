import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { boardApi } from '../services/boardApi';
import Board from '../components/board/Board';
import Loader from '../components/common/Loader';
import NotFound from './NotFound';

export default function PublicBoard() {
  const { boardId } = useParams();
  const [loading, setLoading] = useState(true);
  const [publicData, setPublicData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchPublicData = async () => {
      setLoading(true);
      setError(false);
      try {
        const data = await boardApi.getPublicBoard(boardId);
        setPublicData(data);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (boardId) {
      fetchPublicData();
    }
  }, [boardId]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50">
        <Loader variant="spinner" label="Loading public board..." />
      </div>
    );
  }

  if (error || !publicData) {
    return (
      <NotFound 
        title="Public Board Not Found" 
        message="The shared board link is invalid, expired, or no longer available." 
        isPublic={true}
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-slate-50 text-left">
      {/* Public Board Banner Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 shadow-2xs">
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">
            {publicData.board?.name}
          </h2>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
            Read-Only Workspace Board
          </p>
        </div>
      </div>
      
      {/* Board grid in Readonly mode */}
      <div className="flex-1 overflow-auto">
        <Board isReadOnly={true} publicData={publicData} />
      </div>
    </div>
  );
}
