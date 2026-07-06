import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Column as ColumnType, Task, Client } from '../types';
import { Card } from './Card';
import { cn } from '../lib/utils';
import { Archive } from 'lucide-react';
import { useKanban } from '../store';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  clients: Record<string, Client>;
  hideClientLabel?: boolean;
}

export function Column({ column, tasks, clients, hideClientLabel }: ColumnProps) {
  const isProgress = column.title.toLowerCase().includes('progress');
  const isDone = column.title.toLowerCase().includes('done');
  const { archiveTasksInColumn, viewMode, selectedClientId } = useKanban();

  const handleArchive = () => {
    if (confirm('Are you sure you want to archive all tasks in this column?')) {
      archiveTasksInColumn(column.id, viewMode === 'single-client' && selectedClientId ? selectedClientId : undefined);
    }
  };

  return (
    <div className="flex flex-col gap-3 min-w-[320px] w-80 h-full">
      <div className="flex items-center justify-between px-2 shrink-0">
        <div className="flex items-center gap-2">
          <h3 className={cn(
            "text-sm font-bold uppercase tracking-tighter",
            isProgress ? "text-indigo-600" : "text-slate-500"
          )}>{column.title}</h3>
          <span className={cn(
            "text-xs font-bold px-2 py-0.5 rounded-full",
            isProgress ? "bg-indigo-100 text-indigo-600" : "bg-slate-200 text-slate-600"
          )}>
            {tasks.length}
          </span>
        </div>
        {isDone && tasks.length > 0 && (
          <button 
            onClick={handleArchive}
            className="text-xs text-slate-500 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-2 py-1 rounded flex items-center gap-1 transition-colors shadow-sm"
            title="Archive all tasks in this column"
          >
            <Archive className="w-3 h-3" /> Archive All
          </button>
        )}
      </div>
      
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "flex-1 rounded-2xl p-2 flex flex-col gap-2 overflow-y-auto min-h-[150px] transition-colors",
              isProgress ? "bg-indigo-50 border border-indigo-100" : "bg-slate-200/40",
              snapshot.isDraggingOver ? (isProgress ? "bg-indigo-100" : "bg-slate-300/40") : ""
            )}
          >
            {tasks.map((task, index) => {
              const client = clients[task.clientId];
              if (!client) return null;
              
              return (
                <Card 
                  key={task.id} 
                  task={task} 
                  index={index} 
                  client={client} 
                  hideClientLabel={hideClientLabel}
                />
              );
            })}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
