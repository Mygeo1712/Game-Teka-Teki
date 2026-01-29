import React, { useState } from 'react';
import { WordEntry, Puzzle, Direction } from '../types';
import { generateCrossword } from '../utils/crosswordGenerator';

interface Props {
  onPublish: (puzzle: Puzzle) => void;
}

const AdminPage: React.FC<Props> = ({ onPublish }) => {
  const [title, setTitle] = useState('');
  const [words, setWords] = useState<WordEntry[]>([
    { word: '', clue: '' },
    { word: '', clue: '' },
    { word: '', clue: '' },
    { word: '', clue: '' },
    { word: '', clue: '' }
  ]);
  const [grid, setGrid] = useState<{ 
    placedWords: any[], width: number, height: number, success: boolean, difficulty?: string 
  } | null>(null);

  const add = () => {
    if (words.length < 15) {
      setWords([...words, { word: '', clue: '' }]);
    }
  };

  const update = (idx: number, field: keyof WordEntry, val: string) => {
    const next = [...words];
    next[idx][field] = val.replace(/\s+/g, '');
    setWords(next);
  };

  const remove = (idx: number) => {
    if (words.length > 5) {
      setWords(words.filter((_, i) => i !== idx));
    }
  };

  const generate = () => {
    const valid = words.filter(e => e.word.length > 1 && e.clue.trim().length > 0);
    if (valid.length < 5) {
      alert('Add at least 5 words with clues');
      return;
    }

    const result = generateCrossword(valid);
    if (!result.success) {
      alert('Could not generate grid. Try different words.');
    }
    setGrid(result);
  };

  const publish = () => {
    if (!grid || !grid.success) return;
    if (!title.trim()) {
      alert('Add a title');
      return;
    }

    const solution: (string | null)[][] = Array(grid.height).fill(null)
      .map(() => Array(grid.width).fill(null));

    grid.placedWords.forEach(pw => {
      for (let i = 0; i < pw.word.length; i++) {
        const x = pw.direction === Direction.HORIZONTAL ? pw.x + i : pw.x;
        const y = pw.direction === Direction.VERTICAL ? pw.y + i : pw.y;
        solution[y][x] = pw.word[i];
      }
    });

    const puzzle: Puzzle = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      createdAt: Date.now(),
      width: grid.width,
      height: grid.height,
      placedWords: grid.placedWords,
      grid: solution,
      difficulty: grid.difficulty
    };

    onPublish(puzzle);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold mb-6 text-slate-800">Puzzle Creator</h2>
        
        <div className="mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Science Trivia"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-sm font-semibold text-slate-700">Words ({words.length}/15)</span>
            <button 
              onClick={add}
              disabled={words.length >= 15}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
            >
              + Add
            </button>
          </div>
          
          <div className="space-y-3">
            {words.map((entry, idx) => (
              <div key={idx} className="flex gap-3 group">
                <div className="flex-1 space-y-2">
                  <input 
                    type="text" 
                    placeholder="WORD"
                    value={entry.word}
                    onChange={(e) => update(idx, 'word', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono uppercase rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-400"
                  />
                  <input 
                    type="text" 
                    placeholder="Clue"
                    value={entry.clue}
                    onChange={(e) => update(idx, 'clue', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <button 
                  onClick={() => remove(idx)}
                  className="self-start mt-2 p-1 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <button 
            onClick={generate}
            className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Generate
          </button>
        </div>
      </div>

      <div className="space-y-6 lg:sticky lg:top-24">
        <h3 className="text-xl font-bold text-slate-800 px-1">Preview</h3>

        {grid && grid.success && (
          <div className="bg-white p-4 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-600">Difficulty:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                grid.difficulty === 'Hard' ? 'bg-red-500' :
                grid.difficulty === 'Medium' ? 'bg-amber-500' :
                'bg-green-500'
              }`}>
                {grid.difficulty || 'Unknown'}
              </span>
            </div>
            <div className="text-xs text-slate-500 text-center">
              {grid.placedWords.length} words • {grid.width}x{grid.height} grid
            </div>
          </div>
        )}
        
        {grid ? (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="overflow-auto max-h-[500px] flex justify-center items-center bg-slate-50 rounded-xl p-4">
              <div 
                className="grid gap-px bg-slate-200 border border-slate-200 shadow-sm"
                style={{ 
                  gridTemplateColumns: `repeat(${grid.width}, 32px)`,
                  gridTemplateRows: `repeat(${grid.height}, 32px)` 
                }}
              >
                {Array.from({ length: grid.height }).map((_, y) => 
                  Array.from({ length: grid.width }).map((_, x) => {
                    const start = grid.placedWords.find(pw => pw.x === x && pw.y === y);
                    let char: string | null = null;
                    grid.placedWords.forEach(pw => {
                      for (let i = 0; i < pw.word.length; i++) {
                        const cx = pw.direction === Direction.HORIZONTAL ? pw.x + i : pw.x;
                        const cy = pw.direction === Direction.VERTICAL ? pw.y + i : pw.y;
                        if (cx === x && cy === y) char = pw.word[i];
                      }
                    });

                    return (
                      <div 
                        key={`${x}-${y}`} 
                        className={`w-8 h-8 flex items-center justify-center relative ${char ? 'bg-white' : 'bg-slate-900'}`}
                      >
                        {start && (
                          <span className="absolute top-0.5 left-0.5 text-[8px] font-bold text-slate-400 leading-none">
                            {start.number}
                          </span>
                        )}
                        <span className="text-xs font-mono font-bold text-slate-800">
                          {char}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-6 flex gap-4">
              <div className="flex-1 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                <p className="text-xs text-indigo-600 font-bold uppercase mb-1">Status</p>
                <p className="text-sm font-semibold text-indigo-900">
                  {grid.success ? 'Ready' : 'Invalid'}
                </p>
              </div>
              <div className="flex-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Words</p>
                <p className="text-sm font-semibold text-slate-800">
                  {grid.placedWords.length} / {words.filter(e => e.word).length}
                </p>
              </div>
            </div>

            {grid.success && (
              <button 
                onClick={publish}
                className="w-full mt-6 bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
              >
                Publish
              </button>
            )}
          </div>
        ) : (
          <div className="bg-slate-100 border-2 border-dashed border-slate-200 rounded-2xl h-[400px] flex flex-col items-center justify-center text-slate-400 px-12 text-center">
            <p className="text-sm font-medium">Add words and click Generate</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
