# Greed Island: The Cards Matcher 🃏⚡

**Challenge 01 — 67th Floor — Central Tower**

A high-difficulty memory match game built with vanilla JavaScript (ES Modules), featuring a real-time probability engine, Nen interference mechanics, and HxH-themed design.

---

## 📁 Project Structure

```
card-matcher/
├── index.html                  ← Entry point, HTML structure
├── style.css                   ← Full dark HxH-themed CSS
├── app.js                      ← Main game controller (wires all modules)
├── algorithm/
│   ├── probabilityEngine.js    ← Calculates match % for each face-down card
│   ├── patternDetector.js      ← Generates patterned card layout + mirror detection
│   └── interferenceManager.js ← Hisoka's Nen mechanic (3 mismatches = flip back)
├── components/
│   ├── CardGrid.js             ← Renders 8×5 grid, handles animations & states
│   ├── ProbabilityOverlay.js   ← Side panel with real-time probability bars
│   └── ScorePanel.js          ← Timer, score, moves, mismatches display
└── README.md
```

---

## 🧠 How It Works

### Game Flow
1. 40 cards (20 pairs) are arranged in an 8×5 grid using a **mirror pattern** layout.
2. Player flips two cards per turn.
3. **Match** → both cards stay revealed, +10 points.
4. **Mismatch** → cards flip back, mismatch counter increments.
5. **3 consecutive mismatches** → Hisoka's Nen triggers: a random matched card is **flipped back** (−10 pts).
6. Win condition: find all 20 pairs within **60 seconds**.

---

### 🔢 Probability Engine (`algorithm/probabilityEngine.js`)

After every flip, each face-down card shows a **match probability (0–100%)**.

**Formula:**
```
base_prob      = sameSymbolCount / totalFaceDownCards
adjacency_bonus = +20% if card is adjacent (within 1 row/col) to the flipped card
freq_multiplier = 0.7 + 0.3 × (symbolCount / totalCards)

final_prob = (base_prob + adjacency_bonus) × freq_multiplier
           → clamped to [1%, 95%]
```

- If a card IS the matching pair, it's assigned 70–95% probability.
- Probabilities are **not perfectly accurate** by design (Hisoka distorts them).

---

### 🎭 Pattern Detector (`algorithm/patternDetector.js`)

Cards are **not randomly placed**. The layout uses a **mirror pattern**:
- The grid is treated as having a center axis.
- Each pair's second card is placed at position `(total - 1 - primaryPos)`.
- This is the *hidden pattern* referenced in the challenge.
- `getMirrorConfidence(idA, idB)` returns how likely two card positions are mirrors.

---

### 🩸 Interference Manager (`algorithm/interferenceManager.js`)

Tracks consecutive mismatches. On the 3rd mismatch in a row:
- A **random already-matched card** is flipped back to hidden state.
- Score is reduced by 10.
- A red Nen alert banner is shown to the player.
- Counter resets after triggering OR after any successful match.

---

### 🃏 CardGrid Component (`components/CardGrid.js`)

- Renders all 40 cards as CSS 3D flip elements.
- Applies CSS classes per state: `hidden`, `revealed`, `matched`, `selected`, `hint-glow`, `nen-flip`.
- Probability % numbers are overlaid on the back face, color-coded:
  - 🟢 ≥70% → green
  - 🟡 40–69% → yellow
  - 🔴 <40% → red

---

### 📊 ProbabilityOverlay (`components/ProbabilityOverlay.js`)

Side panel that shows the **top 5 highest probability cards** with animated bars when a card is selected.

---

### 🏆 ScorePanel (`components/ScorePanel.js`)

Displays: Timer | Score | Move Count | Pairs Found | Consecutive Mismatches | Nen Interference count.

---

## 🚀 How to Run

Since the project uses **ES Modules (`type="module"`)**, you need a local server:

```bash
# Option 1 — VS Code Live Server (recommended)
# Right-click index.html → Open with Live Server

# Option 2 — Python
python -m http.server 8000
# Open http://localhost:8000

# Option 3 — Node (npx)
npx serve .
```

> ⚠️ Opening `index.html` directly as a file (`file://`) will fail due to ES Module CORS restrictions.

---

## 🎮 Controls

| Button | Action |
|--------|--------|
| ▶ START | Begin a new game |
| 💡 Hint | Toggle best-move highlight (highest % card glows green) |
| ↺ RESTART | Reset and start over |

---

## 💡 Tips from Hunter HQ

- **"Adjacent cards share aura."** — Killua: Neighbors of a flipped card have +20% probability.
- **"Plan in batches of 2."** — Kurapika: 2 correct flips resets the Nen mismatch counter.
- **"The symbols aren't random."** — Anonymous: Pairs are placed in mirror positions across the grid.
- **"A perfect game is 20 moves."** — Biscuit: One flip per pair = 20 flips total minimum.

---

## 🛠 Tech Stack

- **Vanilla JavaScript** (ES Modules, no bundler required)
- **HTML5 + CSS3** (CSS Grid, 3D transforms, CSS variables)
- **Google Fonts**: Cinzel Decorative + Rajdhani

---

*"Probability is not destiny." — Hisoka*