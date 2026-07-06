import React, { useState } from 'react';
import { useKanban } from '../store';
import { LayoutDashboard, Users, Calendar, Settings, Plus, Search, Menu, Cloud, LogOut, CheckCircle2 } from 'lucide-react';
import { isBefore, startOfDay } from 'date-fns';
import { cn } from '../lib/utils';
import { TaskModal } from './Modals/TaskModal';
import { ClientModal } from './Modals/ClientModal';
import { useGoogleWorkspace } from '../hooks/useGoogleWorkspace';

export function Sidebar({ mobileOpen, setMobileOpen }: { mobileOpen: boolean, setMobileOpen: (v: boolean) => void }) {
  const { viewMode, setViewMode, clients, setSelectedClientId, selectedClientId, tasks } = useKanban();
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const { isAuthenticated, isSyncing, login, logout, syncToDrive, syncToCalendar } = useGoogleWorkspace();

  const overdueCount = tasks.filter(t => t.dueDate && isBefore(startOfDay(new Date(t.dueDate)), startOfDay(new Date())) && t.columnId !== 'col-done').length;

  const navItems = [
    { id: 'all-clients', label: 'All Clients Board', icon: LayoutDashboard },
    { id: 'client-dashboard', label: 'Client Dashboard', icon: Users },
    { id: 'my-day', label: 'Due Soon', icon: Calendar },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden" 
          onClick={() => setMobileOpen(false)}
        />
      )}
      
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 flex flex-col gap-4 shrink-0 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:flex",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-4 shadow-sm flex-1 overflow-y-auto">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-2">Views</div>
            <div className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setViewMode(item.id as any);
                    setSelectedClientId(null);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-colors",
                    viewMode === item.id && !selectedClientId
                      ? "bg-indigo-50/50 border border-indigo-100 text-slate-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between px-2 mb-2">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Clients</div>
              <button 
                onClick={() => setIsClientModalOpen(true)}
                className="text-slate-400 hover:text-indigo-600 transition-colors"
                title="Add Client"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {clients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => {
                    setViewMode('single-client');
                    setSelectedClientId(client.id);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl text-sm font-semibold transition-colors",
                    viewMode === 'single-client' && selectedClientId === client.id
                      ? "bg-indigo-50/50 border border-indigo-100 text-slate-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <span 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: client.colorTag }}
                  />
                  <span className="truncate">{client.name}</span>
                  {client.status === 'Archived' && (
                    <span className="ml-auto text-[10px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded uppercase">Arch</span>
                  )}
                </button>
              ))}
              {clients.length === 0 && (
                <div className="px-3 py-2 text-sm text-slate-400 italic">No clients yet</div>
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between px-2 mb-2 mt-6">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Google Sync</div>
            </div>
            <div className="space-y-2 px-2">
              {!isAuthenticated ? (
                <button
                  onClick={login}
                  className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm"
                >
                  <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
                  Sign in with Google
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Connected</span>
                    <button onClick={logout} className="text-emerald-700 hover:text-emerald-800" title="Disconnect">
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={syncToDrive}
                    disabled={isSyncing}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2 rounded-xl text-sm font-semibold transition-colors border border-indigo-100 disabled:opacity-50"
                  >
                    <Cloud className="w-4 h-4" />
                    {isSyncing ? 'Syncing...' : 'Backup to Drive'}
                  </button>
                  <button
                    onClick={syncToCalendar}
                    disabled={isSyncing}
                    className="w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-xl text-sm font-semibold transition-colors border border-blue-100 disabled:opacity-50"
                  >
                    <Calendar className="w-4 h-4" />
                    {isSyncing ? 'Syncing...' : 'Sync to Calendar'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="bg-indigo-600 rounded-2xl p-5 text-white shrink-0 flex flex-col justify-end relative overflow-hidden hidden lg:flex">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <p className="text-xs font-medium opacity-80 uppercase tracking-wide">Overdue Alert</p>
          <p className="text-3xl font-bold mt-1">{overdueCount.toString().padStart(2, '0')}</p>
          <p className="text-xs mt-2 opacity-80 leading-relaxed">Tasks require immediate attention across all clients.</p>
        </div>
      </aside>
      
      <ClientModal isOpen={isClientModalOpen} onClose={() => setIsClientModalOpen(false)} />
    </>
  );
}
