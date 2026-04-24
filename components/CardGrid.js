/**
 * CardGrid — renders the 8×5 grid of cards.
 * Handles flip animations, probability overlays, and state classes.
 * Vanilla JS module — no framework required.
 */

export class CardGrid {
  constructor(container, onCardClick) {
    this.container = container;
    this.onCardClick = onCardClick;
    this.cards = [];
    this.probabilities = new Map();
    this.selectedCardId = null;
    this.hintCardId = null;
    this.locked = false;
  }

  /**
   * Full render — call once on init.
   */
  render(cards) {
    this.cards = cards;
    this.container.innerHTML = "";
    this.container.className = "card-grid";

    cards.forEach((card) => {
      const el = this._createCardElement(card);
      this.container.appendChild(el);
    });
  }

  /**
   * Partial update — only re-renders changed cards.
   */
  update(cards, probabilities, selectedCardId, hintCardId) {
    this.cards = cards;
    this.probabilities = probabilities || new Map();
    this.selectedCardId = selectedCardId;
    this.hintCardId = hintCardId;

    cards.forEach((card) => {
      const el = this.container.querySelector(`[data-id="${card.id}"]`);
      if (!el) return;
      this._updateCardElement(el, card);
    });
  }

  setLocked(locked) {
    this.locked = locked;
  }

  // ── private ────────────────────────────────────────────────────────────────

  _createCardElement(card) {
    const el = document.createElement("div");
    el.className = "card";
    el.dataset.id = card.id;
    el.innerHTML = `
      <div class="card-inner">
        <div class="card-back">
          <span class="card-prob"></span>
          <div class="card-back-pattern"></div>
        </div>
        <div class="card-front">
          <span class="card-symbol">${card.symbol}</span>
        </div>
      </div>
    `;
    el.addEventListener("click", () => {
      if (!this.locked) this.onCardClick(card.id);
    });
    this._updateCardElement(el, card);
    return el;
  }

  _updateCardElement(el, card) {
    // State classes
    el.className = "card";
    if (card.state === "revealed" || card.state === "matched") el.classList.add("flipped");
    if (card.state === "matched") el.classList.add("matched");
    if (card.id === this.selectedCardId) el.classList.add("selected");
    if (card.id === this.hintCardId) el.classList.add("hint-glow");

    // Nen interference animation
    if (card.nenFlipped) {
      el.classList.add("nen-flip");
      setTimeout(() => el.classList.remove("nen-flip"), 800);
      card.nenFlipped = false;
    }

    // Probability overlay
    const probEl = el.querySelector(".card-prob");
    if (probEl) {
      const prob = this.probabilities.get(card.id);
      if (prob !== undefined && card.state === "hidden") {
        probEl.textContent = `${prob}%`;
        probEl.style.color = this._probColor(prob);
      } else {
        probEl.textContent = "";
      }
    }

    // Update symbol
    const symEl = el.querySelector(".card-symbol");
    if (symEl) symEl.textContent = card.symbol;
  }

  _probColor(prob) {
    if (prob >= 70) return "#00ff88";
    if (prob >= 40) return "#ffd700";
    return "#ff4466";
  }
}