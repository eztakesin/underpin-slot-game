// SlotMachine — game controller (the MonoBehaviour equivalent).
// Owns state (balance, bet, grid), drives reel animation, renders UI.
import { SYMBOLS, randomSymbol, randomGrid } from './symbols.js';
import { evaluateGrid } from './paylines.js';

const BET_STEPS = [10, 25, 50, 100, 250];
const START_BALANCE = 1000;

const state = {
  balance: START_BALANCE,
  betIndex: 1, // 25
  grid: randomGrid(),
  spinning: false,
  spins: 0,
  biggestWin: 0,
  lastWin: null,
};

const $ = (id) => document.getElementById(id);
const els = {
  reels: $('reels'), message: $('message'), balance: $('balance'),
  bet: $('bet'), win: $('win'), spin: $('spin'), refill: $('refill'),
  betDown: $('bet-down'), betUp: $('bet-up'), paytable: $('paytable'),
  statSpins: $('stat-spins'), statBiggest: $('stat-biggest'), statLast: $('stat-last'),
};

// Build the 3x3 cells once; cellEls[row][col].
const cellEls = [];
for (let row = 0; row < 3; row++) {
  cellEls.push([]);
  for (let col = 0; col < 3; col++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    els.reels.appendChild(cell);
    cellEls[row].push(cell);
  }
}

els.paytable.innerHTML = SYMBOLS
  .map((s) => `<li>${s.glyph}${s.glyph}${s.glyph} ×${s.payout}</li>`)
  .join('');

const fmt = (n) => n.toLocaleString('en-US');
const bet = () => BET_STEPS[state.betIndex];

function render(highlight = new Set()) {
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      cellEls[r][c].textContent = state.grid[r][c].glyph;
      cellEls[r][c].classList.toggle('win', highlight.has(`${r},${c}`));
    }
  els.balance.textContent = fmt(state.balance);
  els.bet.textContent = fmt(bet());
  els.betDown.disabled = state.spinning || state.betIndex === 0;
  els.betUp.disabled = state.spinning || state.betIndex === BET_STEPS.length - 1;
  els.spin.disabled = state.spinning;
  els.refill.hidden = state.balance >= BET_STEPS[0];
  els.statSpins.textContent = state.spins;
  els.statBiggest.textContent = fmt(state.biggestWin);
  els.statLast.textContent = state.lastWin === null ? '—' : fmt(state.lastWin);
}

function spin() {
  if (state.spinning) return;
  if (state.balance < bet()) {
    els.message.textContent = 'Not enough balance — lower your bet or refill.';
    render();
    return;
  }
  state.spinning = true;
  state.balance -= bet();
  state.spins += 1;
  els.win.textContent = '0';
  els.message.textContent = 'Spinning…';
  render();

  const finalGrid = randomGrid();
  // Animate: cycle random glyphs per column, stop columns left → right.
  const timers = [0, 1, 2].map((col) =>
    setInterval(() => {
      for (let row = 0; row < 3; row++) {
        cellEls[row][col].textContent = randomSymbol().glyph;
        cellEls[row][col].classList.add('spinning');
      }
    }, 70));

  [450, 750, 1050].forEach((delay, col) => {
    setTimeout(() => {
      clearInterval(timers[col]);
      for (let row = 0; row < 3; row++) {
        state.grid[row][col] = finalGrid[row][col];
        cellEls[row][col].classList.remove('spinning');
      }
      render();
      if (col === 2) settle();
    }, delay);
  });
}

function settle() {
  const { totalWin, wins } = evaluateGrid(state.grid, bet());
  state.balance += totalWin;
  state.lastWin = totalWin;
  state.biggestWin = Math.max(state.biggestWin, totalWin);
  state.spinning = false;
  els.win.textContent = fmt(totalWin);
  const highlight = new Set(wins.flatMap((w) => w.cells.map(([r, c]) => `${r},${c}`)));
  els.message.textContent = totalWin > 0
    ? `🎉 You win ${fmt(totalWin)} on ${wins.length} payline${wins.length > 1 ? 's' : ''}!`
    : 'No win — spin again!';
  render(highlight);
}

els.spin.addEventListener('click', spin);
els.betDown.addEventListener('click', () => { state.betIndex--; render(); });
els.betUp.addEventListener('click', () => { state.betIndex++; render(); });
els.refill.addEventListener('click', () => {
  state.balance += START_BALANCE;
  els.message.textContent = 'Refilled 1,000 credits. Good luck!';
  render();
});
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); spin(); }
});

render();
