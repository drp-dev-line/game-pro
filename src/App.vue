<template>
  <div class="game" :class="{ 'story-active': screen === 'story', 'menu-active': screen === 'menu' }">

    <!-- STARS BACKGROUND -->
    <div class="stars"></div>

    <!-- ========== STORY ========== -->
    <div v-if="screen === 'story'" class="screen story-screen">
      <div class="story-content" :key="storyChapter">
        <transition name="fade" mode="out-in">
          <div v-if="storyChapter === 0" class="story-slide">
            <div class="story-icon">🏯</div>
            <h1 class="title">KINGDOM DAME</h1>
            <p class="subtitle">A Tale of Light and Shadow</p>
            <div class="story-text">
              In the ancient realm of Dame, a sacred Crystal of Power kept the balance between light and darkness. For centuries, the kingdom flourished under its radiant glow.
            </div>
            <button class="btn-glow" @click="sndClick(); storyChapter = 1">Continue</button>
          </div>

          <div v-else-if="storyChapter === 1" class="story-slide">
            <div class="story-icon">⚫</div>
            <h2 class="title small">The Black Empire Strikes</h2>
            <div class="story-text">
              But the Black Empire, led by the ruthless Emperor Noctis, coveted the Crystal's power. Under the cover of a blood moon, they raided the Crystal Chamber and shattered the sacred stone.
            </div>
            <p class="story-dialogue">"The kingdom falls... but the war has just begun."</p>
            <button class="btn-glow" @click="sndClick(); storyChapter = 2">Continue</button>
          </div>

          <div v-else-if="storyChapter === 2" class="story-slide">
            <div class="story-icon">⚔️</div>
            <h2 class="title small">The Last Stand</h2>
            <div class="story-text">
              With the Crystal shattered, dark creatures poured from the shadows. The Royal Army fought bravely but was outnumbered. Hope was fading...
            </div>
            <p class="story-dialogue">"Take the last shard of light. Fight through the darkness. Restore the Crystal."</p>
            <div class="story-text">— The Dying King's final command</div>
            <button class="btn-glow" @click="sndClick(); storyChapter = 3">Continue</button>
          </div>

          <div v-else-if="storyChapter === 3" class="story-slide">
            <div class="story-icon">⭐</div>
            <h2 class="title small">Your Quest</h2>
            <div class="story-text">
              You are the last Knight of the Crystal. Armed with a shard of pure light, you must battle across the Shadowlands, defeat the Black Empire's generals, and reclaim the Crystal fragments.
            </div>
            <p class="story-dialogue">"The board is set. The pieces move. Let fate decide."</p>
            <button class="btn-glow" @click="sndClick(); screen='menu'">Enter the Battle</button>
          </div>
        </transition>
      </div>
      <div class="story-progress">
        <span v-for="i in 4" :key="i" class="dot" :class="{ active: storyChapter === i - 1 }"></span>
      </div>
    </div>

    <!-- ========== MENU ========== -->
    <div v-if="screen === 'menu'" class="screen menu-screen">
      <div class="menu-content">
        <h1 class="title glow">KINGDOM DAME</h1>
        <p class="subtitle">Choose your battle</p>

        <div class="menu-cards">
          <div class="menu-card" @click="sndClick(); startGame('player')">
            <div class="card-icon">👥</div>
            <h3>Player vs Player</h3>
            <p>Challenge a friend</p>
          </div>
          <div class="menu-card" @click="sndClick(); startGame('computer')">
            <div class="card-icon">🤖</div>
            <h3>Player vs AI</h3>
            <p>Face the Empire</p>
          </div>
        </div>

        <div class="level-select">
          <h3>Difficulty Level</h3>
          <div class="level-buttons">
            <button
              class="btn-level"
              :class="{ active: level === 1 }"
              @click="sndClick(); level = 1"
            >
              <span class="level-stars">⭐</span>
              Easy
            </button>
            <button
              class="btn-level"
              :class="{ active: level === 2 }"
              @click="sndClick(); level = 2"
            >
              <span class="level-stars">⭐⭐</span>
              Medium
            </button>
            <button
              class="btn-level"
              :class="{ active: level === 3 }"
              @click="sndClick(); level = 3"
            >
              <span class="level-stars">⭐⭐⭐</span>
              Hard
            </button>
          </div>
        </div>

        <div class="menu-stats" v-if="totalGames > 0">
          <p>⚔️ {{ totalGames }} battles fought | {{ redWins }} victories | {{ blackWins }} defeats</p>
        </div>
      </div>
    </div>

    <!-- ========== GAME ========== -->
    <div v-if="screen === 'game'" class="screen game-screen">
      <div class="game-header">
        <div class="player-info red-info" :class="{ active: currentPlayer === 'red' }">
          <span class="player-dot red-dot"></span>
          <span class="player-label">Red</span>
          <span class="player-count">{{ redPieces }}</span>
        </div>

        <div class="game-center">
          <h2 class="level-display">Level {{ level }}</h2>
          <div class="turn-banner" :class="currentPlayer">
            <span class="turn-icon">{{ currentPlayer === 'red' ? '🔴' : '⚫' }}</span>
            <span>{{ currentPlayer === 'red' ? 'Red' : 'Black' }}'s Turn</span>
          </div>
        </div>

        <div class="player-info black-info" :class="{ active: currentPlayer === 'black' }">
          <span class="player-count">{{ blackPieces }}</span>
          <span class="player-label">Black</span>
          <span class="player-dot black-dot"></span>
        </div>
      </div>

      <transition name="bounce">
        <div v-if="message" class="message-banner" :class="msgType">
          {{ message }}
        </div>
      </transition>

      <div class="board-wrapper">
        <div class="board">
          <div
            v-for="(cell, index) in board"
            :key="index"
            class="cell"
            :class="{
              dark: isDark(index),
              selected: selected === index,
              'valid-move': validMoves.includes(index),
              'last-move': lastMoveFrom === index || lastMoveTo === index,
              'can-eat': canEatPositions.includes(index)
            }"
            @click="handleClick(index)"
          >
            <div
              v-if="cell"
              class="piece"
              :class="[
                cell.player,
                { king: cell.king, 'piece-moving': movingPiece === index }
              ]"
            >
              <div class="piece-inner">
                <span v-if="cell.king" class="crown">👑</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="game-footer">
        <button class="btn-secondary" @click="sndClick(); screen='menu'">
          ⬅ Menu
        </button>
        <button class="btn-secondary" @click="sndClick(); resetGame">
          🔄 Restart
        </button>
      </div>
    </div>

    <!-- WINNER OVERLAY -->
    <transition name="overlay">
      <div v-if="winner" class="overlay" @click="winner = null">
        <div class="overlay-content">
          <div class="trophy">🏆</div>
          <h2 class="winner-title">{{ winner === 'red' ? '🔴 Red' : '⚫ Black' }} Wins!</h2>
          <p class="winner-desc">{{ winnerMessage }}</p>
          <div class="winner-stars">
            <span v-for="i in (level + 1)" :key="i">⭐</span>
          </div>
          <div class="overlay-buttons">
            <button class="btn-glow" @click="sndClick(); resetGame(); winner = null">Play Again</button>
            <button class="btn-secondary" @click="sndClick(); screen='menu'; winner = null">Menu</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useSound } from "./composables/useSound.js";

