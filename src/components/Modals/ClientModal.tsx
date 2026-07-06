import React, { useState, useEffect } from 'react';
import { useKanban } from '../../store';
import { X } from 'lucide-react';
import { ClientStatus, RetainerType } from '../../types';

export function ClientModal({ isOpen, onClose, existingClientId }: { isOpen: boolean, onClose: () => void, existingClientId?: string }) {
  const { addClient, updateClient, clients } = useKanban();
  const [name, setName] = useState('');
  const [colorTag, setColorTag] = useState('#3B82F6');
  const [status, setStatus] = useState<ClientStatus>('Active');
  const [retainerType, setRetainerType] = useState<RetainerType>('Project-based');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (existingClientId) {
        const client = clients.find(c => c.id === existingClientId);
        if (client) {
          setName(client.name);
          setColorTag(client.colorTag);
          setStatus(client.status);
          setRetainerType(client.retainerType);
          setNotes(client.notes || '');
        }
      } else {
        setName('');
        setColorTag('#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'));
        setStatus('Active');
        setRetainerType('Project-based');
        setNotes('');
      }
    }
  }, [isOpen, existingClientId, clients]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (existingClientId) {
      updateClient(existingClientId, { name, colorTag, status, retainerType, notes });
    } else {
      addClient({ name, colorTag, status, retainerType, notes });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden relative flex flex-col max-h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{existingClientId ? 'Edit Client' : 'New Client'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 rounded-full p-1 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name *</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="e.g., Meta Bulls"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                value={status} 
                onChange={e => setStatus(e.target.value as ClientStatus)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Engagement</label>
              <select 
                value={retainerType} 
                onChange={e => setRetainerType(e.target.value as RetainerType)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="One-time">One-time</option>
                <option value="Monthly">Monthly</option>
                <option value="Project-based">Project-based</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand Color</label>
            <div className="flex items-center gap-3">
              <input 
                type="color" 
                value={colorTag}
                onChange={e => setColorTag(e.target.value)}
                className="h-9 w-14 rounded cursor-pointer border border-gray-200"
              />
              <span className="text-sm font-mono text-gray-500">{colorTag}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              placeholder="Important details..."
            />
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
              {existingClientId ? 'Save Changes' : 'Create Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
