using System.Collections.Generic;

/// <summary>
/// Pure win-evaluation logic for the 3x3 slot grid.
/// Mirrors js/paylines.js in the WebGL-equivalent build; keep both in sync.
/// Grid is indexed grid[row, col].
/// </summary>
public static class PaylineEvaluator
{
    // 5 paylines: 3 horizontal rows + 2 diagonals, as (row, col) cells.
    public static readonly (int row, int col)[][] Paylines =
    {
        new[] { (0, 0), (0, 1), (0, 2) }, // top row
        new[] { (1, 0), (1, 1), (1, 2) }, // middle row
        new[] { (2, 0), (2, 1), (2, 2) }, // bottom row
        new[] { (0, 0), (1, 1), (2, 2) }, // diagonal down-right
        new[] { (2, 0), (1, 1), (0, 2) }, // diagonal up-right
    };

    public struct Win
    {
        public int LineIndex;
        public string SymbolId;
        public int Amount;
    }

    /// <summary>
    /// Three-of-a-kind on a payline pays bet * symbol payout.
    /// Exactly two cherries on a line pays bet * 2.
    /// </summary>
    public static int Evaluate(SymbolData[,] grid, int bet, List<Win> wins)
    {
        int total = 0;
        for (int i = 0; i < Paylines.Length; i++)
        {
            var cells = Paylines[i];
            SymbolData a = grid[cells[0].row, cells[0].col];
            SymbolData b = grid[cells[1].row, cells[1].col];
            SymbolData c = grid[cells[2].row, cells[2].col];

            if (a.Id == b.Id && b.Id == c.Id)
            {
                int amount = bet * a.Payout;
                wins.Add(new Win { LineIndex = i, SymbolId = a.Id, Amount = amount });
                total += amount;
            }
            else
            {
                int cherries = (a.Id == "cherry" ? 1 : 0)
                             + (b.Id == "cherry" ? 1 : 0)
                             + (c.Id == "cherry" ? 1 : 0);
                if (cherries == 2)
                {
                    int amount = bet * 2;
                    wins.Add(new Win { LineIndex = i, SymbolId = "cherry", Amount = amount });
                    total += amount;
                }
            }
        }
        return total;
    }
}
