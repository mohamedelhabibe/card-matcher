/**
 * InterferenceManager — Hisoka's Bungee Gum Nen mechanic.
 * Tracks consecutive mismatches and triggers memory interference.
 */

export class InterferenceManager {
  constructor(triggerAfter = 3) {
    this.triggerAfter = triggerAfter;
    this.consecutiveMismatches = 0;
    this.interferenceCount = 0;
    this.onInterference = null; // callback: (flippedBackCard) => void
  }

  /**
   * Call after each flip result.
   * @param {boolean} wasMatch — true if the last flip pair matched
   * @param {Array} matchedCards — array of currently face-up matched cards
   * @returns {Object|null} — the card flipped back, or null
   */
  register(wasMatch, matchedCards) {
    if (wasMatch) {
      this.consecutiveMismatches = 0;
      return null;
    }

    this.consecutiveMismatches++;

    if (this.consecutiveMismatches >= this.triggerAfter) {
      this.consecutiveMismatches = 0;
      this.interferenceCount++;
      const victim = this._pickVictim(matchedCards);
      if (victim && this.onInterference) {
        this.onInterference(victim);
      }
      return victim;
    }

    return null;
  }

  /**
   * Reset consecutive counter (e.g. on successful match).
   */
  reset() {
    this.consecutiveMismatches = 0;
  }

  getConsecutiveMismatches() {
    return this.consecutiveMismatches;
  }

  getTotalInterferences() {
    return this.interferenceCount;
  }

  // ── private ────────────────────────────────────────────────────────────────

  _pickVictim(matchedCards) {
    if (!matchedCards || matchedCards.length === 0) return null;
    // Pick a random already-matched card and flip it back
    const idx = Math.floor(Math.random() * matchedCards.length);
    return matchedCards[idx];
  }
}