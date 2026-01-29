export enum Direction {
  HORIZONTAL = 'horizontal',
  VERTICAL = 'vertical'
}

export interface WordEntry {
  word: string;
  clue: string;
}

export interface PlacedWord extends WordEntry {
  x: number;
  y: number;
  direction: Direction;
  number: number;
}

export interface GridCell {
  char: string | null;
  wordNumbers: number[];
  isBlack: boolean;
  x: number;
  y: number;
}

export interface Puzzle {
  id: string;
  title: string;
  createdAt: number;
  width: number;
  height: number;
  placedWords: PlacedWord[];
  grid: (string | null)[][];
  difficulty?: string;
  bestTime?: number;
  timesPlayed?: number;
}

export interface PlayerState {
  currentGrid: string[][];
  isFinished: boolean;
  startTime: number;
  endTime?: number;
  solveTime?: number;
}

export interface SolveRecord {
  puzzleId: string;
  solveTime: number;
  solvedAt: number;
}
