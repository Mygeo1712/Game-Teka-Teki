import { Direction, WordEntry, PlacedWord } from '../types';

interface Candidate {
  x: number;
  y: number;
  direction: Direction;
  intersections: number;
  score: number;
}

export const generateCrossword = (entries: WordEntry[]): { 
  placedWords: PlacedWord[], 
  width: number, 
  height: number,
  success: boolean 
} => {
  const sorted = [...entries]
    .map(e => ({ ...e, word: e.word.trim().toUpperCase() }))
    .sort((a, b) => b.word.length - a.word.length);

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
        c.score = c.intersections * 10;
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

  return {
    placedWords: sorted2,
    width,
    height,
    success: final.length >= 5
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
