import { Puzzle } from '../types';

const API_BASE = 'http://localhost:3000/api';

export const api = {
  async getAll(): Promise<Puzzle[]> {
    const res = await fetch(`${API_BASE}/puzzles`);
    if (!res.ok) throw new Error('Failed to fetch puzzles');
    return res.json();
  },

  async getById(id: string): Promise<Puzzle> {
    const res = await fetch(`${API_BASE}/puzzles/${id}`);
    if (!res.ok) throw new Error('Puzzle not found');
    return res.json();
  },

  async save(puzzle: Puzzle): Promise<void> {
    const res = await fetch(`${API_BASE}/puzzles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(puzzle),
    });
    if (!res.ok) throw new Error('Failed to save puzzle');
  },

  async recordSolve(puzzleId: string, solveTime: number): Promise<{ isNewRecord: boolean; bestTime: number; timesPlayed: number }> {
    const res = await fetch(`${API_BASE}/puzzles/${puzzleId}/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ solveTime }),
    });
    if (!res.ok) throw new Error('Failed to record solve');
    const data = await res.json();
    return data;
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/puzzles/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete');
  }
};
