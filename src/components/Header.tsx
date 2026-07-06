import React, { useState } from 'react';
import { useKanban } from '../store';
import { Menu, Plus, Search } from 'lucide-react';
import { TaskModal } from './Modals/TaskModal';

export function Header({ setMobileOpen }: { setMobileOpen: (v: boolean) => void }) {
  const { searchQuery, setSearchQuery, viewMode, selectedClientId, clients } = useKanban();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  let title = 'All Clients Board';
  if (viewMode === 'client-dashboard') title = 'Client Dashboard';
  if (viewMode === 'my-day') title = 'Due Soon';
  if (viewMode === 'single-client' && selectedClientId) {
    const client = clients.find(c => c.id === selectedClientId);
    title = client ? `${client.name} Board` : 'Client Board';
  }

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button 
            className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-900 rounded-md"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 hidden lg:flex mr-4">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">K</div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">ClientFlow</h1>
          </div>
          <h2 className="text-lg font-semibold text-slate-700 tracking-tight lg:border-l lg:border-slate-200 lg:pl-4">{title}</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-9 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          
          <button 
            onClick={() => setIsTaskModalOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        </div>
      </header>

      <TaskModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} />
    </>
  );
}
