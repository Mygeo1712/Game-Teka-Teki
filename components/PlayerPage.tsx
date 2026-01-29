import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Puzzle, Direction } from '../types';

interface Props {
  puzzle: Puzzle | null;
}

const PlayerPage: React.FC<Props> = ({ puzzle }) => {
  if (!puzzle) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Not Found</h2>
        <button 
          onClick={() => window.location.hash = '#/'}
          className="text-indigo-600 font-bold hover:underline"
        >
          Back
        </button>
      </div>
    );
  }

  const [grid, setGrid] = useState<string[][]>(
    Array(puzzle.height).fill(null).map(() => Array(puzzle.width).fill(''))
  );
  const [pos, setPos] = useState<{ x: number, y: number } | null>(null);
  const [dir, setDir] = useState<Direction>(Direction.HORIZONTAL);
  const [done, setDone] = useState(false);
  const [match, setMatch] = useState<boolean | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const check = useCallback(() => {
    let ok = true;
    for (let y = 0; y < puzzle.height; y++) {
      for (let x = 0; x < puzzle.width; x++) {
        const ans = puzzle.grid[y][x];
        if (ans && grid[y][x].toUpperCase() !== ans.toUpperCase()) {
          ok = false;
          break;
        }
      }
      if (!ok) break;
    }
    setMatch(ok);
    if (ok) setDone(true);
  }, [puzzle, grid]);

  const click = (x: number, y: number) => {
    if (puzzle.grid[y][x] === null) return;
    if (pos?.x === x && pos?.y === y) {
      setDir(prev => prev === Direction.HORIZONTAL ? Direction.VERTICAL : Direction.HORIZONTAL);
    } else {
      setPos({ x, y });
    }
  };

  const move = useCallback((dx: number, dy: number) => {
    if (!pos) return;
    let nx = pos.x + dx;
    let ny = pos.y + dy;
    if (nx >= 0 && nx < puzzle.width && ny >= 0 && ny < puzzle.height) {
      if (puzzle.grid[ny][nx] !== null) {
        setPos({ x: nx, y: ny });
      }
    }
  }, [pos, puzzle]);

  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (!pos || done) return;

    if (e.key === 'ArrowRight') move(1, 0);
    else if (e.key === 'ArrowLeft') move(-1, 0);
    else if (e.key === 'ArrowDown') move(0, 1);
    else if (e.key === 'ArrowUp') move(0, -1);
    else if (e.key === 'Backspace') {
      const next = [...grid];
      next[pos.y][pos.x] = '';
      setGrid(next);
      if (dir === Direction.HORIZONTAL) move(-1, 0);
      else move(0, -1);
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      const next = [...grid];
      next[pos.y][pos.x] = e.key.toUpperCase();
      setGrid(next);
      if (dir === Direction.HORIZONTAL) move(1, 0);
      else move(0, 1);
    }
  }, [pos, grid, dir, done, move]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {};
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const across = puzzle.placedWords.filter(pw => pw.direction === Direction.HORIZONTAL);
  const down = puzzle.placedWords.filter(pw => pw.direction === Direction.VERTICAL);

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start animate-in fade-in duration-700" onKeyDown={handleKey} tabIndex={0}>
      <div className="w-full lg:flex-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-extrabold text-slate-800">{puzzle.title}</h2>
            <div className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {puzzle.width}x{puzzle.height}
            </div>
          </div>

          <div 
            ref={ref}
            className="flex justify-center items-center bg-slate-50 p-4 rounded-xl border border-slate-100 outline-none"
          >
            <div 
              className="grid gap-px bg-slate-200 border border-slate-300 shadow-md select-none"
              style={{ 
                gridTemplateColumns: `repeat(${puzzle.width}, minmax(30px, 45px))`,
                gridTemplateRows: `repeat(${puzzle.height}, minmax(30px, 45px))` 
              }}
            >
              {Array.from({ length: puzzle.height }).map((_, y) => 
                Array.from({ length: puzzle.width }).map((_, x) => {
                  const ans = puzzle.grid[y][x];
                  const start = puzzle.placedWords.find(pw => pw.x === x && pw.y === y);
                  const active = pos?.x === x && pos?.y === y;
                  const black = ans === null;

                  return (
                    <div 
                      key={`${x}-${y}`} 
                      onClick={() => click(x, y)}
                      className={`
                        aspect-square flex items-center justify-center relative transition-all duration-100 cursor-pointer
                        ${black ? 'bg-slate-900' : 'bg-white hover:bg-slate-50'}
                        ${active ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-50' : ''}
                      `}
                    >
                      {start && (
                        <span className="absolute top-0.5 left-0.5 text-[8px] md:text-[10px] font-bold text-slate-400 leading-none">
                          {start.number}
                        </span>
                      )}
                      <span className={`text-sm md:text-lg font-bold ${active ? 'text-indigo-600' : 'text-slate-800'}`}>
                        {grid[y][x]}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 items-center">
            <button 
              onClick={check}
              className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 transition-colors"
            >
              Check
            </button>
            <button 
              onClick={() => {
                if(confirm('Clear all?')) {
                  setGrid(Array(puzzle.height).fill(null).map(() => Array(puzzle.width).fill('')));
                  setMatch(null);
                  setDone(false);
                }
              }}
              className="text-slate-500 font-semibold hover:text-slate-700"
            >
              Reset
            </button>

            {match === true && (
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-bold animate-bounce">
                🎉 Complete!
              </div>
            )}
            {match === false && (
              <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg font-bold">
                Incorrect answers. Try again!
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-80 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <div className="w-1 h-5 bg-indigo-600 rounded-full"></div>
            Clues
          </h3>

          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Across</h4>
              <ul className="space-y-3">
                {across.map(clue => (
                  <li 
                    key={`across-${clue.number}`} 
                    className={`text-sm p-2 rounded-lg transition-colors cursor-pointer ${pos && puzzle.placedWords.some(pw => pw.number === clue.number && pw.direction === Direction.HORIZONTAL && pw.x <= pos.x && pos.x < pw.x + pw.word.length && pw.y === pos.y) ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    onClick={() => {
                      setPos({ x: clue.x, y: clue.y });
                      setDir(Direction.HORIZONTAL);
                    }}
                  >
                    <span className="font-bold mr-2">{clue.number}.</span>
                    {clue.clue}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Down</h4>
              <ul className="space-y-3">
                {down.map(clue => (
                  <li 
                    key={`down-${clue.number}`} 
                    className={`text-sm p-2 rounded-lg transition-colors cursor-pointer ${pos && puzzle.placedWords.some(pw => pw.number === clue.number && pw.direction === Direction.VERTICAL && pw.y <= pos.y && pos.y < pw.y + pw.word.length && pw.x === pos.x) ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    onClick={() => {
                      setPos({ x: clue.x, y: clue.y });
                      setDir(Direction.VERTICAL);
                    }}
                  >
                    <span className="font-bold mr-2">{clue.number}.</span>
                    {clue.clue}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white">
          <h4 className="font-bold mb-2">Controls</h4>
          <ul className="text-xs space-y-2 opacity-90">
            <li>• <span className="font-bold">Arrows</span> to move</li>
            <li>• Click cell to focus</li>
            <li>• Type to fill & advance</li>
            <li>• <span className="font-bold">Backspace</span> to clear</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PlayerPage;
