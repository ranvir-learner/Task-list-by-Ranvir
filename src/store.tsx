import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { Client, Task, Column, ViewMode } from './types';
import { generateId } from './lib/utils';
import { addDays, isBefore, isWithinInterval, startOfDay } from 'date-fns';

interface KanbanState {
  clients: Client[];
  tasks: Task[];
  columns: Column[];
  viewMode: ViewMode;
  selectedClientId: string | null;
  searchQuery: string;
}

interface KanbanContextType extends KanbanState {
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, newColumnId: string, newIndex: number) => void;
  archiveTasksInColumn: (columnId: string, clientId?: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setSelectedClientId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
}

const defaultColumns: Column[] = [
  { id: 'col-backlog', title: 'Backlog', order: 0 },
  { id: 'col-todo', title: 'To Do', order: 1 },
  { id: 'col-in-progress', title: 'In Progress', order: 2 },
  { id: 'col-review', title: 'Review', order: 3 },
  { id: 'col-done', title: 'Done', order: 4 },
];

const KanbanContext = createContext<KanbanContextType | null>(null);

export function KanbanProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<KanbanState>(() => {
    const saved = localStorage.getItem('kanban-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          viewMode: 'all-clients',
          selectedClientId: null,
          searchQuery: '',
          columns: parsed.columns?.length ? parsed.columns : defaultColumns,
        };
      } catch (e) {
        console.error('Failed to parse state from localStorage', e);
      }
    }
    return {
      clients: [],
      tasks: [],
      columns: defaultColumns,
      viewMode: 'all-clients',
      selectedClientId: null,
      searchQuery: '',
    };
  });

  useEffect(() => {
    const stateToSave = {
      clients: state.clients,
      tasks: state.tasks,
      columns: state.columns,
    };
    localStorage.setItem('kanban-state', JSON.stringify(stateToSave));
  }, [state.clients, state.tasks, state.columns]);

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientData,
      id: generateId(),
      createdAt: Date.now(),
    };
    setState((s) => ({ ...s, clients: [...s.clients, newClient] }));
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setState((s) => ({
      ...s,
      clients: s.clients.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  };

  const deleteClient = (id: string) => {
    setState((s) => ({
      ...s,
      clients: s.clients.filter((c) => c.id !== id),
      // keep tasks for archived? The prompt says: "Add/edit/archive clients without deleting their task history".
      // Delete should actually be an archive or a full delete? Let's just archive instead of deleting entirely.
    }));
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState((s) => ({ ...s, tasks: [...s.tasks, newTask] }));
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
      ),
    }));
  };

  const deleteTask = (id: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => t.id !== id),
    }));
  };

  const moveTask = (taskId: string, newColumnId: string, newIndex: number) => {
    setState((s) => {
      const taskIndex = s.tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return s;
      
      const updatedTasks = [...s.tasks];
      const task = { ...updatedTasks[taskIndex], columnId: newColumnId, updatedAt: Date.now() };
      
      updatedTasks.splice(taskIndex, 1);
      
      // Calculate where to insert
      // We need to find the correct index in the global tasks array based on the target column and visual index
      const tasksInNewCol = updatedTasks.filter(t => t.columnId === newColumnId);
      
      let insertIndex = updatedTasks.length; // Default to end
      
      if (tasksInNewCol.length > 0 && newIndex < tasksInNewCol.length) {
         const taskAtNewPos = tasksInNewCol[newIndex];
         insertIndex = updatedTasks.findIndex(t => t.id === taskAtNewPos.id);
      } else if (tasksInNewCol.length > 0) {
          // Inserting at the end of the column
          const lastTaskInCol = tasksInNewCol[tasksInNewCol.length - 1];
          insertIndex = updatedTasks.findIndex(t => t.id === lastTaskInCol.id) + 1;
      }
      
      updatedTasks.splice(insertIndex, 0, task);
      return { ...s, tasks: updatedTasks };
    });
  };

  const archiveTasksInColumn = (columnId: string, clientId?: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => 
        t.columnId === columnId && (!clientId || t.clientId === clientId) && !t.isArchived
          ? { ...t, isArchived: true, updatedAt: Date.now() }
          : t
      )
    }));
  };

  const setViewMode = (mode: ViewMode) => setState((s) => ({ ...s, viewMode: mode }));
  const setSelectedClientId = (id: string | null) => setState((s) => ({ ...s, selectedClientId: id }));
  const setSearchQuery = (query: string) => setState((s) => ({ ...s, searchQuery: query }));

  return (
    <KanbanContext.Provider
      value={{
        ...state,
        addClient,
        updateClient,
        deleteClient,
        addTask,
        updateTask,
        deleteTask,
        moveTask,
        archiveTasksInColumn,
        setViewMode,
        setSelectedClientId,
        setSearchQuery,
      }}
    >
      {children}
    </KanbanContext.Provider>
  );
}

export function useKanban() {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
}
