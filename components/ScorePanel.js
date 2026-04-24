/**
 * ScorePanel — renders timer, score, moves, mismatches, interference counter.
 */

export class ScorePanel {
  constructor(container) {
    this.container = container;
  }

  render({ score, moves, timeLeft, consecutiveMismatches, interferenceCount, pairsFound }) {
    const dangerClass = consecutiveMismatches >= 2 ? "danger" : "";
    const timerClass = timeLeft <= 15 ? "timer-critical" : "";

    this.container.innerHTML = `
      <div class="score-item ${timerClass}">
        <span class="score-label">⏱ TIME</span>
        <span class="score-value">${timeLeft}s</span>
      </div>
      <div class="score-item">
        <span class="score-label">💎 SCORE</span>
        <span class="score-value">${score}</span>
      </div>
      <div class="score-item">
        <span class="score-label">🃏 MOVES</span>
        <span class="score-value">${moves}</span>
      </div>
      <div class="score-item">
        <span class="score-label">✅ PAIRS</span>
        <span class="score-value">${pairsFound}/20</span>
      </div>
      <div class="score-item ${dangerClass}">
        <span class="score-label">⚠ MISSES</span>
        <span class="score-value">${consecutiveMismatches}/3</span>
      </div>
      <div class="score-item">
        <span class="score-label">🩸 NEN</span>
        <span class="score-value">${interferenceCount}x</span>
      </div>
    `;
  }
}