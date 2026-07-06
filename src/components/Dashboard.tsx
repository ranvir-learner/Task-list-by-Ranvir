import React, { useMemo, useState } from 'react';
import { useKanban } from '../store';
import { MoreHorizontal, Plus, Target } from 'lucide-react';
import { cn } from '../lib/utils';
import { ClientModal } from './Modals/ClientModal';
import { BurndownChart } from './BurndownChart';

export function Dashboard() {
  const { clients, tasks, columns, setViewMode, setSelectedClientId } = useKanban();
  const [editingClientId, setEditingClientId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const counts: Record<string, Record<string, number>> = {};
    
    clients.forEach(c => {
      counts[c.id] = {};
      columns.forEach(col => {
        counts[c.id][col.id] = 0;
      });
    });

    tasks.forEach(t => {
      if (counts[t.clientId] && counts[t.clientId][t.columnId] !== undefined) {
        counts[t.clientId][t.columnId]++;
      }
    });

    return counts;
  }, [clients, tasks, columns]);

  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between px-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Client Dashboard</h2>
            <p className="text-sm text-slate-500 mt-1">Overview of active projects and task distributions.</p>
          </div>
          <button 
            onClick={() => setEditingClientId('')}
            className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add Client</span>
          </button>
        </div>

        <BurndownChart tasks={tasks} columns={columns} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {clients.map(client => {
            const clientStats = stats[client.id] || {};
            const totalTasks = Object.values(clientStats).reduce((a: number, b: number) => a + b, 0);
            const doneTasks = clientStats[columns.find(c => c.title === 'Done')?.id || ''] || 0;
            const progressPercentage = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

            return (
              <div 
                key={client.id}
                className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col gap-4 group relative cursor-pointer"
                onClick={() => {
                  setSelectedClientId(client.id);
                  setViewMode('single-client');
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white text-xl shadow-sm"
                      style={{ backgroundColor: client.colorTag }}
                    >
                      {client.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 leading-tight text-lg">{client.name}</h3>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider",
                          client.status === 'Active' ? "bg-emerald-100 text-emerald-700" :
                          client.status === 'Paused' ? "bg-amber-100 text-amber-700" :
                          "bg-slate-100 text-slate-600"
                        )}>
                          {client.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight bg-slate-50 px-2 py-0.5 rounded-md">
                          {client.retainerType}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingClientId(client.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors absolute top-4 right-4"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Progress Bar Bento Box */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mt-2">
                  <div className="flex justify-between items-end mb-3">
                    <div>
                      <span className="text-3xl font-black text-slate-800 leading-none">{totalTasks}</span>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wide ml-2">Tasks</span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-emerald-600 leading-none">{progressPercentage}%</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Completed</span>
                    </div>
                  </div>
                  
                  {/* Status distribution bars */}
                  <div className="flex h-2.5 rounded-full overflow-hidden gap-0.5 bg-slate-200">
                    {columns.map((col) => {
                      const count = clientStats[col.id] || 0;
                      if (count === 0) return null;
                      const percentage = (count / totalTasks) * 100;
                      
                      const isDone = col.title === 'Done';
                      const isReview = col.title === 'Review';
                      const isProgress = col.title === 'In Progress';
                      const isTodo = col.title === 'To Do';
                      
                      let barColor = 'bg-slate-400';
                      if (isDone) barColor = 'bg-emerald-500';
                      else if (isReview) barColor = 'bg-amber-400';
                      else if (isProgress) barColor = 'bg-indigo-500';
                      else if (isTodo) barColor = 'bg-blue-400';

                      return (
                        <div 
                          key={col.id} 
                          style={{ width: `${percentage}%` }} 
                          className={cn("h-full", barColor)}
                          title={`${col.title}: ${count}`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Status Breakdown */}
                <div className="grid grid-cols-2 gap-2">
                  {columns.filter(c => c.title !== 'Backlog').map(col => {
                    const count = clientStats[col.id] || 0;
                    
                    const isDone = col.title === 'Done';
                    const isReview = col.title === 'Review';
                    const isProgress = col.title === 'In Progress';
                    
                    return (
                      <div key={col.id} className="bg-white border border-slate-100 p-3 rounded-xl flex flex-col justify-between items-start shadow-sm">
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-wide mb-1",
                          isDone ? "text-emerald-600" :
                          isReview ? "text-amber-600" :
                          isProgress ? "text-indigo-600" :
                          "text-slate-500"
                        )}>{col.title}</span>
                        <span className="text-xl font-bold text-slate-800">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            );
          })}
          
          {clients.length === 0 && (
            <div className="col-span-full py-16 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-3xl bg-white">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-1">No Clients Yet</h3>
              <p className="text-sm">Add your first client to start organizing tasks.</p>
              <button 
                onClick={() => setEditingClientId('')}
                className="mt-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-xl transition-colors shadow-sm inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Client
              </button>
            </div>
          )}
        </div>
      </div>
      
      {editingClientId !== null && (
        <ClientModal 
          isOpen={true} 
          onClose={() => setEditingClientId(null)} 
          existingClientId={editingClientId === '' ? undefined : editingClientId}
        />
      )}
    </div>
  );
}
