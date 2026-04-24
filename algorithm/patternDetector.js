/**
 * PatternDetector — detects hidden spatial patterns in card arrangement.
 * The symbols are NOT random: pairs are placed in mirrored quadrants.
 * Finding this pattern makes probability near-certain.
 */

export class PatternDetector {
  constructor(cols = 8, rows = 5) {
    this.cols = cols;
    this.rows = rows;
  }

  /**
   * Generates card positions with a hidden mirror pattern:
   * The grid is split into 4 quadrants (2×2).
   * Each symbol's pair is placed symmetrically across the grid center.
   * This is the "hidden pattern" hinted at in the challenge.
   *
   * @param {Array} symbols — array of 20 unique symbol strings
   * @returns {Array} shuffled card array with subtle mirroring
   */
  generatePatternedLayout(symbols) {
    const total = this.cols * this.rows; // 40
    const cards = new Array(total).fill(null);

    // Mirror pattern: for each symbol, place one copy at position P
    // and its pair at the mirror position (cols*rows - 1 - P)
    const positions = Array.from({ length: total }, (_, i) => i);
    const shuffled = this._shuffle([...positions]);

    // Take first 20 positions for "primary" copies
    const primarySlots = shuffled.slice(0, 20);

    symbols.forEach((symbol, idx) => {
      const pos = primarySlots[idx];
      const mirrorPos = total - 1 - pos;

      // Handle collision — if mirror is already taken, find nearest free
      const finalMirror = cards[mirrorPos] === null ? mirrorPos : this._findFreeSlot(cards, pos);

      cards[pos] = { id: pos, symbol, state: "hidden" };
      cards[finalMirror] = { id: finalMirror, symbol, state: "hidden" };
    });

    // Fill any remaining nulls (shouldn't happen with 20 symbols × 2 = 40)
    return cards.filter(Boolean).map((c, i) => ({ ...c, id: i }));
  }

  /**
   * Detects whether two card positions are in mirrored quadrants.
   * Returns confidence score 0–1.
   */
  getMirrorConfidence(idA, idB) {
    const total = this.cols * this.rows;
    const diff = Math.abs(idA + idB - (total - 1));
    // Perfect mirror → diff = 0 → confidence 1.0
    // Far from mirror → lower confidence
    return Math.max(0, 1 - diff / total);
  }

  // ── private ────────────────────────────────────────────────────────────────

  _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  _findFreeSlot(cards, preferredPos) {
    // Search outward from preferredPos for a free slot
    for (let delta = 1; delta < cards.length; delta++) {
      const candidates = [preferredPos + delta, preferredPos - delta];
      for (const pos of candidates) {
        if (pos >= 0 && pos < cards.length && cards[pos] === null) return pos;
      }
    }
    return -1;
  }
}