import React, { useMemo } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useKanban } from '../store';
import { Column } from './Column';
import { isBefore, startOfDay, addDays } from 'date-fns';

export function Board() {
  const { 
    columns, 
    tasks, 
    clients, 
    moveTask, 
    viewMode, 
    selectedClientId,
    searchQuery
  } = useKanban();

  const clientsMap = useMemo(() => {
    return clients.reduce((acc, client) => {
      acc[client.id] = client;
      return acc;
    }, {} as Record<string, typeof clients[0]>);
  }, [clients]);

  const filteredTasks = useMemo(() => {
    let result = tasks.filter(t => !t.isArchived);

    // Filter by client if single client view
    if (viewMode === 'single-client' && selectedClientId) {
      result = result.filter(t => t.clientId === selectedClientId);
    }
    
    // Filter by my-day
    if (viewMode === 'my-day') {
      const today = startOfDay(new Date());
      const in48Hours = addDays(today, 2);
      result = result.filter(t => {
        if (!t.dueDate) return false;
        const due = startOfDay(new Date(t.dueDate));
        return isBefore(due, in48Hours) || isBefore(due, today);
      });
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(query) || 
        t.description.toLowerCase().includes(query)
      );
    }

    // Archived clients logic: hide their tasks unless in single-client view for that client
    if (viewMode !== 'single-client') {
       result = result.filter(t => {
         const client = clientsMap[t.clientId];
         return client && client.status !== 'Archived';
       });
    }

    return result;
  }, [tasks, viewMode, selectedClientId, searchQuery, clientsMap]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    moveTask(draggableId, destination.droppableId, destination.index);
  };

  return (
    <div className="flex-1 overflow-x-auto h-full relative">
      <div className="inline-flex items-start gap-3 min-h-full h-full">
        <DragDropContext onDragEnd={onDragEnd}>
          {columns.map(col => {
            // we need to get tasks in order for this column
            const colTasks = filteredTasks
              .filter(t => t.columnId === col.id)
              // Optionally sort them if you want. DND maintains array order based on insertions.
              // For a simple implementation, the tasks array order represents the board order natively
              // as long as our moveTask handles splicing properly.
            
            return (
              <Column 
                key={col.id} 
                column={col} 
                tasks={colTasks} 
                clients={clientsMap}
                hideClientLabel={viewMode === 'single-client'}
              />
            );
          })}
        </DragDropContext>
      </div>
    </div>
  );
}
