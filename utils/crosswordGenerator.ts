import { Direction, WordEntry, PlacedWord } from '../types';

interface Candidate {
  x: number;
  y: number;
  direction: Direction;
  intersections: number;
  score: number;
}

interface GridAttempt {
  words: PlacedWord[];
  score: number;
  unconnectedCount: number;
}

export const generateCrossword = (entries: WordEntry[]): { 
  placedWords: PlacedWord[], 
  width: number, 
  height: number,
  success: boolean,
  difficulty: string
} => {
  const sorted = [...entries]
    .map(e => ({ ...e, word: e.word.trim().toUpperCase() }))
    .sort((a, b) => b.word.length - a.word.length);

  let bestAttempt: GridAttempt | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const placed: PlacedWord[] = [];
    
    if (sorted.length > 0) {
      placed.push({
        ...sorted[0],
        x: 0,
        y: 0,
        direction: Direction.HORIZONTAL,
        number: 1
      });
    }

    for (let i = 1; i < sorted.length; i++) {
      const entry = sorted[i];
      const candidates: Candidate[] = [];

      for (const word of placed) {
        for (let j = 0; j < entry.word.length; j++) {
          for (let k = 0; k < word.word.length; k++) {
            if (entry.word[j] === word.word[k]) {
              const dir = word.direction === Direction.HORIZONTAL ? Direction.VERTICAL : Direction.HORIZONTAL;
              
              let x, y;
              if (dir === Direction.VERTICAL) {
                x = word.x + k;
                y = word.y - j;
              } else {
                x = word.x - j;
                y = word.y + k;
              }

              if (canPlace(entry.word, x, y, dir, placed)) {
                candidates.push({
                  x, y, direction: dir,
                  intersections: countIntersections(entry.word, x, y, dir, placed),
                  score: 0
                });
              }
            }
          }
        }
      }

      if (candidates.length > 0) {
        candidates.forEach(c => {
          c.score = c.intersections * 10 + (Math.random() * 2 - 1);
        });

        candidates.sort((a, b) => b.score - a.score);
        const best = candidates[0];
        
        placed.push({
          ...entry,
          x: best.x,
          y: best.y,
          direction: best.direction,
          number: 0
        });
      }
    }

    const unconnected = sorted.filter((_, idx) => {
      if (idx === 0) return false;
      return !placed.some(pw => pw.word === _.word);
    }).length;

    const score = calculateGridScore(placed);
    const current: GridAttempt = { words: placed, score, unconnectedCount: unconnected };

    if (!bestAttempt || current.unconnectedCount < bestAttempt.unconnectedCount || 
        (current.unconnectedCount === bestAttempt.unconnectedCount && current.score > bestAttempt.score)) {
      bestAttempt = current;
    }

    if (bestAttempt.unconnectedCount === 0) break;
  }

  const placed = bestAttempt!.words;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  placed.forEach(pw => {
    minX = Math.min(minX, pw.x);
    minY = Math.min(minY, pw.y);
    if (pw.direction === Direction.HORIZONTAL) {
      maxX = Math.max(maxX, pw.x + pw.word.length - 1);
      maxY = Math.max(maxY, pw.y);
    } else {
      maxX = Math.max(maxX, pw.x);
      maxY = Math.max(maxY, pw.y + pw.word.length - 1);
    }
  });

  const width = (maxX - minX) + 1;
  const height = (maxY - minY) + 1;

  const final = placed.map(pw => ({
    ...pw,
    x: pw.x - minX,
    y: pw.y - minY
  }));

  const cellNumbers: Record<string, number> = {};
  let num = 1;
  
  const sorted2 = [...final].sort((a, b) => (a.y - b.y) || (a.x - b.x));
  
  sorted2.forEach(pw => {
    const key = `${pw.x},${pw.y}`;
    if (!cellNumbers[key]) {
      cellNumbers[key] = num++;
    }
    pw.number = cellNumbers[key];
  });

  const difficulty = calculateDifficulty(sorted2, width, height);

  return {
    placedWords: sorted2,
    width,
    height,
    success: sorted2.length >= Math.min(5, entries.length),
    difficulty
  };
};

