import React, { useState, useEffect, useRef } from 'react';
import { boardApi } from '../../services/boardApi';
import { formatRelativeTime } from '../../utils/time';
import { RefreshCw, Play } from 'lucide-react';
import Button from '../common/Button';
import Loader from '../common/Loader';

export default function ActivityFeed({ workspaceId, boardId }) {
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const timerRef = useRef(null);

  const fetchActivities = async (silent = false) => {
    if (!workspaceId) return;
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    
    try {
      const data = await boardApi.getActivities(workspaceId, boardId);
      setActivities(data);
    } catch (err) {
      console.error('Failed to load activities', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const simulateNewEvent = async () => {
    if (!workspaceId) return;
    try {
      setIsRefreshing(true);
      await boardApi.simulateActivity(workspaceId, boardId);
      await fetchActivities(true);
      // Dispatch custom event so the Board UI knows to sync with the updated database
      window.dispatchEvent(new CustomEvent('board-updated'));
    } catch (err) {
      console.error('Simulation error', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Fetch on mount/change, and start simulation / poll loop
  useEffect(() => {
    fetchActivities();

    // Start background activity feed simulation/poll every 12 seconds
    timerRef.current = setInterval(() => {
      simulateNewEvent();
    }, 12000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [workspaceId, boardId]);

  // Secondary interval just to force re-render relative time counters every 5 seconds
  const [, setTick] = useState(0);
  useEffect(() => {
    const tickInterval = setInterval(() => {
      setTick(t => t + 1);
    }, 5000);
    return () => clearInterval(tickInterval);
  }, []);

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-3 bg-slate-200 rounded w-5/6" />
              <div className="h-2 bg-slate-200 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Control Actions */}
      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => fetchActivities(true)}
          isLoading={isRefreshing}
          className="text-xs px-2 py-1"
          icon={RefreshCw}
        >
          Refresh
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={simulateNewEvent}
          className="text-xs text-indigo-600 px-2 py-1 hover:bg-indigo-50"
          icon={Play}
        >
          Trigger Event
        </Button>
      </div>

      {activities.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400 italic">
          No recent activities.
        </div>
      ) : (
        <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-4 py-2 custom-scrollbar">
          {activities.map((act) => (
            <li key={act.id} className="py-3 flex flex-col text-left">
              <p className="text-xs text-slate-700 leading-snug font-medium">
                {act.text}
              </p>
              <span className="text-[10px] text-slate-400 mt-1">
                {formatRelativeTime(act.timestamp)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
