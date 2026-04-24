/**
 * ProbabilityEngine — calculates match probability for each face-down card
 * based on remaining deck state, positional adjacency, and symbol frequency.
 */

export class ProbabilityEngine {
  constructor(totalCards = 40, symbols = 20) {
    this.totalCards = totalCards;
    this.symbols = symbols;
  }

  /**
   * Calculate probability distribution for all face-down cards
   * given the currently flipped card's symbol.
   *
   * @param {Array} cards         — full card array [{id, symbol, state}]
   * @param {Object} flippedCard  — the currently revealed card
   * @returns {Map<id, probability>}
   */
  calculate(cards, flippedCard) {
    if (!flippedCard) return new Map();

    const faceDownCards = cards.filter(
      (c) => c.state === "hidden" && c.id !== flippedCard.id
    );
    const remainingUnmatched = cards.filter((c) => c.state === "hidden");

    // Count how many of this symbol are still face-down
    const sameSymbolCount = remainingUnmatched.filter(
      (c) => c.symbol === flippedCard.symbol && c.id !== flippedCard.id
    ).length;

    const totalFaceDown = faceDownCards.length;

    const probabilities = new Map();

    faceDownCards.forEach((card) => {
      // Base probability: how many matches exist among face-down cards
      let base = totalFaceDown > 0 ? sameSymbolCount / totalFaceDown : 0;

      // Positional bonus: adjacent cards get +20%
      const adjacencyBonus = this._isAdjacent(flippedCard, card, 8) ? 0.20 : 0;

      // Symbol frequency penalty: if symbol is rare (appears less), lower prob
      const symbolFreq = this._symbolFrequency(cards, card.symbol);
      const frequencyMultiplier = 0.7 + 0.3 * symbolFreq;

      let probability = (base + adjacencyBonus) * frequencyMultiplier;

      // If this card IS the match, hard-set high probability (but not 100% — Hisoka lies)
      if (card.symbol === flippedCard.symbol) {
        probability = Math.min(0.95, Math.max(probability, 0.70));
      }

      // Clamp between 1% and 95%
      probability = Math.max(0.01, Math.min(0.95, probability));

      probabilities.set(card.id, Math.round(probability * 100));
    });

    return probabilities;
  }

  /**
   * Returns the best-move suggestion: highest probability card id.
   */
  getBestMove(probabilities) {
    let bestId = null;
    let bestProb = -1;
    probabilities.forEach((prob, id) => {
      if (prob > bestProb) {
        bestProb = prob;
        bestId = id;
      }
    });
    return bestId;
  }

  // ── private helpers ────────────────────────────────────────────────────────

  _isAdjacent(cardA, cardB, cols) {
    const rowA = Math.floor(cardA.id / cols);
    const colA = cardA.id % cols;
    const rowB = Math.floor(cardB.id / cols);
    const colB = cardB.id % cols;
    return Math.abs(rowA - rowB) <= 1 && Math.abs(colA - colB) <= 1;
  }

  _symbolFrequency(cards, symbol) {
    const total = cards.length;
    const count = cards.filter((c) => c.symbol === symbol).length;
    return count / total;
  }
}