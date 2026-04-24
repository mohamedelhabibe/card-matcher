/**
 * ProbabilityOverlay — manages the side panel showing real-time probability stats.
 */

export class ProbabilityOverlay {
  constructor(container) {
    this.container = container;
  }

  render(probabilities, flippedCard) {
    if (!flippedCard || probabilities.size === 0) {
      this.container.innerHTML = `<p class="prob-idle">Flip a card to activate<br>Nen probability scan...</p>`;
      return;
    }

    const entries = [...probabilities.entries()].sort((a, b) => b[1] - a[1]);
    const top5 = entries.slice(0, 5);

    const rows = top5.map(([id, prob]) => `
      <div class="prob-row">
        <span class="prob-label">Card #${id}</span>
        <div class="prob-bar-wrap">
          <div class="prob-bar" style="width:${prob}%; background:${this._color(prob)}"></div>
        </div>
        <span class="prob-val" style="color:${this._color(prob)}">${prob}%</span>
      </div>
    `).join("");

    this.container.innerHTML = `
      <h3 class="prob-title">⚡ Nen Scan</h3>
      <p class="prob-subtitle">Scanning for: <span>${flippedCard.symbol}</span></p>
      ${rows}
    `;
  }

  _color(prob) {
    if (prob >= 70) return "#00ff88";
    if (prob >= 40) return "#ffd700";
    return "#ff4466";
  }
}