const canPlace = (word: string, x: number, y: number, direction: Direction, placed: PlacedWord[]): boolean => {
  for (let i = 0; i < word.length; i++) {
    const cx = direction === Direction.HORIZONTAL ? x + i : x;
    const cy = direction === Direction.VERTICAL ? y + i : y;

    const existing = getLetterAt(cx, cy, placed);
    if (existing && existing !== word[i]) return false;

    if (!existing) {
      if (direction === Direction.HORIZONTAL) {
        if (getLetterAt(cx, cy - 1, placed)) return false;
        if (getLetterAt(cx, cy + 1, placed)) return false;
      } else {
        if (getLetterAt(cx - 1, cy, placed)) return false;
        if (getLetterAt(cx + 1, cy, placed)) return false;
      }
    }

    if (i === 0) {
      const px = direction === Direction.HORIZONTAL ? x - 1 : x;
      const py = direction === Direction.VERTICAL ? y - 1 : y;
      if (getLetterAt(px, py, placed)) return false;
    }
    if (i === word.length - 1) {
      const nx = direction === Direction.HORIZONTAL ? x + i + 1 : x;
      const ny = direction === Direction.VERTICAL ? y + i + 1 : y;
      if (getLetterAt(nx, ny, placed)) return false;
    }
  }
  return true;
};

const getLetterAt = (x: number, y: number, placed: PlacedWord[]): string | null => {
  for (const pw of placed) {
    for (let i = 0; i < pw.word.length; i++) {
      const cx = pw.direction === Direction.HORIZONTAL ? pw.x + i : pw.x;
      const cy = pw.direction === Direction.VERTICAL ? pw.y + i : pw.y;
      if (cx === x && cy === y) return pw.word[i];
    }
  }
  return null;
};

const countIntersections = (word: string, x: number, y: number, direction: Direction, placed: PlacedWord[]): number => {
  let count = 0;
  for (let i = 0; i < word.length; i++) {
    const cx = direction === Direction.HORIZONTAL ? x + i : x;
    const cy = direction === Direction.VERTICAL ? y + i : y;
    if (getLetterAt(cx, cy, placed)) count++;
  }
  return count;
};

const calculateGridScore = (placed: PlacedWord[]): number => {
  let score = 0;
  for (const pw of placed) {
    score += pw.word.length;
  }
  
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const w1 = placed[i];
      const w2 = placed[j];
      
      for (let a = 0; a < w1.word.length; a++) {
        for (let b = 0; b < w2.word.length; b++) {
          const c1 = w1.direction === Direction.HORIZONTAL ? w1.x + a : w1.x;
          const r1 = w1.direction === Direction.VERTICAL ? w1.y + a : w1.y;
          const c2 = w2.direction === Direction.HORIZONTAL ? w2.x + b : w2.x;
          const r2 = w2.direction === Direction.VERTICAL ? w2.y + b : w2.y;
          
          if (c1 === c2 && r1 === r2) score += 50;
        }
      }
    }
  }
  
  return score;
};

const calculateDifficulty = (words: PlacedWord[], width: number, height: number): string => {
  const avgLen = words.reduce((s, w) => s + w.word.length, 0) / words.length;
  const gridSize = width * height;
  const density = (words.reduce((s, w) => s + w.word.length, 0)) / gridSize;
  
  const hCount = words.filter(w => w.direction === Direction.HORIZONTAL).length;
  const vCount = words.filter(w => w.direction === Direction.VERTICAL).length;
  const balance = Math.abs(hCount - vCount) / words.length;
  
  let score = 0;
  if (avgLen > 6) score += 2;
  if (density > 0.4) score += 2;
  if (balance > 0.3) score += 1;
  if (words.length > 10) score += 2;
  
  if (score >= 6) return 'Hard';
  if (score >= 3) return 'Medium';
  return 'Easy';
};
