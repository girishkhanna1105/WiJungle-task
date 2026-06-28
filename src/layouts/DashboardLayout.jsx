import React, { useState } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useToast } from '../contexts/ToastContext';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import { 
  Menu, 
  X, 
  LogOut, 
  Kanban, 
  Activity, 
  Layers, 
  ChevronRight,
  Share2,
  Plus
} from 'lucide-react';
import ActivityFeed from '../components/board/ActivityFeed';

export default function DashboardLayout() {
  const { user, logout, isAuthenticated } = useAuth();
  const { 
    workspaces, 
    currentWorkspace, 
    boards, 
    currentBoard, 
    switchWorkspace, 
    switchBoard,
    createNewBoard,
    createNewWorkspace
  } = useWorkspace();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);

  // States for styled creation Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createType, setCreateType] = useState('board'); // 'board' or 'workspace'
  const [newName, setNewName] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const handleShareBoard = () => {
    if (!currentBoard) {
      addToast('No active board selected to share.', 'error');
      return;
    }
    const publicUrl = `${window.location.origin}/public/board/${currentBoard.id}`;
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(publicUrl);
        addToast('sharable public link of board is copied into your clipboard you can share it now', 'success');
      } else {
        throw new Error('Clipboard API not available');
      }
    } catch (e) {
      const textArea = document.createElement('textarea');
      textArea.value = publicUrl;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        addToast('sharable public link of board is copied into your clipboard you can share it now', 'success');
      } catch (err) {
        addToast(`Failed to copy link. URL: ${publicUrl}`, 'error');
      }
      document.body.removeChild(textArea);
    }
  };

  const handleCreateBoard = () => {
    setCreateType('board');
    setNewName('');
    setCreateError('');
    setCreateModalOpen(true);
  };

  const handleCreateWorkspace = () => {
    setCreateType('workspace');
    setNewName('');
    setCreateError('');
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      setCreateError('Name cannot be empty.');
      return;
    }
    setCreateLoading(true);
    try {
      if (createType === 'board') {
        await createNewBoard(newName.trim());
      } else {
        await createNewWorkspace(newName.trim());
      }
      setCreateModalOpen(false);
    } catch (err) {
      setCreateError(err.message || 'An error occurred. Please try again.');
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar - Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`fixed inset-y-0 left-0 z-45 w-64 bg-white border-r border-slate-150 flex flex-col transform transition-transform duration-350 ease-in-out lg:translate-x-0 lg:static lg:h-screen
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo Section */}
        <div className="h-16 border-b border-slate-100 flex items-center px-6 gap-3 shrink-0">
          <div className="p-2 bg-indigo-600 rounded-lg text-white">
            <Kanban className="h-5 w-5" />
          </div>
          <span className="font-bold text-slate-800 tracking-tight text-lg">TaskSphere</span>
        </div>

        {/* Workspace Switcher */}
        <div className="px-4 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Workspace
            </label>
            {isAuthenticated && (
              <button
                onClick={handleCreateWorkspace}
                className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                title="Create New Workspace"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="relative">
            <select
              value={currentWorkspace?.id || ''}
              onChange={(e) => switchWorkspace(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 font-medium py-2 px-3 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>
            <Layers className="absolute right-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Boards List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 custom-scrollbar">
          <div>
            <div className="px-3 mb-2 flex items-center justify-between">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Active Boards ({boards.length})
              </span>
              {isAuthenticated && (
                <button
                  onClick={handleCreateBoard}
                  className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                  title="Create New Board"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {boards.length === 0 ? (
              <div className="px-3 py-2 text-xs text-slate-400 italic">No boards available</div>
            ) : (
              <nav className="space-y-1">
                {boards.map((board) => {
                  const isActive = currentBoard?.id === board.id;
                  return (
                    <button
                      key={board.id}
                      onClick={() => {
                        switchBoard(board.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 select-none
                        ${isActive 
                          ? 'bg-indigo-50 text-indigo-700 shadow-xs' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}`}
                    >
                      <span className="truncate">{board.name}</span>
                      {isActive && <ChevronRight className="h-3 w-3 shrink-0" />}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        </div>

        {/* User profile & Logout / Login */}
        <div className="p-4 border-t border-slate-100 shrink-0 bg-slate-50/55">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 mb-4">
                <Avatar src={user?.avatar} name={user?.name} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{user?.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="w-full text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                icon={LogOut}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <Link to="/login" className="block w-full">
              <Button
                variant="primary"
                size="sm"
                className="w-full font-semibold"
              >
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content & Navbar wrapper */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Navbar */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-4 md:px-6 shrink-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Trigger */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            {/* Breadcrumb info */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-400 lg:block hidden">
                {currentWorkspace?.name}
              </span>
              <span className="text-slate-300 lg:block hidden">/</span>
              <span className="text-sm font-semibold text-slate-800">
                {currentBoard ? currentBoard.name : 'Select a Board'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentBoard && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleShareBoard}
                icon={Share2}
                className="text-xs"
              >
                Share
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActivityOpen(!activityOpen)}
              className={`p-2 rounded-full relative text-slate-500 hover:bg-slate-100 transition-colors
                ${activityOpen ? 'bg-slate-100 text-indigo-600' : ''}`}
            >
              <Activity className="h-5 w-5" />
            </Button>

            {!isAuthenticated && (
              <Link to="/login" className="ml-1.5">
                <Button variant="primary" size="sm" className="text-xs font-semibold">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </header>

        {/* Content Area and Activity Feed Sidebar */}
        <div className="flex-1 flex overflow-hidden relative">
          <main className="flex-1 overflow-auto bg-slate-50">
            <Outlet />
          </main>

          {/* Activity Panel Drawer */}
          {activityOpen && (
            <div 
              className="fixed inset-0 z-35 bg-slate-900/20 backdrop-blur-xs md:hidden"
              onClick={() => setActivityOpen(false)}
            />
          )}

          <aside className={`fixed inset-y-16 right-0 z-38 w-80 bg-white border-l border-slate-150 flex flex-col transform transition-transform duration-350 ease-in-out md:static md:h-full md:translate-x-0
            ${activityOpen ? 'translate-x-0' : 'translate-x-full md:hidden'}`}
          >
            <div className="h-12 border-b border-slate-100 flex items-center justify-between px-4 shrink-0">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-indigo-500" />
                Workspace Activity
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActivityOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 md:hidden"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <ActivityFeed 
                workspaceId={currentWorkspace?.id} 
                boardId={currentBoard?.id} 
              />
            </div>
          </aside>
        </div>
      </div>

      {/* Styled Modal for Workspace/Board Creation */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title={createType === 'board' ? 'Create New Board' : 'Create New Workspace'}
        size="sm"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            id="new-item-name"
            label={`${createType === 'board' ? 'Board' : 'Workspace'} Name`}
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              setCreateError('');
            }}
            error={createError}
            placeholder={`e.g. ${createType === 'board' ? 'Sprint 2' : 'Product Design'}`}
            required
            disabled={createLoading}
          />
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-6">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCreateModalOpen(false)}
              disabled={createLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={createLoading}
            >
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
