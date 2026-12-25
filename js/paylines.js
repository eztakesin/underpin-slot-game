// PaylineEvaluator — pure win-evaluation logic (no DOM, unit-tested).
// Grid is grid[row][col], each cell a symbol object {id, payout}.

/** The 5 paylines as lists of [row, col] cells: 3 rows + 2 diagonals. */
export const PAYLINES = [
  [[0, 0], [0, 1], [0, 2]], // top row
  [[1, 0], [1, 1], [1, 2]], // middle row
  [[2, 0], [2, 1], [2, 2]], // bottom row
  [[0, 0], [1, 1], [2, 2]], // diagonal ↘
  [[2, 0], [1, 1], [0, 2]], // diagonal ↗
];

/**
 * Evaluate a grid for a given bet.
 * Returns { totalWin, wins: [{ lineIndex, cells, symbolId, amount }] }.
 * Three-of-a-kind pays bet × symbol.payout.
 * Exactly two cherries on a line pays bet × 2 (consolation).
 */
export function evaluateGrid(grid, bet) {
  const wins = [];
  PAYLINES.forEach((cells, lineIndex) => {
    const symbols = cells.map(([r, c]) => grid[r][c]);
    const [a, b, c] = symbols;
    if (a.id === b.id && b.id === c.id) {
      wins.push({ lineIndex, cells, symbolId: a.id, amount: bet * a.payout });
    } else if (symbols.filter((s) => s.id === 'cherry').length === 2) {
      wins.push({ lineIndex, cells, symbolId: 'cherry', amount: bet * 2 });
    }
  });
  return { totalWin: wins.reduce((sum, w) => sum + w.amount, 0), wins };
}
