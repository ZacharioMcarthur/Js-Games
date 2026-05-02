const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --- DONNÉES JOUEUR ---
let playerName = localStorage.getItem("playerName");
if (!playerName) {
    playerName = prompt("Bienvenue ! Quel est ton pseudo ?") || "Invité";
    localStorage.setItem("playerName", playerName);
}
document.getElementById("playerDisplay").innerText = playerName;

let highScore = localStorage.getItem("rapidRoll_highScore") || 0;
document.getElementById("bestScoreDisplay").innerText = highScore;

// --- ÉTAT DU JEU ---
let isGameOver = false;
let score = 0;
let gameSpeed = 2.5;
let ball = { x: 200, y: 150, radius: 12, speed: 6 };
let platforms = [];
let keys = {};

// Création d'une plateforme
function createPlatform(y) {
    return { 
        x: Math.random() * (canvas.width - 85), 
        y: y, 
        width: 85, 
        height: 12 
    };
}

// Initialisation au démarrage
function initPlatforms() {
    platforms = [];
    for (let i = 0; i < 6; i++) {
        platforms.push(createPlatform(i * 110 + 200));
    }
}

// Écoute des touches
window.addEventListener("keydown", (e) => keys[e.code] = true);
window.addEventListener("keyup", (e) => keys[e.code] = false);

function update() {
    if (isGameOver) return;

    // Gravité constante
    ball.y += 3.5; 
    
    // Difficulté progressive : la vitesse augmente avec le score
    gameSpeed = 2.5 + (score * 0.08);

    // Mouvements latéraux
    if (keys["ArrowLeft"] && ball.x > ball.radius) ball.x -= ball.speed;
    if (keys["ArrowRight"] && ball.x < canvas.width - ball.radius) ball.x += ball.speed;

    platforms.forEach(p => {
        p.y -= gameSpeed; // Les plateformes montent

        // --- DÉTECTION DE COLLISION CORRIGÉE ---
        // 1. Vérification de l'alignement horizontal
        if (ball.x + ball.radius > p.x && ball.x - ball.radius < p.x + p.width) {
            // 2. Vérification de l'alignement vertical avec marge dynamique (gameSpeed)
            // Cela empêche la balle de traverser la plateforme quand la vitesse est élevée
            if (ball.y + ball.radius >= p.y && ball.y + ball.radius <= p.y + p.height + gameSpeed) {
                ball.y = p.y - ball.radius; // On "pose" la balle sur la plateforme
            }
        }

        // Si une plateforme sort par le haut, on la remet en bas
        if (p.y < -20) {
            p.y = canvas.height;
            p.x = Math.random() * (canvas.width - p.width);
            score++;
            
            // Mise à jour du record en temps réel
            if (score > highScore) {
                highScore = score;
                localStorage.setItem("rapidRoll_highScore", highScore);
                document.getElementById("bestScoreDisplay").innerText = highScore;
            }
        }
    });

    // Conditions de défaite (tomber en bas ou toucher le haut)
    if (ball.y > canvas.height || ball.y < 0) {
        triggerGameOver();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dessin de la balle (style Néon)
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff3366";
    ctx.fillStyle = "#ff3366";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0; 

    // Dessin des plateformes
    ctx.fillStyle = "#00ffcc";
    platforms.forEach(p => {
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.strokeStyle = "#fff";
        ctx.strokeRect(p.x, p.y, p.width, p.height);
    });

    // Score en arrière-plan
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.font = "bold 70px Arial";
    ctx.textAlign = "center";
    ctx.fillText(score, canvas.width / 2, 100);
}

function triggerGameOver() {
    isGameOver = true;
    document.getElementById("finalScore").innerText = score;
    document.getElementById("gameOverMenu").style.display = "block";
}

function resetGame() {
    score = 0;
    ball.y = 150;
    ball.x = 200;
    gameSpeed = 2.5;
    isGameOver = false;
    initPlatforms();
    document.getElementById("gameOverMenu").style.display = "none";
}

// Boucle principale
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

initPlatforms();
loop();