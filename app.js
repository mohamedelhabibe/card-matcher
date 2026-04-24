/**
 * app.js — Main Game Controller
 * Greed Island: The Cards Matcher
 * Wires together all modules and runs the game loop.
 */

import { ProbabilityEngine } from "./algorithm/probabilityEngine.js";
import { PatternDetector } from "./algorithm/patternDetector.js";
import { InterferenceManager } from "./algorithm/interferenceManager.js";
import { CardGrid } from "./components/CardGrid.js";
import { ProbabilityOverlay } from "./components/ProbabilityOverlay.js";
import { ScorePanel } from "./components/ScorePanel.js";

// ── Constants ────────────────────────────────────────────────────────────────

const SYMBOLS = [
  "🐉","⚡","🌙","🔥","💀","🌀","🎴","⚔️",
  "🦊","🎭","💎","🌸","🗡️","🧿","🕷️","🏔️",
  "🌊","🎯","🦅","🃏"
];

const TOTAL_TIME = 60;
const COLS = 8;

// ── State ─────────────────────────────────────────────────────────────────────

let cards = [];
let selectedCard = null;
let matchedCards = [];
let score = 0;
let moves = 0;
let timeLeft = TOTAL_TIME;
let timerInterval = null;
let gameActive = false;
let hintEnabled = false;
let hintCardId = null;
let probabilities = new Map();

// ── Module instances ──────────────────────────────────────────────────────────

const engine = new ProbabilityEngine(40, 20);
const detector = new PatternDetector(COLS, 5);
const interference = new InterferenceManager(3);

let gridComponent, overlayComponent, scoreComponent;

// ── Init ──────────────────────────────────────────────────────────────────────

window.addEventListener("DOMContentLoaded", () => {
  gridComponent = new CardGrid(
    document.getElementById("card-grid"),
    handleCardClick
  );
  overlayComponent = new ProbabilityOverlay(document.getElementById("prob-panel"));
  scoreComponent = new ScorePanel(document.getElementById("score-panel"));

  document.getElementById("btn-start").addEventListener("click", startGame);
  document.getElementById("btn-hint").addEventListener("click", toggleHint);
  document.getElementById("btn-restart").addEventListener("click", startGame);

  interference.onInterference = (victim) => {
    // Re-flip a matched card back to hidden
    const card = cards.find((c) => c.id === victim.id);
    if (card) {
      card.state = "hidden";
      card.nenFlipped = true;
      matchedCards = matchedCards.filter((c) => c.id !== victim.id);
      score = Math.max(0, score - 10);
      showNenAlert();
      refreshUI();
    }
  };

  renderInitialScreen();
});

// ── Game Lifecycle ─────────────────────────────────────────────────────────────

function startGame() {
  clearInterval(timerInterval);
  cards = detector.generatePatternedLayout(SYMBOLS);
  selectedCard = null;
  matchedCards = [];
  score = 0;
  moves = 0;
  timeLeft = TOTAL_TIME;
  gameActive = true;
  hintCardId = null;
  probabilities = new Map();
  interference.reset();

  document.getElementById("overlay").classList.add("hidden");
  document.getElementById("nen-alert").classList.add("hidden");

  gridComponent.setLocked(false);
  gridComponent.render(cards);
  overlayComponent.render(probabilities, null);
  renderScore();

  timerInterval = setInterval(() => {
    timeLeft--;
    renderScore();
    if (timeLeft <= 0) endGame(false);
  }, 1000);
}

function endGame(won) {
  clearInterval(timerInterval);
  gameActive = false;
  gridComponent.setLocked(true);

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMsg = document.getElementById("overlay-msg");

  overlay.classList.remove("hidden");

  if (won) {
    overlayTitle.textContent = "✅ MISSION COMPLETE";
    overlayMsg.innerHTML = `Score: <b>${score}</b> pts &nbsp;|&nbsp; Moves: <b>${moves}</b><br>
      <small>"Impressive... for a Hunter." — Hisoka</small>`;
    overlay.classList.add("win");
    overlay.classList.remove("lose");
  } else {
    overlayTitle.textContent = "💀 TIME'S UP";
    overlayMsg.innerHTML = `Hisoka yawns. You found <b>${matchedCards.length / 2}</b>/20 pairs.<br>
      <small>"Boring." — Hisoka</small>`;
    overlay.classList.add("lose");
    overlay.classList.remove("win");
  }
}

// ── Card Click Logic ──────────────────────────────────────────────────────────

function handleCardClick(cardId) {
  if (!gameActive) return;

  const card = cards.find((c) => c.id === cardId);
  if (!card || card.state !== "hidden") return;

  card.state = "revealed";
  moves++;

  if (!selectedCard) {
    // First flip
    selectedCard = card;
    probabilities = engine.calculate(cards, selectedCard);
    hintCardId = hintEnabled ? engine.getBestMove(probabilities) : null;
    refreshUI();
  } else {
    // Second flip
    gridComponent.setLocked(true);
    probabilities = new Map();
    hintCardId = null;
    refreshUI();

    setTimeout(() => {
      checkMatch(selectedCard, card);
    }, 900);
  }
}

function checkMatch(cardA, cardB) {
  if (cardA.symbol === cardB.symbol) {
    // Match!
    cardA.state = "matched";
    cardB.state = "matched";
    matchedCards.push(cardA, cardB);
    score += 10;
    interference.register(true, matchedCards);
    selectedCard = null;

    if (matchedCards.length === 40) {
      refreshUI();
      setTimeout(() => endGame(true), 400);
      return;
    }
  } else {
    // Mismatch
    cardA.state = "hidden";
    cardB.state = "hidden";
    const victim = interference.register(false, matchedCards);
    if (!victim) { /* handled via callback */ }
  }

  selectedCard = null;
  gridComponent.setLocked(false);
  refreshUI();
}

// ── Hint Toggle ────────────────────────────────────────────────────────────────

function toggleHint() {
  hintEnabled = !hintEnabled;
  document.getElementById("btn-hint").textContent = hintEnabled
    ? "💡 Hint: ON"
    : "💡 Hint: OFF";
  if (!hintEnabled) hintCardId = null;
  refreshUI();
}

// ── UI Refresh ────────────────────────────────────────────────────────────────

function refreshUI() {
  gridComponent.update(cards, probabilities, selectedCard?.id, hintCardId);
  overlayComponent.render(probabilities, selectedCard);
  renderScore();
}

function renderScore() {
  scoreComponent.render({
    score,
    moves,
    timeLeft,
    consecutiveMismatches: interference.getConsecutiveMismatches(),
    interferenceCount: interference.getTotalInterferences(),
    pairsFound: matchedCards.length / 2,
  });
}

function renderInitialScreen() {
  document.getElementById("overlay").classList.remove("hidden");
  document.getElementById("overlay-title").textContent = "GREED ISLAND";
  document.getElementById("overlay-msg").innerHTML =
    `Find all 20 pairs in 60 seconds.<br>Beware Hisoka's Nen interference.<br><small>"Nothing is simple here." — Hisoka</small>`;
  document.getElementById("overlay").classList.remove("win", "lose");
  scoreComponent.render({ score: 0, moves: 0, timeLeft: 60, consecutiveMismatches: 0, interferenceCount: 0, pairsFound: 0 });
  overlayComponent.render(new Map(), null);
}

function showNenAlert() {
  const el = document.getElementById("nen-alert");
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 2500);
}