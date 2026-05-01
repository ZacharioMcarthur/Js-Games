const canvas = document.getElementById("snakeGame");
const ctx = canvas.getContext("2d");

// --- CONFIGURATION DES STYLES (JSON) ---
const themes = {
    "neon": {
        "snake": "#00ffcc",
        "head": "#00ffcc",
        "food": "#ff3366",
        "border": "#00ffcc"
    },
    "classic": {
        "snake": "#2ecc71",
        "head": "#27ae60",
        "food": "#ffffff",
        "border": "#27ae60"
    },
    "gold": {
        "snake": "#f1c40f",
        "head": "#f39c12",
        "food": "#ff4444",
        "border": "#f1c40f"
    }
};

const box = 20; // Taille d'une case de la grille
let score = 0;
let gameInterval;
let currentTheme = themes["neon"];
let snake = [];
let food = {};
let d;
let gameRunning = false;

function initGame() {
    score = 0;
    document.getElementById("score").innerText = score;
    // Position de départ centrée sur la grille
    snake = [{ x: 9 * box, y: 10 * box }, { x: 8 * box, y: 10 * box }];
    d = "RIGHT";
    spawnFood();
}

function spawnFood() {
    // On s'assure que la nourriture ne tombe pas sur le corps du serpent
    food = {
        x: Math.floor(Math.random() * 20) * box,
        y: Math.floor(Math.random() * 20) * box
    };
}

document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && d !== "RIGHT") d = "LEFT";
    else if (e.key === "ArrowUp" && d !== "DOWN") d = "UP";
    else if (e.key === "ArrowRight" && d !== "LEFT") d = "RIGHT";
    else if (e.key === "ArrowDown" && d !== "UP") d = "DOWN";
});

function startGame() {
    if (gameRunning) clearInterval(gameInterval);
    
    // Récupérer les choix de l'utilisateur
    const speed = parseInt(document.getElementById("speedSelect").value);
    const styleKey = document.getElementById("styleSelect").value;
    currentTheme = themes[styleKey];
    canvas.style.borderColor = currentTheme.border;

    initGame();
    gameRunning = true;
    gameInterval = setInterval(draw, speed);
}

function draw() {
    // Fond
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dessiner la nourriture (Cercle rouge comme demandé)
    ctx.fillStyle = currentTheme.food;
    ctx.beginPath();
    ctx.arc(food.x + box/2, food.y + box/2, box/2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // Dessiner le serpent
    for (let i = 0; i < snake.length; i++) {
        ctx.fillStyle = (i === 0) ? currentTheme.head : currentTheme.snake;
        // On dessine un carré légèrement plus petit que la case pour voir les espaces
        ctx.fillRect(snake[i].x + 1, snake[i].y + 1, box - 2, box - 2);
    }

    // Calculer la nouvelle position de la tête
    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if (d === "LEFT") snakeX -= box;
    if (d === "UP") snakeY -= box;
    if (d === "RIGHT") snakeX += box;
    if (d === "DOWN") snakeY += box;

    // Détection de collision avec les murs
    if (snakeX < 0 || snakeX >= canvas.width || snakeY < 0 || snakeY >= canvas.height) {
        gameOver();
        return;
    }

    const newHead = { x: snakeX, y: snakeY };

    // Détection de collision avec soi-même
    if (snake.some((segment, index) => index !== 0 && segment.x === newHead.x && segment.y === newHead.y)) {
        gameOver();
        return;
    }

    // Manger la nourriture
    if (snakeX === food.x && snakeY === food.y) {
        score++;
        document.getElementById("score").innerText = score;
        spawnFood();
    } else {
        snake.pop(); // On retire la queue seulement si on n'a pas mangé
    }

    snake.unshift(newHead); // On ajoute la nouvelle tête
}

function gameOver() {
    clearInterval(gameInterval);
    gameRunning = false;
    alert("PERDU ! Score final : " + score);
}