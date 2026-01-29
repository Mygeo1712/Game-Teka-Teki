import React, { useState, useEffect } from 'react';
import { Puzzle } from './types';
import AdminPage from './components/AdminPage';
import PlayerPage from './components/PlayerPage';
import LandingPage from './components/LandingPage';
import { api } from './services/api';
import { ThemeProvider, useTheme } from './context/ThemeContext';

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'admin' | 'player'>('landing');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'connected' | 'error' | 'connecting'>('connecting');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getAll();
      setPuzzles(data);
      setStatus('connected');
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();

    const handleRouteChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/play/')) {
        const id = hash.replace('#/play/', '');
        setCurrentId(id);
        setView('player');
      } else if (hash === '#/admin') {
        setView('admin');
      } else {
        setView('landing');
        load();
      }
    };

    window.addEventListener('hashchange', handleRouteChange);
    handleRouteChange();

    return () => window.removeEventListener('hashchange', handleRouteChange);
  }, []);

  const publish = async (puzzle: Puzzle) => {
    try {
      setLoading(true);
      await api.save(puzzle);
      alert('Puzzle published!');
      window.location.hash = '#/';
    } catch (err) {
      alert('Failed to save. Is your server running?');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this puzzle?')) return;
    try {
      await api.delete(id);
      setPuzzles(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert('Error deleting');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col text-slate-900 dark:text-slate-100">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => window.location.hash = '#/'}
          >
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold group-hover:bg-indigo-700 transition-colors">
              X
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Cross<span className="text-indigo-600">Gen</span>
            </h1>
            <div className="ml-4 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">
              <span className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-green-500' : status === 'error' ? 'bg-red-500' : 'bg-yellow-500 animate-pulse'}`}></span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                {status === 'connected' ? 'DB Connected' : status === 'error' ? 'DB Offline' : 'Syncing'}
              </span>
            </div>
          </div>
          
          <nav className="flex gap-4">
            <button 
              onClick={() => window.location.hash = '#/admin'}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'admin' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Creator Mode
            </button>
            <button 
              onClick={() => window.location.hash = '#/'}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'landing' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Explore
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-grow container mx-auto max-w-6xl px-4 py-8">
        {loading && view === 'landing' && (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          </div>
        )}
        
        {!loading && view === 'landing' && (
          <LandingPage 
            puzzles={puzzles} 
            onDelete={remove}
          />
        )}
        {view === 'admin' && (
          <AdminPage onPublish={publish} />
        )}
        {view === 'player' && currentId && (
          <PlayerPage 
            puzzle={puzzles.find(p => p.id === currentId) || null} 
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-sm">
          <div>&copy; {new Date().getFullYear()} CrossGen</div>
          <div className="text-xs text-slate-400">Node.js + PostgreSQL</div>
        </div>
      </footer>
    </div>
  );
};

const AppWithTheme: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

const AppContent: React.FC = () => {
  const { dark, toggle } = useTheme();

  return (
    <div className={dark ? 'dark' : ''}>
      <App />
      <button
        onClick={toggle}
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-800 flex items-center justify-center hover:shadow-lg transition shadow-md z-40"
        title={dark ? 'Light mode' : 'Dark mode'}
      >
        {dark ? '☀️' : '🌙'}
      </button>
    </div>
  );
};

export default AppWithTheme;
