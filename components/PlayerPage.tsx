import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Puzzle, Direction } from '../types';
import { api } from '../services/api';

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
  const [time, setTime] = useState(0);
  const [hints, setHints] = useState(3);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (done) return;
    const interval = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [done]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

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
    if (ok) {
      setDone(true);
      api.recordSolve(puzzle.id, time).catch(console.error);
      setSaved(true);
    }
  }, [puzzle, grid, time]);

  const hint = () => {
    if (hints <= 0 || !pos) return;
    const key = `${pos.x},${pos.y}`;
    if (revealed.has(key)) return;
    
    const ans = puzzle.grid[pos.y][pos.x];
    if (ans) {
      const newGrid = grid.map(r => [...r]);
      newGrid[pos.y][pos.x] = ans;
      setGrid(newGrid);
      setHints(h => h - 1);
      setRevealed(new Set([...revealed, key]));
    }
  };

  const click = (x: number, y: number) => {
    if (puzzle.grid[y][x] === null) return;
    if (pos?.x === x && pos?.y === y) {
      setDir(dir === Direction.HORIZONTAL ? Direction.VERTICAL : Direction.HORIZONTAL);
      return;
    }
    setPos({ x, y });
    setDir(Direction.HORIZONTAL);
  };

  const move = useCallback((dx: number, dy: number) => {
    if (!pos) return;
    let nx = pos.x + dx;
    let ny = pos.y + dy;
    if (nx >= 0 && nx < puzzle.width && ny >= 0 && ny < puzzle.height && puzzle.grid[ny][nx] !== null) {
      setPos({ x: nx, y: ny });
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

  const across = puzzle.placedWords.filter(pw => pw.direction === Direction.HORIZONTAL);
  const down = puzzle.placedWords.filter(pw => pw.direction === Direction.VERTICAL);
  
  const filled = grid.flat().filter(c => c).length;
  const total = puzzle.placedWords.reduce((s, w) => s + w.word.length, 0);
  const progress = Math.round((filled / total) * 100);

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start animate-in fade-in duration-700" onKeyDown={handleKey} tabIndex={0}>
      <div className="flex-1 w-full">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{puzzle.title}</h2>
              {puzzle.bestTime && (
                <p className="text-xs text-slate-500 mt-1">
                  Best time: {formatTime(puzzle.bestTime)} ({puzzle.timesPlayed} plays)
                </p>
              )}
            </div>
            <div className="text-right">
              <div className="text-3xl font-mono font-bold text-indigo-600">{formatTime(time)}</div>
              <div className="text-xs text-slate-500">Current</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-slate-600">Progress</span>
                <span className="text-sm font-bold text-indigo-600">{progress}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div 
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={check}
              className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded font-medium hover:bg-indigo-700 transition"
            >
              Check
            </button>
            <button
              onClick={hint}
              disabled={hints <= 0}
              className={`px-4 py-2 rounded font-medium transition ${
                hints <= 0 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-amber-500 text-white hover:bg-amber-600'
              }`}
            >
              Hint ({hints})
            </button>
            {puzzle.difficulty && (
              <div className={`px-3 py-2 rounded font-medium text-white text-sm ${
                puzzle.difficulty === 'Hard' ? 'bg-red-500' :
                puzzle.difficulty === 'Medium' ? 'bg-amber-500' :
                'bg-green-500'
              }`}>
                {puzzle.difficulty}
              </div>
            )}
          </div>

          {match === true && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded text-green-800 text-center font-bold animate-bounce">
              ✓ Perfect! You solved it in {formatTime(time)}
              {saved && <div className="text-sm mt-2">Record saved! 🎉</div>}
            </div>
          )}
          {match === false && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded text-red-800 text-center font-bold">
              ✗ Some answers are incorrect
            </div>
          )}
        </div>

        <div 
          ref={ref}
          className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex justify-center"
        >
          <div 
            className="grid gap-px bg-slate-200 select-none"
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
                      aspect-square flex items-center justify-center relative transition-all duration-100 cursor-pointer text-sm font-bold
                      ${black ? 'bg-slate-900' : 'bg-white hover:bg-slate-50'}
                      ${active ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-100' : 'border border-slate-200'}
                    `}
                  >
                    {start && (
                      <span className="absolute top-0.5 left-0.5 text-[8px] font-bold text-slate-500">
                        {start.number}
                      </span>
                    )}
                    <span className={active ? 'text-indigo-700' : 'text-slate-800'}>
                      {grid[y][x]}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6 lg:sticky lg:top-24 w-full lg:w-80">
        <h3 className="text-xl font-bold text-slate-800 px-1">Clues</h3>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 space-y-6">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Across</h4>
            <ul className="space-y-2">
              {across.map(clue => (
                <li 
                  key={`across-${clue.number}`} 
                  className="text-sm p-2 rounded cursor-pointer transition-colors hover:bg-slate-100"
                  onClick={() => {
                    setPos({ x: clue.x, y: clue.y });
                    setDir(Direction.HORIZONTAL);
                  }}
                >
                  <span className="font-bold text-indigo-600 mr-2">{clue.number}.</span>
                  <span className="text-slate-700">{clue.clue}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Down</h4>
            <ul className="space-y-2">
              {down.map(clue => (
                <li 
                  key={`down-${clue.number}`} 
                  className="text-sm p-2 rounded cursor-pointer transition-colors hover:bg-slate-100"
                  onClick={() => {
                    setPos({ x: clue.x, y: clue.y });
                    setDir(Direction.VERTICAL);
                  }}
                >
                  <span className="font-bold text-indigo-600 mr-2">{clue.number}.</span>
                  <span className="text-slate-700">{clue.clue}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-lg">
          <h4 className="font-bold text-slate-800 mb-2">Tips</h4>
          <ul className="text-xs text-slate-600 space-y-1">
            <li>• Click cell or use arrows to move</li>
            <li>• Type letters to fill cells</li>
            <li>• Press Check to verify answers</li>
            <li>• Click clue to jump to cell</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PlayerPage;
