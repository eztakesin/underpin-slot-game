import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateGrid, PAYLINES } from '../js/paylines.js';
import { SYMBOLS, randomSymbol } from '../js/symbols.js';

const sym = (id) => SYMBOLS.find((s) => s.id === id);
const grid = (rows) => rows.map((row) => row.map(sym));

test('five paylines: 3 rows + 2 diagonals', () => {
  assert.equal(PAYLINES.length, 5);
});

test('three sevens on middle row pays bet x100', () => {
  const g = grid([
    ['cherry', 'lemon', 'bell'],
    ['seven', 'seven', 'seven'],
    ['lemon', 'bell', 'star'],
  ]);
  const { totalWin, wins } = evaluateGrid(g, 25);
  assert.equal(totalWin, 2500);
  assert.equal(wins.length, 1);
  assert.equal(wins[0].lineIndex, 1);
});

test('diagonal win is detected', () => {
  const g = grid([
    ['diamond', 'lemon', 'bell'],
    ['lemon', 'diamond', 'star'],
    ['bell', 'star', 'diamond'],
  ]);
  assert.equal(evaluateGrid(g, 10).totalWin, 400);
});

test('two cherries on a line pays bet x2', () => {
  const g = grid([
    ['cherry', 'cherry', 'bell'],
    ['lemon', 'star', 'bell'],
    ['star', 'lemon', 'diamond'],
  ]);
  assert.equal(evaluateGrid(g, 50).totalWin, 100);
});

test('no match pays nothing', () => {
  const g = grid([
    ['cherry', 'lemon', 'bell'],
    ['star', 'diamond', 'lemon'],
    ['bell', 'star', 'lemon'],
  ]);
  assert.equal(evaluateGrid(g, 100).totalWin, 0);
});

test('weighted random respects weights (seven is rarest)', () => {
  let sevens = 0;
  for (let i = 0; i < 20000; i++) if (randomSymbol().id === 'seven') sevens++;
  assert.ok(sevens > 400 && sevens < 1200, `sevens=${sevens}`);
});