const { select: sndSelect, move: sndMove, capture: sndCapture, king: sndKing, invalid: sndInvalid, win: sndWin, chain: sndChain, click: sndClick, turn: sndTurn } = useSound();

const screen = ref("story");
const storyChapter = ref(0);
const mode = ref("player");
const level = ref(1);
const currentPlayer = ref("red");
const selected = ref(null);
const message = ref("");
const msgType = ref("info");
const board = ref([]);
const winner = ref(null);
const winnerMessage = ref("");
const lastMoveFrom = ref(null);
const lastMoveTo = ref(null);
const movingPiece = ref(null);
const redWins = ref(0);
const blackWins = ref(0);
const totalGames = ref(0);
const canEatPositions = ref([]);

const validMoves = ref([]);
const mustEat = ref(false);

const enemy = computed(() => currentPlayer.value === "red" ? "black" : "red");

const redPieces = computed(() =>
  board.value.filter(p => p && p.player === "red").length
);

const blackPieces = computed(() =>
  board.value.filter(p => p && p.player === "black").length
);

function createPiece(player) {
  return { player, king: false };
}

function createBoard() {
  return [
    createPiece("red"),null,createPiece("red"),null,createPiece("red"),null,createPiece("red"),null,
    null,createPiece("red"),null,createPiece("red"),null,createPiece("red"),null,createPiece("red"),
    createPiece("red"),null,createPiece("red"),null,createPiece("red"),null,createPiece("red"),null,
    null,null,null,null,null,null,null,null,
    null,null,null,null,null,null,null,null,
    null,createPiece("black"),null,createPiece("black"),null,createPiece("black"),null,createPiece("black"),
    createPiece("black"),null,createPiece("black"),null,createPiece("black"),null,createPiece("black"),null,
    null,createPiece("black"),null,createPiece("black"),null,createPiece("black"),null,createPiece("black")
  ];
}

