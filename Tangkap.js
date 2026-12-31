// =========================================
// CHILLY FAMILY - CATCH FRUIT GAME
// Fixed game start, dropdown, theme and mobile navigation
// =========================================

document.addEventListener("DOMContentLoaded", function () {
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");
    const scoreText = document.getElementById("score");
    const levelText = document.getElementById("level");
    const bestText = document.getElementById("best");
    const livesBox = document.getElementById("lives");
    const panel = document.getElementById("panel");
    const panelTitle = document.getElementById("panel-title");
    const panelText = document.getElementById("panel-text");
    const startBtn = document.getElementById("start-btn");
    const themeToggle = document.getElementById("themeToggle");
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");
    const gameDropdownToggle = document.getElementById("gameDropdownToggle");
    const dropdownMenu = document.getElementById("dropdownmenu");

    const MAX_LIVES = 3;
    const ITEM_SIZE = 60;
    const BASKET_SPEED = 600;
    const BOMB_CHANCE = 0.2;
    const POINTS_PER_LEVEL = 100;
    const FRUITS = [
        { name: "epal", points: 10 },
        { name: "oren", points: 10 },
        { name: "pisang", points: 15 },
        { name: "tembikai", points: 20 }
    ];

    const images = {};
    const imageNames = ["latar", "bakul", "bom", "epal", "oren", "pisang", "tembikai", "nyawa"];
    imageNames.forEach(function (name) {
        const img = new Image();
        img.src = "images/" + name + ".png";
        images[name] = img;
    });

    const basket = { x: 340, y: 405, width: 120, height: 80 };
    const keys = { left: false, right: false };
    let items = [];
    let score = 0;
    let level = 1;
    let lives = MAX_LIVES;
    let best = Number(localStorage.getItem("tangkapBuahBest")) || 0;
    let playing = false;
    let spawnTimer = 0;
    let lastTime = 0;
    let animationRunning = false;

    function draw() {
        if (images.latar.complete && images.latar.naturalWidth) {
            ctx.drawImage(images.latar, 0, 0, canvas.width, canvas.height);
        } else {
            ctx.fillStyle = "#DDF1FF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        items.forEach(function (item) {
            const img = images[item.name];
            if (img && img.complete && img.naturalWidth) {
                ctx.drawImage(img, item.x, item.y, ITEM_SIZE, ITEM_SIZE);
            } else {
                ctx.fillStyle = item.isBomb ? "#333" : "#E58AB4";
                ctx.beginPath();
                ctx.arc(item.x + ITEM_SIZE / 2, item.y + ITEM_SIZE / 2, ITEM_SIZE / 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        if (images.bakul.complete && images.bakul.naturalWidth) {
            ctx.drawImage(images.bakul, basket.x, basket.y, basket.width, basket.height);
        } else {
            ctx.fillStyle = "#B87954";
            ctx.fillRect(basket.x, basket.y + 30, basket.width, 45);
        }
    }

    function updateInfo() {
        scoreText.textContent = score;
        levelText.textContent = level;
        bestText.textContent = best;
        livesBox.setAttribute("aria-label", lives + " nyawa");
        livesBox.innerHTML = "";
        for (let i = 0; i < MAX_LIVES; i++) {
            const heart = document.createElement("img");
            heart.src = "images/nyawa.png";
            heart.alt = "";
            if (i >= lives) heart.className = "lost";
            livesBox.appendChild(heart);
        }
    }

    function keepBasketInside() {
        basket.x = Math.max(0, Math.min(canvas.width - basket.width, basket.x));
    }

    function startGame() {
        items = [];
        score = 0;
        level = 1;
        lives = MAX_LIVES;
        spawnTimer = 0;
        basket.x = (canvas.width - basket.width) / 2;
        playing = true;
        panel.hidden = true;
        startBtn.textContent = "Mula main";
        updateInfo();
        lastTime = performance.now();

        // Ensure only one animation loop is active.
        if (!animationRunning) {
            animationRunning = true;
            requestAnimationFrame(gameLoop);
        }
    }

    function gameLoop(time) {
        if (!playing) {
            animationRunning = false;
            return;
        }

        const seconds = Math.min(Math.max(time - lastTime, 0) / 1000, 0.05);
        lastTime = time;
        moveBasket(seconds);
        spawnItems(seconds);
        moveItems(seconds);
        draw();
        requestAnimationFrame(gameLoop);
    }

    function moveBasket(seconds) {
        if (keys.left) basket.x -= BASKET_SPEED * seconds;
        if (keys.right) basket.x += BASKET_SPEED * seconds;
        keepBasketInside();
    }

    function spawnItems(seconds) {
        spawnTimer -= seconds;
        if (spawnTimer > 0) return;

        const isBomb = Math.random() < BOMB_CHANCE;
        const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];
        items.push({
            name: isBomb ? "bom" : fruit.name,
            points: isBomb ? 0 : fruit.points,
            isBomb: isBomb,
            x: Math.random() * (canvas.width - ITEM_SIZE),
            y: -ITEM_SIZE,
            speed: 130 + level * 25 + Math.random() * 50
        });
        spawnTimer = Math.max(0.45, 1.2 - level * 0.1);
    }

    function isCaught(item) {
        const centerX = item.x + ITEM_SIZE / 2;
        const bottom = item.y + ITEM_SIZE;
        return centerX > basket.x &&
            centerX < basket.x + basket.width &&
            bottom > basket.y + 30 &&
            item.y < basket.y + 30;
    }

    function addScore(points) {
        score += points;
        level = Math.floor(score / POINTS_PER_LEVEL) + 1;
        updateInfo();
    }

    function loseLife() {
        if (lives <= 0) return;
        lives--;
        updateInfo();
        if (lives === 0) endGame();
    }

    function moveItems(seconds) {
        items.forEach(function (item) {
            item.y += item.speed * seconds;
            if (isCaught(item)) {
                item.done = true;
                if (item.isBomb) loseLife();
                else addScore(item.points);
            } else if (item.y > canvas.height) {
                item.done = true;
                if (!item.isBomb) loseLife();
            }
        });
        items = items.filter(function (item) { return !item.done; });
    }

    function endGame() {
        playing = false;
        const newRecord = score > best;
        if (newRecord) {
            best = score;
            localStorage.setItem("tangkapBuahBest", String(best));
        }
        updateInfo();
        panelTitle.textContent = newRecord ? "Rekod baharu!" : "Game tamat";
        panelText.textContent = "Skor anda " + score + ", sampai tahap " + level + ".";
        startBtn.textContent = "Main lagi";
        panel.hidden = false;
        startBtn.focus();
    }

    // Keyboard controls
    document.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
            keys.left = true;
            event.preventDefault();
        }
        if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
            keys.right = true;
            event.preventDefault();
        }
    });

    document.addEventListener("keyup", function (event) {
        if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") keys.left = false;
        if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") keys.right = false;
    });

    function followPointer(event) {
        const box = canvas.getBoundingClientRect();
        const scale = canvas.width / box.width;
        basket.x = (event.clientX - box.left) * scale - basket.width / 2;
        keepBasketInside();
    }

    canvas.addEventListener("pointermove", function (event) {
        if (playing && event.pointerType !== "touch") followPointer(event);
    });
    canvas.addEventListener("pointerdown", function (event) {
        if (playing) followPointer(event);
    });
    startBtn.addEventListener("click", startGame);

    // Game dropdown: click to open/close, and close after choosing a link.
    gameDropdownToggle.addEventListener("click", function (event) {
        event.preventDefault();
        const isOpen = dropdownMenu.classList.toggle("show");
        gameDropdownToggle.setAttribute("aria-expanded", String(isOpen));
    });

    dropdownMenu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            dropdownMenu.classList.remove("show");
            gameDropdownToggle.setAttribute("aria-expanded", "false");
        });
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".dropdown")) {
            dropdownMenu.classList.remove("show");
            gameDropdownToggle.setAttribute("aria-expanded", "false");
        }
    });

    // Mobile navigation
    menuToggle.addEventListener("click", function () {
        const isOpen = mainNav.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    // Theme toggle and saved preference
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") document.body.classList.add("dark-mode");
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀" : "☾";

    themeToggle.addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        themeToggle.textContent = isDark ? "☀" : "☾";
        localStorage.setItem("theme", isDark ? "dark" : "light");
    });

    // Malaysia clock
    function updateMalaysiaClock() {
        const now = new Date();
        const dateElement = document.getElementById("malaysiaDate");
        const timeElement = document.getElementById("malaysiaTime");
        if (!dateElement || !timeElement) return;

        dateElement.textContent = new Intl.DateTimeFormat("ms-MY", {
            timeZone: "Asia/Kuala_Lumpur",
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(now);

        timeElement.textContent = new Intl.DateTimeFormat("ms-MY", {
            timeZone: "Asia/Kuala_Lumpur",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }).format(now);
    }

    updateInfo();
    updateMalaysiaClock();
    setInterval(updateMalaysiaClock, 1000);
    images.latar.addEventListener("load", draw);
    images.bakul.addEventListener("load", draw);
    draw();
});
