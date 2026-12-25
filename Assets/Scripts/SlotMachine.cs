using System.Collections;
using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

/// <summary>
/// Game controller MonoBehaviour for the 3x3 slot machine scene.
/// Attach to the Canvas; wire the 9 cell labels (row-major), balance/bet/win
/// texts and the spin button in the Inspector. Mirrors js/slot-machine.js.
/// </summary>
public class SlotMachine : MonoBehaviour
{
    [Header("Reels (9 cells, row-major)")]
    public TextMeshProUGUI[] cells = new TextMeshProUGUI[9];

    [Header("UI")]
    public TextMeshProUGUI balanceText;
    public TextMeshProUGUI betText;
    public TextMeshProUGUI winText;
    public TextMeshProUGUI messageText;
    public Button spinButton;

    private static readonly int[] BetSteps = { 10, 25, 50, 100, 250 };
    private const int StartBalance = 1000;

    private int balance = StartBalance;
    private int betIndex = 1; // 25
    private bool spinning;
    private readonly SymbolData[,] grid = new SymbolData[3, 3];

    private int Bet => BetSteps[betIndex];

    private void Start()
    {
        for (int r = 0; r < 3; r++)
            for (int c = 0; c < 3; c++)
                grid[r, c] = SymbolData.RandomSymbol();
        spinButton.onClick.AddListener(Spin);
        Render();
    }

    public void Spin()
    {
        if (spinning) return;
        if (balance < Bet)
        {
            messageText.text = "Not enough balance — lower your bet or refill.";
            return;
        }
        StartCoroutine(SpinRoutine());
    }

    private IEnumerator SpinRoutine()
    {
        spinning = true;
        balance -= Bet;
        winText.text = "0";
        messageText.text = "Spinning...";
        Render();

        var finalGrid = new SymbolData[3, 3];
        for (int r = 0; r < 3; r++)
            for (int c = 0; c < 3; c++)
                finalGrid[r, c] = SymbolData.RandomSymbol();

        // Cycle random glyphs; stop columns left to right (staggered).
        float[] stopAt = { 0.45f, 0.75f, 1.05f };
        float elapsed = 0f;
        var stopped = new bool[3];
        while (elapsed < stopAt[2])
        {
            elapsed += Time.deltaTime;
            for (int col = 0; col < 3; col++)
            {
                if (stopped[col]) continue;
                if (elapsed >= stopAt[col])
                {
                    stopped[col] = true;
                    for (int row = 0; row < 3; row++)
                        grid[row, col] = finalGrid[row, col];
                }
                else
                {
                    for (int row = 0; row < 3; row++)
                        cells[row * 3 + col].text = SymbolData.RandomSymbol().Glyph;
                }
            }
            RenderCells();
            yield return null;
        }

        var wins = new List<PaylineEvaluator.Win>();
        int totalWin = PaylineEvaluator.Evaluate(grid, Bet, wins);
        balance += totalWin;
        spinning = false;
        winText.text = totalWin.ToString("N0");
        messageText.text = totalWin > 0
            ? $"You win {totalWin:N0} on {wins.Count} payline(s)!"
            : "No win — spin again!";
        Render();
    }

    public void ChangeBet(int delta)
    {
        if (spinning) return;
        betIndex = Mathf.Clamp(betIndex + delta, 0, BetSteps.Length - 1);
        Render();
    }

    public void Refill()
    {
        balance += StartBalance;
        messageText.text = "Refilled 1,000 credits. Good luck!";
        Render();
    }

    private void RenderCells()
    {
        for (int r = 0; r < 3; r++)
            for (int c = 0; c < 3; c++)
                cells[r * 3 + c].text = grid[r, c].Glyph;
    }

    private void Render()
    {
        RenderCells();
        balanceText.text = balance.ToString("N0");
        betText.text = Bet.ToString("N0");
        spinButton.interactable = !spinning;
    }
}