board.value = createBoard();

function startGame(type) {
  sndClick();
  mode.value = type;
  screen.value = "game";
  resetGame();
}

function resetGame() {
  board.value = createBoard();
  currentPlayer.value = "red";
  selected.value = null;
  validMoves.value = [];
  message.value = "";
  msgType.value = "info";
  lastMoveFrom.value = null;
  lastMoveTo.value = null;
  movingPiece.value = null;
  winner.value = null;
  mustEat.value = false;
  canEatPositions.value = [];
}

function isDark(index) {
  const row = Math.floor(index / 8);
  const col = index % 8;
  return (row + col) % 2 === 1;
}

function getValidMoves(index) {
  const piece = board.value[index];
  if (!piece) return [];
  const moves = [];
  const row = Math.floor(index / 8);
  const col = index % 8;
  const dir = piece.player === "red" ? 1 : -1;
  const dirs = piece.king ? [1, -1] : [dir];

  for (let rd of dirs) {
    for (let cd of [-1, 1]) {
      const nr = row + rd;
      const nc = col + cd;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const ni = nr * 8 + nc;
        if (!board.value[ni]) {
          moves.push(ni);
        }
      }
      // Capture
      const er = row + rd * 2;
      const ec = col + cd * 2;
      if (er >= 0 && er < 8 && ec >= 0 && ec < 8) {
        const mi = (row + rd) * 8 + (col + cd);
        const ei = er * 8 + ec;
        if (board.value[mi] && board.value[mi].player === enemy.value && !board.value[ei]) {
          moves.push(ei);
        }
      }
    }
  }
  return moves;
}

function updateValidMoves(index) {
  const piece = board.value[index];
  if (!piece || piece.player !== currentPlayer.value) {
    validMoves.value = [];
    return;
  }
  const all = getValidMoves(index);
  const captures = all.filter(m => Math.abs(Math.floor(m / 8) - Math.floor(index / 8)) === 2);

  if (mustEat.value) {
    validMoves.value = captures;
  } else if (captures.length > 0 && hasCapture(currentPlayer.value)) {
    validMoves.value = captures;
  } else {
    validMoves.value = all;
  }
}

function handleClick(index) {
  if (winner.value) return;

  const piece = board.value[index];

  // If clicking own piece, select it
  if (piece && piece.player === currentPlayer.value) {
    if (selected.value !== index) sndSelect();
    selected.value = index;
    updateValidMoves(index);
    return;
  }

  // If a piece is selected and clicking a valid move
  if (selected.value !== null && validMoves.value.includes(index)) {
    movePiece(selected.value, index);
    return;
  }

  // Deselect / invalid
  if (selected.value !== null) {
    sndInvalid();
    selected.value = null;
    validMoves.value = [];
    message.value = "";
  }
}

function movePiece(from, to) {
  const piece = board.value[from];
  const fromRow = Math.floor(from / 8);
  const toRow = Math.floor(to / 8);
  const rowDiff = toRow - fromRow;
  const colDiff = to % 8 - from % 8;
  const isCapture = Math.abs(rowDiff) === 2;

  // Animate
  movingPiece.value = from;

  // Normal move
  if (!isCapture) {
    board.value[to] = piece;
    board.value[from] = null;
    makeKing(to);
    lastMoveFrom.value = from;
    lastMoveTo.value = to;
    movingPiece.value = null;
    mustEat.value = false;
    canEatPositions.value = [];
    message.value = "";
    selected.value = null;
    validMoves.value = [];
    sndMove();
    nextTurn();
    return;
  }

  // Capture
  const middleRow = (fromRow + toRow) / 2;
  const middleCol = ((from % 8) + (to % 8)) / 2;
  const middleIndex = middleRow * 8 + middleCol;

  if (board.value[middleIndex] && board.value[middleIndex].player === enemy.value) {
    board.value[to] = piece;
    board.value[from] = null;
    board.value[middleIndex] = null;
    makeKing(to);
    lastMoveFrom.value = from;
    lastMoveTo.value = to;
    movingPiece.value = null;
    sndCapture();

    // Check multi-capture
    if (canEatAgain(to)) {
      selected.value = to;
      updateValidMoves(to);
      mustEat.value = true;
      message.value = "🔥 Chain capture!";
      msgType.value = "eat";
      sndChain();
      return;
    }

    mustEat.value = false;
    canEatPositions.value = [];
    message.value = "";
    selected.value = null;
    validMoves.value = [];
    nextTurn();
  }
}

