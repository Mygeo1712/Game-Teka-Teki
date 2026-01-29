const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'api_demo',
  password: '#17Des2003',
  port: 5432,
});

app.get('/api/puzzles', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM puzzles ORDER BY created_at DESC');
    const puzzles = result.rows.map(row => ({
      id: row.url_id,
      title: row.title,
      createdAt: row.created_at,
      width: row.grid_data[0].length,
      height: row.grid_data.length,
      grid: row.grid_data,
      placedWords: row.clues,
      difficulty: row.difficulty,
      bestTime: row.best_time,
      timesPlayed: row.times_played || 0
    }));
    res.json(puzzles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/api/puzzles/:url_id', async (req, res) => {
  try {
    const { url_id } = req.params;
    const result = await pool.query('SELECT * FROM puzzles WHERE url_id = $1', [url_id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    const row = result.rows[0];
    res.json({
      id: row.url_id,
      title: row.title,
      createdAt: row.created_at,
      width: row.grid_data[0].length,
      height: row.grid_data.length,
      grid: row.grid_data,
      placedWords: row.clues,
      difficulty: row.difficulty,
      bestTime: row.best_time,
      timesPlayed: row.times_played || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/puzzles', async (req, res) => {
  try {
    const { id, title, grid, placedWords } = req.body;
    await pool.query(
      'INSERT INTO puzzles (url_id, title, grid_data, clues) VALUES ($1, $2, $3, $4)',
      [id, title, JSON.stringify(grid), JSON.stringify(placedWords)]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save puzzle' });
  }
});

app.delete('/api/puzzles/:url_id', async (req, res) => {
  try {
    const { url_id } = req.params;
    await pool.query('DELETE FROM puzzles WHERE url_id = $1', [url_id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Delete error' });
  }
});

app.post('/api/puzzles/:url_id/solve', async (req, res) => {
  try {
    const { url_id } = req.params;
    const { solveTime } = req.body;
    
    if (!solveTime || solveTime < 0) {
      return res.status(400).json({ error: 'Invalid solve time' });
    }

    const current = await pool.query('SELECT best_time, times_played FROM puzzles WHERE url_id = $1', [url_id]);
    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Puzzle not found' });
    }

    const { best_time, times_played } = current.rows[0];
    const newBestTime = best_time ? Math.min(best_time, solveTime) : solveTime;
    const newTimesPlayed = (times_played || 0) + 1;

    await pool.query(
      'UPDATE puzzles SET best_time = $1, times_played = $2 WHERE url_id = $3',
      [newBestTime, newTimesPlayed, url_id]
    );

    res.json({ 
      success: true, 
      bestTime: newBestTime, 
      timesPlayed: newTimesPlayed,
      isNewRecord: newBestTime === solveTime
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to record solve' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
