import React, { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Task, Client } from '../types';
import { cn } from '../lib/utils';
import { Calendar, AlertCircle } from 'lucide-react';
import { isBefore, startOfDay, addDays } from 'date-fns';
import { TaskModal } from './Modals/TaskModal';

interface CardProps {
  task: Task;
  index: number;
  client: Client;
  hideClientLabel?: boolean;
}

const priorityColors = {
  Low: 'text-slate-400',
  Medium: 'text-amber-600',
  High: 'text-orange-600',
  Urgent: 'text-red-600 font-bold',
};

export function Card({ task, index, client, hideClientLabel }: CardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const today = startOfDay(new Date());
  const isOverdue = task.dueDate ? isBefore(startOfDay(new Date(task.dueDate)), today) : false;
  
  return (
    <>
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={() => setIsEditModalOpen(true)}
            className={cn(
              "bg-white p-3 rounded-xl border border-slate-200 shadow-sm cursor-pointer transition-all hover:shadow-md relative overflow-hidden group",
              snapshot.isDragging ? "shadow-lg border-indigo-300 rotate-2 z-50" : "border-slate-200",
              task.columnId === 'col-done' ? "opacity-75 bg-white/50" : ""
            )}
            style={{ ...provided.draggableProps.style }}
          >
            {/* Client Color Accent Line */}
            <div 
              className="absolute left-0 top-0 bottom-0 w-1" 
              style={{ backgroundColor: client.colorTag }} 
            />

            <div className="pl-1">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex flex-wrap gap-1.5 flex-1">
                  {!hideClientLabel && (
                    <span 
                      className="text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-tight"
                      style={{ backgroundColor: `${client.colorTag}20`, color: client.colorTag }}
                    >
                      {client.name}
                    </span>
                  )}
                  {task.taskType.map((type, i) => (
                    <span key={i} className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <h4 className={cn(
                "text-sm font-semibold text-slate-800 leading-tight mb-3",
                task.columnId === 'col-done' ? "line-through decoration-slate-300 text-slate-500" : ""
              )}>
                {task.title}
              </h4>

              <div className="flex items-center justify-between mt-auto">
                <span className={cn(
                  "text-[10px]",
                  priorityColors[task.priority]
                )}>
                  {task.priority}
                </span>

                {task.dueDate && (
                  <div className={cn(
                    "flex items-center gap-1 text-[10px] font-medium",
                    isOverdue ? "text-red-500 font-bold" : "text-slate-400"
                  )}>
                    {isOverdue ? <AlertCircle className="w-3 h-3" /> : null}
                    {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Draggable>
      
      {isEditModalOpen && (
        <TaskModal 
          isOpen={isEditModalOpen} 
          onClose={() => setIsEditModalOpen(false)} 
          existingTaskId={task.id} 
        />
      )}
    </>
  );
}
