export type ClientStatus = 'Active' | 'Paused' | 'Archived';
export type RetainerType = 'One-time' | 'Monthly' | 'Project-based';
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type TaskType = 
  | 'Scripting' 
  | 'Shooting' 
  | 'Editing' 
  | 'Thumbnail' 
  | 'Upload' 
  | 'Client Review' 
  | 'Revision' 
  | string;

export interface Client {
  id: string;
  name: string;
  colorTag: string;
  status: ClientStatus;
  retainerType: RetainerType;
  notes?: string;
  createdAt: number;
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  clientId: string;
  columnId: string;
  taskType: TaskType[];
  priority: Priority;
  dueDate: string; // ISO string
  createdAt: number;
  updatedAt: number;
  subtasks: Subtask[];
  isArchived?: boolean;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

export type ViewMode = 'all-clients' | 'single-client' | 'client-dashboard' | 'my-day';
