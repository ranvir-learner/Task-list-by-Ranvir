import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { useKanban } from '../store';
import { Board } from './Board';
import { Dashboard } from './Dashboard';
import { Header as TopHeader } from './Header';

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { viewMode } = useKanban();

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] text-[#1E293B] font-sans overflow-hidden">
      <TopHeader setMobileOpen={setMobileOpen} />
      
      <div className="flex flex-1 overflow-hidden p-4 gap-4">
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        
        <main className="flex-1 flex flex-col min-w-0 relative h-full">
          {viewMode === 'client-dashboard' ? (
            <Dashboard />
          ) : (
            <Board />
          )}
        </main>
      </div>
    </div>
  );
}
