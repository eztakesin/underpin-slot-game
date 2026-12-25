// SymbolData — ScriptableObject-style configuration for slot symbols.
// weight: relative probability of the symbol landing in a cell.
// payout: multiplier of the total bet for three-of-a-kind on a payline.
export const SYMBOLS = [
  { id: 'cherry',  glyph: '🍒', weight: 30, payout: 5 },
  { id: 'lemon',   glyph: '🍋', weight: 25, payout: 8 },
  { id: 'bell',    glyph: '🔔', weight: 20, payout: 12 },
  { id: 'star',    glyph: '⭐', weight: 13, payout: 20 },
  { id: 'diamond', glyph: '💎', weight: 8,  payout: 40 },
  { id: 'seven',   glyph: '7️⃣', weight: 4,  payout: 100 },
];

const TOTAL_WEIGHT = SYMBOLS.reduce((sum, s) => sum + s.weight, 0);

/** Pick one symbol by weighted random. rng: () => [0,1), injectable for tests. */
export function randomSymbol(rng = Math.random) {
  let roll = rng() * TOTAL_WEIGHT;
  for (const symbol of SYMBOLS) {
    roll -= symbol.weight;
    if (roll < 0) return symbol;
  }
  return SYMBOLS[SYMBOLS.length - 1];
}

/** Build a random 3x3 grid as grid[row][col] of symbol objects. */
export function randomGrid(rng = Math.random) {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => randomSymbol(rng)));
}
