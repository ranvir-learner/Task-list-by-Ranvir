import React, { useState, useEffect } from 'react';
import { useKanban } from '../../store';
import { X, Sparkles } from 'lucide-react';
import { TaskType, Priority } from '../../types';

export function TaskModal({ isOpen, onClose, existingTaskId }: { isOpen: boolean, onClose: () => void, existingTaskId?: string }) {
  const { clients, columns, tasks, addTask, updateTask, selectedClientId } = useKanban();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [columnId, setColumnId] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [taskTypeStr, setTaskTypeStr] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (existingTaskId) {
        const task = tasks.find(t => t.id === existingTaskId);
        if (task) {
          setTitle(task.title);
          setDescription(task.description);
          setClientId(task.clientId);
          setColumnId(task.columnId);
          setPriority(task.priority);
          setTaskTypeStr(task.taskType.join(', '));
          setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
        }
      } else {
        setTitle('');
        setDescription('');
        setClientId(selectedClientId || (clients.length > 0 ? clients[0].id : ''));
        
        const todoCol = columns.find(c => c.title.toLowerCase().includes('to do'));
        setColumnId(todoCol ? todoCol.id : (columns.length > 0 ? columns[0].id : ''));
        
        setPriority('Medium');
        setTaskTypeStr('');
        setDueDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [isOpen, existingTaskId, tasks, selectedClientId, clients, columns]);

  if (!isOpen) return null;

  const handleAIFormat = async () => {
    if (!description) {
      alert('Please enter a description to categorize first.');
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch('/api/tasks/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: description, clientContext: clients.find(c => c.id === clientId)?.name })
      });
      const data = await res.json();
      if (data) {
        if (data.title) setTitle(data.title);
        if (data.description) setDescription(data.description);
        if (data.priority) setPriority(data.priority);
        if (data.tags && Array.isArray(data.tags)) setTaskTypeStr(data.tags.join(', '));
      }
    } catch (err) {
      console.error('Failed to categorize:', err);
      alert('Failed to categorize task via AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
        alert('Please select a client.');
        return;
    }
    
    const taskTypeArray = taskTypeStr.split(',').map(s => s.trim()).filter(Boolean);

    if (existingTaskId) {
      updateTask(existingTaskId, {
        title,
        description,
        clientId,
        columnId,
        priority,
        taskType: taskTypeArray,
        dueDate: dueDate ? new Date(dueDate).toISOString() : '',
      });
    } else {
      addTask({
        title,
        description,
        clientId,
        columnId,
        priority,
        taskType: taskTypeArray,
        dueDate: dueDate ? new Date(dueDate).toISOString() : '',
        subtasks: []
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden relative flex flex-col max-h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{existingTaskId ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 rounded-full p-1 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
            <select 
              value={clientId} 
              onChange={e => setClientId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            >
              <option value="" disabled>Select a client...</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="E.g., Shoot Product B-Roll"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <button 
                type="button" 
                onClick={handleAIFormat}
                disabled={isGenerating || !description}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3" />
                {isGenerating ? 'Categorizing...' : 'AI Format & Categorize'}
              </button>
            </div>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              placeholder="Enter raw task details to categorize via AI..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                value={columnId} 
                onChange={e => setColumnId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                {columns.map(c => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select 
                value={priority} 
                onChange={e => setPriority(e.target.value as Priority)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
              <input 
                type="text" 
                value={taskTypeStr}
                onChange={e => setTaskTypeStr(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Shooting, Editing..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input 
                type="date" 
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-black rounded-lg transition-colors shadow-sm"
            >
              {existingTaskId ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
