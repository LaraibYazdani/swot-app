const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Each board has its own id and its own set of valid quadrant/category keys.
const BOARD_SCHEMAS = {
  swot: ['s', 'w', 'o', 't'],
  visioning1: ['horizon', 'expect', 'tech', 'disappear', 'skills'],
  visioning3: ['start', 'stop', 'continue']
};

function emptyBoard(boardId) {
  return Object.fromEntries(BOARD_SCHEMAS[boardId].map(key => [key, []]));
}

function loadBoards() {
  let boards;
  try {
    boards = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    boards = {};
  }
  for (const boardId of Object.keys(BOARD_SCHEMAS)) {
    if (!boards[boardId]) boards[boardId] = emptyBoard(boardId);
  }
  return boards;
}

function saveBoards() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(boards), 'utf8');
}

let boards = loadBoards();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/visioning1', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'visioning1.html'));
});

app.get('/visioning3', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'visioning3.html'));
});

function requireBoard(req, res, next) {
  if (!BOARD_SCHEMAS[req.params.boardId]) {
    return res.status(404).json({ error: 'Unknown board' });
  }
  next();
}

// Get the current state of a board
app.get('/api/board/:boardId', requireBoard, (req, res) => {
  res.json(boards[req.params.boardId]);
});

// Add an item to a quadrant/category: { key, text, who }
app.post('/api/board/:boardId/item', requireBoard, (req, res) => {
  const { boardId } = req.params;
  const { key, text, who } = req.body || {};
  if (!BOARD_SCHEMAS[boardId].includes(key) || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Invalid item' });
  }
  const item = {
    id: Math.random().toString(36).slice(2, 10),
    text: text.trim().slice(0, 140),
    who: (who || '').toString().trim().slice(0, 24)
  };
  const board = boards[boardId];
  board[key].push(item);
  saveBoards();
  res.json(board);
});

// Delete an item: DELETE /api/board/:boardId/item/:key/:id
app.delete('/api/board/:boardId/item/:key/:id', requireBoard, (req, res) => {
  const { boardId, key, id } = req.params;
  if (!BOARD_SCHEMAS[boardId].includes(key)) {
    return res.status(400).json({ error: 'Invalid key' });
  }
  const board = boards[boardId];
  board[key] = board[key].filter(i => i.id !== id);
  saveBoards();
  res.json(board);
});

// Clear an entire board
app.post('/api/board/:boardId/clear', requireBoard, (req, res) => {
  boards[req.params.boardId] = emptyBoard(req.params.boardId);
  saveBoards();
  res.json(boards[req.params.boardId]);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SWOT board running on port ${PORT}`);
});
