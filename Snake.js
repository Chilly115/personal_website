const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const bestDisplay = document.getElementById("bestScore");
const overlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const tileSize = 20;
const tiles = canvas.width / tileSize;

let snake = [];
let food;
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let bestScore = Number(localStorage.getItem("snakeBest")) || 0;
let gameRunning = false;
let gameLoop = null;
let paused = false;

bestDisplay.textContent = bestScore;

function createFood() {
  do {
    food = {
      x: Math.floor(Math.random() * tiles),
      y: Math.floor(Math.random() * tiles)
    };
  } while (snake.some(part => part.x === food.x && part.y === food.y));
}

function drawGame() {
  ctx.fillStyle = "#F8FCFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#E5F1FA";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tileSize, 0);
    ctx.lineTo(i * tileSize, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * tileSize);
    ctx.lineTo(canvas.width, i * tileSize);
    ctx.stroke();
  }

  // Food
  ctx.fillStyle = "#F5A9C8";
  ctx.beginPath();
  ctx.arc(
    food.x * tileSize + tileSize / 2,
    food.y * tileSize + tileSize / 2,
    8, 0, Math.PI * 2
  );
  ctx.fill();

  // Snake
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#6A9BC2" : "#A9D6F5";
    ctx.beginPath();
    ctx.roundRect(
      part.x * tileSize + 1,
      part.y * tileSize + 1,
      tileSize - 2,
      tileSize - 2,
      6
    );
    ctx.fill();
  });
}

function startGame() {
  clearInterval(gameLoop);
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreDisplay.textContent = score;
  gameRunning = true;
  paused = false;
  pauseBtn.textContent = "Pause";
  createFood();
  overlay.style.display = "none";
  startBtn.onclick = startGame;
  gameLoop = setInterval(updateGame, 120);
  drawGame();
}

function updateGame() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Wall collision
  if (head.x < 0 || head.y < 0 || head.x >= tiles || head.y >= tiles) {
    endGame();
    return;
  }

  const eatingFood = head.x === food.x && head.y === food.y;
  const bodyToCheck = eatingFood ? snake : snake.slice(0, -1);

  // Body collision
  if (bodyToCheck.some(part => part.x === head.x && part.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (eatingFood) {
    score += 10;
    scoreDisplay.textContent = score;

    if (score > bestScore) {
      bestScore = score;
      bestDisplay.textContent = bestScore;
      localStorage.setItem("snakeBest", String(bestScore));
    }
    createFood();
  } else {
    snake.pop();
  }

  drawGame();
}

function endGame() {
  clearInterval(gameLoop);
  gameRunning = false;
  paused = false;
  overlayTitle.textContent = "Game Over! ♡";
  overlayText.textContent = "Your score: " + score;
  startBtn.textContent = "Play Again";
  startBtn.onclick = startGame;
  overlay.style.display = "flex";
}

function changeDirection(x, y) {
  if (!gameRunning) return;
  if (x === -direction.x && y === -direction.y) return;
  nextDirection = { x, y };
}

document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  const controls = ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"];
  if (controls.includes(key)) event.preventDefault();

  if (key === "arrowup" || key === "w") changeDirection(0, -1);
  if (key === "arrowdown" || key === "s") changeDirection(0, 1);
  if (key === "arrowleft" || key === "a") changeDirection(-1, 0);
  if (key === "arrowright" || key === "d") changeDirection(1, 0);
});

function pauseGame() {
  if (!gameRunning) return;
  clearInterval(gameLoop);
  gameRunning = false;
  paused = true;
  overlayTitle.textContent = "Paused ♡";
  overlayText.textContent = "Take a little break!";
  startBtn.textContent = "Continue";
  startBtn.onclick = resumeGame;
  overlay.style.display = "flex";
  pauseBtn.textContent = "Resume";
}

function resumeGame() {
  if (!paused) return;
  overlay.style.display = "none";
  gameRunning = true;
  paused = false;
  pauseBtn.textContent = "Pause";
  startBtn.onclick = startGame;
  gameLoop = setInterval(updateGame, 120);
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", () => {
  if (paused) resumeGame();
  else pauseGame();
});

document.querySelectorAll(".mobile-controls button").forEach(button => {
  button.addEventListener("click", () => {
    const dir = button.dataset.direction;
    if (dir === "up") changeDirection(0, -1);
    if (dir === "down") changeDirection(0, 1);
    if (dir === "left") changeDirection(-1, 0);
    if (dir === "right") changeDirection(1, 0);
  });
});

// Dropdown
function toggleDropdown(event) {
  event.preventDefault();
  document.getElementById("dropdownmenu").classList.toggle("show");
}

// Dark mode
const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
}
themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀" : "☾";
themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀" : "☾";
});

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => mainNav.classList.toggle("open"));

// Initial board
snake = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
];
createFood();
drawGame();

function updateMalaysiaClock() {
    const now = new Date();

    const dateElement = document.getElementById("malaysiaDate");
    const timeElement = document.getElementById("malaysiaTime");

    if (!dateElement || !timeElement) return;

    const dateFormatter = new Intl.DateTimeFormat("ms-MY", {
        timeZone: "Asia/Kuala_Lumpur",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const timeFormatter = new Intl.DateTimeFormat("ms-MY", {
        timeZone: "Asia/Kuala_Lumpur",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    });

    dateElement.textContent = dateFormatter.format(now);
    timeElement.textContent = timeFormatter.format(now);
}

updateMalaysiaClock();
setInterval(updateMalaysiaClock, 1000);