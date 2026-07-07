const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

const EMPTY_BOARD = { s: [], w: [], o: [], t: [] };

function loadBoard() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return structuredClone(EMPTY_BOARD);
  }
}

function saveBoard(board) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(board), 'utf8');
}

let board = loadBoard();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Get the current board state
app.get('/api/board', (req, res) => {
  res.json(board);
});

// Add an item to a quadrant: { key: 's'|'w'|'o'|'t', text, who }
app.post('/api/board/item', (req, res) => {
  const { key, text, who } = req.body || {};
  if (!['s', 'w', 'o', 't'].includes(key) || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Invalid item' });
  }
  const item = {
    id: Math.random().toString(36).slice(2, 10),
    text: text.trim().slice(0, 140),
    who: (who || '').toString().trim().slice(0, 24)
  };
  board[key] = board[key] || [];
  board[key].push(item);
  saveBoard(board);
  res.json(board);
});

// Delete an item: DELETE /api/board/item/:key/:id
app.delete('/api/board/item/:key/:id', (req, res) => {
  const { key, id } = req.params;
  if (!['s', 'w', 'o', 't'].includes(key)) {
    return res.status(400).json({ error: 'Invalid key' });
  }
  board[key] = (board[key] || []).filter(i => i.id !== id);
  saveBoard(board);
  res.json(board);
});

// Clear the entire board
app.post('/api/board/clear', (req, res) => {
  board = structuredClone(EMPTY_BOARD);
  saveBoard(board);
  res.json(board);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SWOT board running on port ${PORT}`);
});
