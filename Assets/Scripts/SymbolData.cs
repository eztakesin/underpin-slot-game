using UnityEngine;

/// <summary>
/// Symbol configuration (ScriptableObject-style data, kept as a plain class
/// so the assignment scene needs no asset setup). Mirrors js/symbols.js.
/// Weight = relative landing probability; Payout = bet multiplier for
/// three-of-a-kind on a payline.
/// </summary>
public class SymbolData
{
    public string Id;
    public string Glyph;
    public int Weight;
    public int Payout;

    public static readonly SymbolData[] All =
    {
        new SymbolData { Id = "cherry",  Glyph = "🍒", Weight = 30, Payout = 5 },
        new SymbolData { Id = "lemon",   Glyph = "🍋", Weight = 25, Payout = 8 },
        new SymbolData { Id = "bell",    Glyph = "🔔", Weight = 20, Payout = 12 },
        new SymbolData { Id = "star",    Glyph = "⭐", Weight = 13, Payout = 20 },
        new SymbolData { Id = "diamond", Glyph = "💎", Weight = 8,  Payout = 40 },
        new SymbolData { Id = "seven",   Glyph = "7️⃣", Weight = 4,  Payout = 100 },
    };

    public static SymbolData RandomSymbol()
    {
        int total = 0;
        foreach (var s in All) total += s.Weight;
        int roll = Random.Range(0, total);
        foreach (var s in All)
        {
            roll -= s.Weight;
            if (roll < 0) return s;
        }
        return All[All.Length - 1];
    }
}
