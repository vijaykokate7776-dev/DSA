// WORMSURVE - Queue (FIFO) based survival game

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const COLS = 20;
const ROWS = 13;
const CELL = canvas.width / COLS;
const TICK_MS = 145;

const ui = {
  timer: document.getElementById("timer"),
  balls: document.getElementById("balls"),
  length: document.getElementById("length"),
  walls: document.getElementById("walls"),
  queueTrack: document.getElementById("queueTrack"),
  overlay: document.getElementById("overlay"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayMessage: document.getElementById("overlayMessage"),
  startBtn: document.getElementById("startBtn"),
  pauseBtn: document.getElementById("pauseBtn")
};

// A simple FIFO Queue. The first item is the oldest worm segment.
class Queue {
  constructor() {
    this.items = [];
  }
  enqueue(value) {
    this.items.push(value);             // Add new head at the rear
  }
  dequeue() {
    return this.items.length ? this.items.shift() : null; // Remove oldest/front
  }
  peekFront() {
    return this.items.length ? this.items[0] : null;
  }
  peekRear() {
    return this.items.length ? this.items[this.items.length - 1] : null;
  }
  isEmpty() {
    return this.items.length === 0;
  }
  getLength() {
    return this.items.length;
  }
  toArray() {
    return [...this.items];
  }
}

let worm, direction, nextDirection, food, walls;
let ballsEaten = 0;
let elapsedSeconds = 0;
let gameState = "ready"; // ready, running, paused, over
let gameLoop = null;
let clockLoop = null;
let lastTick = 0;

function resetGame() {
  stopLoops();
  worm = new Queue();
  // Front is the tail (oldest); rear is the head (newest).
  worm.enqueue({ x: 7, y: 6 });
  worm.enqueue({ x: 8, y: 6 });
  worm.enqueue({ x: 9, y: 6 });
  worm.enqueue({ x: 10, y: 6 });
  worm.enqueue({ x: 11, y: 6 });

  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  food = null;
  walls = new Set();
  ballsEaten = 0;
  elapsedSeconds = 0;
  gameState = "ready";
  placeFood();
  updateUI();
  draw();
  showOverlay("Ready to survive?", "Eat the red balls, grow your worm, and avoid the walls.", "START GAME");
  ui.pauseBtn.disabled = true;
  ui.pauseBtn.textContent = "PAUSE";
}

function stopLoops() {
  if (gameLoop) clearInterval(gameLoop);
  if (clockLoop) clearInterval(clockLoop);
  gameLoop = null;
  clockLoop = null;
}

function startGame() {
  if (gameState === "over") resetGame();
  if (gameState === "running") return;
  gameState = "running";
  hideOverlay();
  ui.pauseBtn.disabled = false;
  ui.pauseBtn.textContent = "PAUSE";
  lastTick = performance.now();
  gameLoop = setInterval(gameStep, TICK_MS);
  clockLoop = setInterval(() => {
    if (gameState === "running") {
      elapsedSeconds++;
      updateUI();
    }
  }, 1000);
}

function pauseGame() {
  if (gameState !== "running") return;
  gameState = "paused";
  stopLoops();
  ui.pauseBtn.textContent = "RESUME";
  showOverlay("Game paused", "Take a breath. Your worm is waiting!", "RESUME GAME");
  draw();
}

function resumeOrStart() {
  if (gameState === "paused") startGame();
  else if (gameState === "ready" || gameState === "over") startGame();
}

function showOverlay(title, message, buttonText) {
  ui.overlayTitle.textContent = title;
  ui.overlayMessage.textContent = message;
  ui.startBtn.textContent = buttonText;
  ui.overlay.classList.remove("hidden");
}

function hideOverlay() {
  ui.overlay.classList.add("hidden");
}

function cellKey(x, y) {
  return `${x},${y}`;
}

function isOccupied(x, y) {
  if (walls.has(cellKey(x, y))) return true;
  return worm.toArray().some(part => part.x === x && part.y === y);
}

function randomEmptyCell() {
  const empty = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!isOccupied(x, y)) empty.push({ x, y });
    }
  }
  if (!empty.length) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}

function placeFood() {
  food = randomEmptyCell();
  if (!food) endGame("Arena full! You filled the board.");
}

function addWall() {
  const spot = randomEmptyCell();
  if (spot) walls.add(cellKey(spot.x, spot.y));
}

function setDirection(x, y) {
  // Prevent an immediate 180-degree turn into the worm itself.
  if (x === -direction.x && y === -direction.y) return;
  nextDirection = { x, y };
}

