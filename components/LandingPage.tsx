
import React from 'react';
import { Puzzle } from '../types';

interface Props {
  puzzles: Puzzle[];
  onDelete: (id: string) => void;
}

const LandingPage: React.FC<Props> = ({ puzzles, onDelete }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Challenge Your Brain
        </h2>
        <p className="text-lg text-slate-600">
          Create or play crossword puzzles
        </p>
        <button 
          onClick={() => window.location.hash = '#/admin'}
          className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
        >
          Create Puzzle
        </button>
      </div>

      <div className="pt-12">
        <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
          Puzzles ({puzzles.length})
        </h3>

        {puzzles.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-20 text-center">
            <div className="text-6xl mb-4">🧩</div>
            <p className="text-slate-500 text-lg">No puzzles yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {puzzles.map((p) => (
              <div 
                key={p.id} 
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider px-2 py-1 rounded">
                    {p.width}x{p.height}
                  </div>
                  <button 
                    onClick={() => onDelete(p.id)}
                    className="text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2 truncate group-hover:text-indigo-600 transition-colors">
                  {p.title || 'Untitled'}
                </h4>
                <p className="text-sm text-slate-500 mb-2 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {new Date(p.createdAt).toLocaleDateString()}
                </p>
                {p.bestTime && (
                  <p className="text-xs text-indigo-600 font-semibold mb-6">
                    🏆 Best: {Math.floor(p.bestTime / 60)}:{String(p.bestTime % 60).padStart(2, '0')}s ({p.timesPlayed} plays)
                  </p>
                )}
                <button 
                  onClick={() => window.location.hash = `#/play/${p.id}`}
                  className="mt-auto w-full bg-slate-900 text-white py-2 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
                >
                  Play
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LandingPage;