function canEatAgain(index) {
  const piece = board.value[index];
  if (!piece) return false;
  const row = Math.floor(index / 8);
  const col = index % 8;
  const dirs = piece.king ? [[-2,-2],[-2,2],[2,-2],[2,2]] : (piece.player === "red" ? [[2,-2],[2,2]] : [[-2,-2],[-2,2]]);

  for (let d of dirs) {
    const r = row + d[0];
    const c = col + d[1];
    const mr = row + d[0] / 2;
    const mc = col + d[1] / 2;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const target = r * 8 + c;
      const middle = mr * 8 + mc;
      if (!board.value[target] && board.value[middle] && board.value[middle].player === enemy.value) {
        return true;
      }
    }
  }
  return false;
}

function hasCapture(player) {
  const opp = player === "red" ? "black" : "red";
  for (let i = 0; i < 64; i++) {
    const piece = board.value[i];
    if (piece && piece.player === player) {
      const row = Math.floor(i / 8);
      const col = i % 8;
      const dirs = piece.king ? [[-2,-2],[-2,2],[2,-2],[2,2]] : (player === "red" ? [[2,-2],[2,2]] : [[-2,-2],[-2,2]]);
      for (let d of dirs) {
        const r = row + d[0];
        const c = col + d[1];
        const mr = row + d[0] / 2;
        const mc = col + d[1] / 2;
        if (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const target = r * 8 + c;
          const middle = mr * 8 + mc;
          if (!board.value[target] && board.value[middle] && board.value[middle].player === opp) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

function makeKing(index) {
  const row = Math.floor(index / 8);
  const piece = board.value[index];
  if (piece && !piece.king) {
    if ((piece.player === "red" && row === 7) || (piece.player === "black" && row === 0)) {
      piece.king = true;
      message.value = "👑 King crowned!";
      msgType.value = "king";
      sndKing();
    }
  }
}

function nextTurn() {
  selected.value = null;
  validMoves.value = [];
  mustEat.value = false;
  canEatPositions.value = [];

  currentPlayer.value = currentPlayer.value === "red" ? "black" : "red";
  sndTurn();

  if (checkWinner()) return;

  // Auto-highlight pieces that can eat
  if (hasCapture(currentPlayer.value)) {
    const positions = [];
    for (let i = 0; i < 64; i++) {
      const p = board.value[i];
      if (p && p.player === currentPlayer.value && canEatAgain(i)) {
        positions.push(i);
      }
    }
    canEatPositions.value = positions;
    message.value = "⚡ Must capture!";
    msgType.value = "warning";
  }

  if (mode.value === "computer" && currentPlayer.value === "black") {
    setTimeout(computerMove, 600);
  }
}

function computerMove() {
  const pieces = [];
  for (let i = 0; i < 64; i++) {
    if (board.value[i] && board.value[i].player === "black") {
      pieces.push(i);
    }
  }

  // Find captures first
  for (let idx of pieces) {
    const moves = getValidMoves(idx);
    const captures = moves.filter(m => Math.abs(Math.floor(m / 8) - Math.floor(idx / 8)) === 2);
    if (captures.length > 0) {
      selected.value = idx;
      updateValidMoves(idx);
      movePiece(idx, captures[0]);
      return;
    }
  }

  // Prefer center positions and forward movement
  let bestMove = null;
  let bestScore = -999;

  for (let idx of pieces) {
    const moves = getValidMoves(idx);
    const normalMoves = moves.filter(m => Math.abs(Math.floor(m / 8) - Math.floor(idx / 8)) === 1);
    for (let m of normalMoves) {
      const toRow = Math.floor(m / 8);
      const toCol = m % 8;
      let score = 0;
      // Prefer moving forward
      score += (7 - toRow) * 2;
      // Prefer center
      score += 4 - Math.abs(toCol - 3.5);
      // Avoid edges
      if (toCol === 0 || toCol === 7) score -= 3;
      // Prefer pieces that can become kings
      if (toRow === 0) score += 10;
      // Avoid moving to dangerous spots
      if (isDangerous(m, "black")) score -= 5;

      if (score > bestScore) {
        bestScore = score;
        bestMove = { from: idx, to: m };
      }
    }
  }

  if (bestMove) {
    selected.value = bestMove.from;
    updateValidMoves(bestMove.from);
    movePiece(bestMove.from, bestMove.to);
  }
}

function isDangerous(index, player) {
  const opp = player === "red" ? "black" : "red";
  const row = Math.floor(index / 8);
  const col = index % 8;
  // Check if enemy can capture this position
  for (let i = 0; i < 64; i++) {
    const p = board.value[i];
    if (p && p.player === opp) {
      const pr = Math.floor(i / 8);
      const pc = i % 8;
      if (Math.abs(pr - row) === 2 && Math.abs(pc - col) === 2 && canEatAgain(i)) {
        return true;
      }
    }
  }
  return false;
}

function checkWinner() {
  const red = board.value.filter(p => p && p.player === "red").length;
  const black = board.value.filter(p => p && p.player === "black").length;

  if (red === 0) {
    winner.value = "black";
    winnerMessage.value = "The Black Empire triumphs! Darkness consumes the land...";
    blackWins.value++;
    totalGames.value++;
    sndWin();
    return true;
  }
  if (black === 0) {
    winner.value = "red";
    winnerMessage.value = "The Crystal shard prevails! Light restores the kingdom!";
    redWins.value++;
    totalGames.value++;
    sndWin();
    return true;
  }

  // Check if current player has no moves
  let hasMove = false;
  for (let i = 0; i < 64; i++) {
    if (board.value[i] && board.value[i].player === currentPlayer.value) {
      if (getValidMoves(i).length > 0) {
        hasMove = true;
        break;
      }
    }
  }
  if (!hasMove) {
    const win = currentPlayer.value === "red" ? "black" : "red";
    winner.value = win;
    if (win === "red") {
      winnerMessage.value = "The Crystal shard prevails! Light restores the kingdom!";
      redWins.value++;
    } else {
      winnerMessage.value = "The Black Empire triumphs! Darkness consumes the land...";
      blackWins.value++;
    }
    totalGames.value++;
    sndWin();
    return true;
  }

  return false;
}
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=MedievalSharp&family=Cinzel:wght@400;700;900&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background: #0a0a12;
  overflow: hidden;
  min-height: 100vh;
}

.game {
  font-family: 'Cinzel', serif;
  color: #e8dcc8;
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

/* === STARS === */
.stars {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(1px 1px at 10% 20%, #fff3, transparent),
    radial-gradient(1px 1px at 30% 60%, #fff3, transparent),
    radial-gradient(1.5px 1.5px at 50% 10%, #fff5, transparent),
    radial-gradient(1px 1px at 70% 40%, #fff3, transparent),
    radial-gradient(1px 1px at 90% 80%, #fff3, transparent),
    radial-gradient(1.5px 1.5px at 20% 90%, #fff5, transparent),
    radial-gradient(1px 1px at 60% 30%, #fff3, transparent),
    radial-gradient(1px 1px at 80% 70%, #fff3, transparent),
    radial-gradient(1.5px 1.5px at 40% 50%, #fff5, transparent),
    radial-gradient(1px 1px at 15% 75%, #fff4, transparent);
  background-size: 200px 200px;
  background-repeat: repeat;
  animation: twinkle 4s ease-in-out infinite alternate;
  pointer-events: none;
  z-index: 0;
}

@keyframes twinkle {
  0% { opacity: 0.5; }
  100% { opacity: 1; }
}

/* === SCREENS === */
.screen {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* === STORY SCREEN === */
.story-screen {
  background: radial-gradient(ellipse at center, #1a1a2e 0%, #0a0a12 70%);
}

.story-content {
  max-width: 700px;
  width: 100%;
}

.story-slide {
  text-align: center;
  padding: 40px 30px;
}

.story-icon {
  font-size: 72px;
  margin-bottom: 20px;
  filter: drop-shadow(0 0 30px rgba(255,215,0,0.3));
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.title {
  font-family: 'Cinzel', serif;
  font-weight: 900;
  font-size: 3.5em;
  background: linear-gradient(135deg, #f6d365, #fda085, #f6d365);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 3s ease-in-out infinite;
  letter-spacing: 4px;
  text-shadow: none;
  margin-bottom: 10px;
}

@keyframes shimmer {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.title.small {
  font-size: 2em;
  letter-spacing: 2px;
}

.subtitle {
  font-size: 1.2em;
  color: #a89070;
  margin-bottom: 30px;
  letter-spacing: 3px;
  text-transform: uppercase;
}

.story-text {
  font-family: 'MedievalSharp', cursive;
  font-size: 1.3em;
  line-height: 1.8;
  color: #d4c5a9;
  margin: 20px 0;
  padding: 0 20px;
}

.story-dialogue {
  font-family: 'Cinzel', serif;
  font-style: italic;
  font-size: 1em;
  color: #f6d365;
  margin: 25px 0;
  padding: 15px 30px;
  border-left: 3px solid #f6d365;
  border-right: 3px solid #f6d365;
  background: rgba(246, 211, 101, 0.05);
}

.story-progress {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  transition: all 0.3s;
}

.dot.active {
  background: #f6d365;
  box-shadow: 0 0 10px rgba(246, 211, 101, 0.5);
}

/* === MENU SCREEN === */
.menu-screen {
  background: radial-gradient(ellipse at center, #1a1a2e 0%, #0a0a12 70%);
}

.menu-content {
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.title.glow {
  animation: glow 2s ease-in-out infinite alternate;
}

@keyframes glow {
  from { filter: drop-shadow(0 0 10px rgba(246, 211, 101, 0.2)); }
  to { filter: drop-shadow(0 0 30px rgba(246, 211, 101, 0.5)); }
}

.menu-cards {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin: 30px 0;
  flex-wrap: wrap;
}

.menu-card {
  background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02));
  border: 1px solid rgba(255,215,0,0.2);
  border-radius: 16px;
  padding: 30px 40px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 200px;
  backdrop-filter: blur(10px);
}

.menu-card:hover {
  border-color: rgba(255,215,0,0.6);
  transform: translateY(-5px);
  box-shadow: 0 10px 40px rgba(255,215,0,0.15);
  background: linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03));
}

.card-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.menu-card h3 {
  color: #f6d365;
  font-size: 1.2em;
  margin-bottom: 8px;
}

.menu-card p {
  color: #888;
  font-size: 0.85em;
  font-family: 'MedievalSharp', cursive;
}

.level-select {
  margin: 20px 0;
}

.level-select h3 {
  color: #a89070;
  font-size: 1em;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.level-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-level {
  padding: 12px 24px;
  border: 1px solid rgba(255,215,0,0.2);
  border-radius: 10px;
  background: rgba(255,255,255,0.03);
  color: #a89070;
  cursor: pointer;
  font-family: 'Cinzel', serif;
  font-size: 0.9em;
  transition: all 0.3s;
}

.btn-level:hover {
  border-color: rgba(255,215,0,0.4);
  color: #e8dcc8;
}

.btn-level.active {
  border-color: #f6d365;
  color: #f6d365;
  background: rgba(246, 211, 101, 0.1);
  box-shadow: 0 0 20px rgba(246, 211, 101, 0.15);
}

.level-stars {
  display: block;
  font-size: 0.8em;
  margin-bottom: 4px;
}

.menu-stats {
  margin-top: 30px;
  color: #666;
  font-size: 0.8em;
  font-family: 'MedievalSharp', cursive;
}

/* === BUTTONS === */
.btn-glow {
  padding: 14px 40px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #f6d365, #fda085);
  color: #1a1a2e;
  font-family: 'Cinzel', serif;
  font-weight: 700;
  font-size: 1.1em;
  cursor: pointer;
  transition: all 0.3s;
  letter-spacing: 2px;
  text-transform: uppercase;
  box-shadow: 0 4px 20px rgba(246, 211, 101, 0.3);
}

.btn-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(246, 211, 101, 0.5);
}

.btn-secondary {
  padding: 10px 24px;
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 10px;
  background: rgba(255,255,255,0.03);
  color: #a89070;
  font-family: 'Cinzel', serif;
  font-size: 0.9em;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-secondary:hover {
  border-color: rgba(255,255,255,0.3);
  color: #e8dcc8;
  background: rgba(255,255,255,0.06);
}

/* === GAME SCREEN === */
.game-screen {
  background: radial-gradient(ellipse at center, #151528 0%, #0a0a12 70%);
  justify-content: flex-start;
  padding-top: 20px;
}

.game-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 560px;
  margin-bottom: 15px;
  padding: 0 10px;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 10px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
  transition: all 0.3s;
}

.player-info.active {
  border-color: rgba(255,215,0,0.4);
  background: rgba(255,215,0,0.05);
  box-shadow: 0 0 20px rgba(255,215,0,0.08);
}

.player-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.red-dot { background: radial-gradient(circle at 30% 30%, #ff6b6b, #c0392b); }
.black-dot { background: radial-gradient(circle at 30% 30%, #666, #111); }

.player-label {
  font-size: 0.85em;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #a89070;
}

.player-count {
  font-size: 1.2em;
  font-weight: 700;
  color: #e8dcc8;
}

.game-center {
  text-align: center;
}

.level-display {
  font-size: 0.8em;
  color: #666;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.turn-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 1em;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  transition: all 0.3s;
}

.turn-banner.red {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.1);
}

.turn-banner.black {
  color: #aaa;
  background: rgba(255, 255, 255, 0.05);
}

.turn-icon {
  font-size: 1.2em;
}

/* === MESSAGE BANNER === */
.message-banner {
  padding: 8px 24px;
  border-radius: 8px;
  font-size: 0.9em;
  margin-bottom: 10px;
  font-family: 'MedievalSharp', cursive;
  animation: msgIn 0.3s ease-out;
}

.message-banner.info {
  background: rgba(255, 255, 255, 0.05);
  color: #888;
}

.message-banner.eat {
  background: rgba(255, 107, 107, 0.15);
  color: #ff6b6b;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.message-banner.warning {
  background: rgba(246, 211, 101, 0.1);
  color: #f6d365;
  border: 1px solid rgba(246, 211, 101, 0.3);
}

.message-banner.king {
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  border: 1px solid rgba(255, 215, 0, 0.3);
}

@keyframes msgIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* === BOARD === */
.board-wrapper {
  position: relative;
  padding: 12px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,215,0,0.05));
  box-shadow:
    0 0 60px rgba(255,215,0,0.05),
    inset 0 0 60px rgba(255,215,0,0.02);
}

.board {
  width: 480px;
  height: 480px;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(8, 1fr);
  border-radius: 8px;
  overflow: hidden;
}

.cell {
  width: 60px;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
}

.cell.dark {
  background: #3d2b1f;
}

.cell:not(.dark) {
  background: #e8dcc8;
}

.cell.selected {
  background: #4a7c4f !important;
  box-shadow: inset 0 0 20px rgba(74, 124, 79, 0.5);
}

.cell.valid-move::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(74, 124, 79, 0.5);
  animation: pulse 1s ease-in-out infinite;
}

.cell.valid-move.dark::after {
  background: rgba(144, 238, 144, 0.4);
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.7; }
  50% { transform: scale(1.2); opacity: 1; }
}

.cell.last-move {
  box-shadow: inset 0 0 0 3px rgba(255, 215, 0, 0.4);
}

.cell.can-eat {
  animation: eatPulse 1s ease-in-out infinite;
}

@keyframes eatPulse {
  0%, 100% { box-shadow: inset 0 0 0 0 rgba(255, 107, 107, 0); }
  50% { box-shadow: inset 0 0 0 4px rgba(255, 107, 107, 0.6); }
}

/* === PIECES === */
.piece {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 2;
  position: relative;
}

.piece-inner {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.crown {
  font-size: 22px;
  filter: drop-shadow(0 0 8px rgba(255, 215, 0, 0.8));
  animation: crownGlow 2s ease-in-out infinite alternate;
}

@keyframes crownGlow {
  from { filter: drop-shadow(0 0 4px rgba(255, 215, 0, 0.4)); }
  to { filter: drop-shadow(0 0 12px rgba(255, 215, 0, 1)); }
}

.piece.red {
  background: radial-gradient(circle at 35% 35%, #ff6b6b, #c0392b);
  box-shadow:
    0 2px 10px rgba(192, 57, 43, 0.4),
    inset 0 -3px 6px rgba(0,0,0,0.3),
    inset 0 3px 6px rgba(255,255,255,0.2);
}

.piece.black {
  background: radial-gradient(circle at 35% 35%, #555, #111);
  box-shadow:
    0 2px 10px rgba(0,0,0,0.6),
    inset 0 -3px 6px rgba(0,0,0,0.5),
    inset 0 3px 6px rgba(255,255,255,0.1);
  border: 2px solid #333;
}

.piece.king.red {
  box-shadow:
    0 0 20px rgba(255, 215, 0, 0.4),
    0 2px 10px rgba(192, 57, 43, 0.4),
    inset 0 -3px 6px rgba(0,0,0,0.3),
    inset 0 3px 6px rgba(255,255,255,0.2);
}

.piece.king.black {
  box-shadow:
    0 0 20px rgba(255, 215, 0, 0.4),
    0 2px 10px rgba(0,0,0,0.6),
    inset 0 -3px 6px rgba(0,0,0,0.5),
    inset 0 3px 6px rgba(255,255,255,0.1);
}

.piece:hover {
  transform: scale(1.08);
}

.piece.piece-moving {
  animation: pieceJump 0.3s ease-in-out;
}

@keyframes pieceJump {
  0% { transform: translateY(0); }
  30% { transform: translateY(-15px) scale(1.1); }
  60% { transform: translateY(-8px); }
  100% { transform: translateY(0); }
}

/* === GAME FOOTER === */
.game-footer {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

/* === OVERLAY === */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(8px);
}

.overlay-content {
  text-align: center;
  padding: 50px;
  background: linear-gradient(135deg, rgba(26,26,46,0.95), rgba(10,10,18,0.95));
  border: 1px solid rgba(255,215,0,0.3);
  border-radius: 20px;
  max-width: 450px;
  width: 90%;
}

.trophy {
  font-size: 80px;
  margin-bottom: 20px;
  animation: trophySpin 1s ease-out;
}

@keyframes trophySpin {
  0% { transform: scale(0) rotate(-180deg); opacity: 0; }
  60% { transform: scale(1.2) rotate(10deg); }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}

.winner-title {
  font-size: 2em;
  color: #f6d365;
  margin-bottom: 15px;
  letter-spacing: 2px;
}

.winner-desc {
  font-family: 'MedievalSharp', cursive;
  color: #a89070;
  margin-bottom: 20px;
  font-size: 1.1em;
  line-height: 1.5;
}

.winner-stars {
  margin-bottom: 25px;
  font-size: 1.5em;
  letter-spacing: 4px;
}

.overlay-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

/* === TRANSITIONS === */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.4s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.bounce-enter-active {
  animation: msgIn 0.3s ease-out;
}
.bounce-leave-active {
  animation: msgIn 0.3s ease-in reverse;
}

.overlay-enter-active {
  animation: overlayIn 0.3s ease-out;
}
.overlay-leave-active {
  animation: overlayIn 0.3s ease-in reverse;
}

@keyframes overlayIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* === RESPONSIVE === */
@media (max-width: 600px) {
  .board {
    width: 320px;
    height: 320px;
  }
  .cell {
    width: 40px;
    height: 40px;
  }
  .piece {
    width: 32px;
    height: 32px;
  }
  .piece-inner {
    width: 26px;
    height: 26px;
  }
  .crown {
    font-size: 14px;
  }
  .title {
    font-size: 2em;
  }
  .title.small {
    font-size: 1.4em;
  }
  .story-text {
    font-size: 1em;
  }
  .menu-card {
    min-width: 140px;
    padding: 20px 24px;
  }
  .game-header {
    max-width: 320px;
    flex-wrap: wrap;
    gap: 8px;
  }
  .board-wrapper {
    padding: 8px;
  }
  .player-info {
    padding: 4px 10px;
    font-size: 0.8em;
  }
}

@media (max-width: 400px) {
  .board {
    width: 280px;
    height: 280px;
  }
  .cell {
    width: 35px;
    height: 35px;
  }
  .piece {
    width: 28px;
    height: 28px;
  }
  .piece-inner {
    width: 22px;
    height: 22px;
  }
  .crown {
    font-size: 12px;
  }
}
</style>
