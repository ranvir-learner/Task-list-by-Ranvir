import { useState, useEffect, useCallback } from 'react';
import { useKanban } from '../store';

export function useGoogleWorkspace() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const { tasks, clients, columns } = useKanban();

  useEffect(() => {
    fetch('/api/auth/status')
      .then(res => res.json())
      .then(data => setIsAuthenticated(data.authenticated))
      .catch(err => console.error('Error checking auth status:', err));

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'oauth_success') {
        setIsAuthenticated(true);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const login = async () => {
    try {
      const res = await fetch('/api/auth/google/url');
      const data = await res.json();
      const popup = window.open(data.url, 'Google OAuth', 'width=500,height=600');
      if (!popup) {
        alert('Please allow popups to sign in with Google');
      }
    } catch (error) {
      console.error('Error getting OAuth URL:', error);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const syncToDrive = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsSyncing(true);
    try {
      const appState = { tasks, clients, columns };
      await fetch('/api/drive/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: appState })
      });
    } catch (error) {
      console.error('Error syncing to Drive:', error);
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated, tasks, clients, columns]);

  const syncToCalendar = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsSyncing(true);
    try {
      await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks })
      });
    } catch (error) {
      console.error('Error syncing to Calendar:', error);
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated, tasks]);

  return {
    isAuthenticated,
    isSyncing,
    login,
    logout,
    syncToDrive,
    syncToCalendar
  };
}