function gameStep() {
  if (gameState !== "running") return;
  direction = nextDirection;

  const head = worm.peekRear();
  const next = { x: head.x + direction.x, y: head.y + direction.y };
  const key = cellKey(next.x, next.y);

  // Boundary or obstacle collision: remove the oldest segment (FIFO).
  if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS || walls.has(key)) {
    worm.dequeue();
    if (worm.isEmpty()) {
      updateUI();
      draw();
      endGame("Your worm ran out of segments!");
      return;
    }
    updateUI();
    draw();
    return;
  }

  const eating = food && next.x === food.x && next.y === food.y;
  const body = worm.toArray();

  // A collision with the body also costs the oldest segment.
  // Moving into the current tail cell is allowed when that tail will be dequeued.
  const tail = worm.peekFront();
  const hitsBody = body.some((part, index) =>
    part.x === next.x && part.y === next.y &&
    !(index === 0 && !eating)
  );
  if (hitsBody) {
    worm.dequeue();
    if (worm.isEmpty()) {
      updateUI();
      draw();
      endGame("Your worm ran out of segments!");
      return;
    }
    updateUI();
    draw();
    return;
  }

  worm.enqueue(next); // New head enters at the rear.
  if (eating) {
    ballsEaten++;
    addWall();        // A new wall appears after every food ball.
    placeFood();
  } else {
    worm.dequeue();   // No food: remove oldest segment to keep length constant.
  }

  updateUI();
  draw();
}

function endGame(message) {
  gameState = "over";
  stopLoops();
  ui.pauseBtn.disabled = true;
  showOverlay("GAME OVER", `${message} Survival time: ${formatTime(elapsedSeconds)}.`, "PLAY AGAIN");
  updateUI();
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const secs = (totalSeconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function updateUI() {
  ui.timer.textContent = formatTime(elapsedSeconds);
  ui.balls.textContent = ballsEaten;
  ui.length.textContent = worm ? worm.getLength() : 0;
  ui.walls.textContent = walls ? walls.size : 0;

  ui.queueTrack.innerHTML = "";
  if (worm) {
    worm.toArray().forEach((part, index, arr) => {
      const cell = document.createElement("span");
      cell.className = "queue-cell" + (index === arr.length - 1 ? " head" : "");
      cell.title = index === 0 ? "Front - oldest segment" :
                   index === arr.length - 1 ? "Rear - head" : "Body segment";
      ui.queueTrack.appendChild(cell);
    });
  }
}

function drawBoard() {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#70e99b" : "#53dc85";
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
  }
  // Subtle grid lines
  ctx.strokeStyle = "rgba(255,255,255,.18)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, canvas.height); ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(canvas.width, y * CELL); ctx.stroke();
  }
}

function drawWalls() {
  walls.forEach(key => {
    const [x, y] = key.split(",").map(Number);
    const px = x * CELL, py = y * CELL;
    ctx.fillStyle = "#9b4315";
    ctx.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
    ctx.strokeStyle = "#57260e";
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 2, py + 2, CELL - 4, CELL - 4);
    ctx.beginPath();
    ctx.moveTo(px + 4, py + CELL / 2); ctx.lineTo(px + CELL - 4, py + CELL / 2);
    ctx.strokeStyle = "#e88b3d"; ctx.stroke();
  });
}

function drawFood() {
  if (!food) return;
  const cx = food.x * CELL + CELL / 2;
  const cy = food.y * CELL + CELL / 2;
  ctx.beginPath(); ctx.arc(cx, cy, CELL * .34, 0, Math.PI * 2);
  ctx.fillStyle = "#f04455"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#8c2032"; ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(cx - 4, cy - 5, 3, 0, Math.PI * 2); ctx.fill();
}

function drawWorm() {
  if (!worm) return;
  const parts = worm.toArray();
  parts.forEach((part, index) => {
    const isHead = index === parts.length - 1;
    const cx = part.x * CELL + CELL / 2;
    const cy = part.y * CELL + CELL / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, CELL * (isHead ? .43 : .39), 0, Math.PI * 2);
    ctx.fillStyle = isHead ? "#ff9b37" : (index % 2 === 0 ? "#ffd42e" : "#ff9744");
    ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#5b341d"; ctx.stroke();
    if (isHead) {
      // Eyes are positioned toward the direction of travel.
      const eyeX = cx + direction.x * 5 - direction.y * 5;
      const eyeY = cy + direction.y * 5 + direction.x * 5;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(eyeX, eyeY, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#17203a";
      ctx.beginPath(); ctx.arc(eyeX + direction.x, eyeY + direction.y, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + direction.x * 7 + direction.y * 5,
                               cy + direction.y * 7 - direction.x * 5, 3.5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.fillStyle = "#17203a";
      ctx.beginPath(); ctx.arc(cx + direction.x * 8 + direction.y * 5,
                               cy + direction.y * 8 - direction.x * 5, 1.7, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function draw() {
  drawBoard();
  drawWalls();
  drawFood();
  drawWorm();
}

document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  const map = {
    arrowup: [0, -1], w: [0, -1],
    arrowdown: [0, 1], s: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0],
    arrowright: [1, 0], d: [1, 0]
  };
  if (map[key]) {
    event.preventDefault();
    setDirection(...map[key]);
  }
  if (event.code === "Space") {
    event.preventDefault();
    if (gameState === "running") pauseGame();
    else if (gameState === "paused") resumeOrStart();
  }
});

ui.startBtn.addEventListener("click", resumeOrStart);
ui.pauseBtn.addEventListener("click", () => {
  if (gameState === "running") pauseGame();
  else if (gameState === "paused") resumeOrStart();
});
document.getElementById("restartBtn").addEventListener("click", resetGame);
document.getElementById("homeBtn").addEventListener("click", event => {
  event.preventDefault();
  resetGame();
});

resetGame();
