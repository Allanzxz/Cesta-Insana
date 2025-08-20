let gameState = {
  currentTeam: "red",
  redScore: 0,
  blueScore: 0,
  redAttempts: 0,
  blueAttempts: 0,
  gameOver: false,
};

const ball = document.getElementById("ball");
const powerFill = document.getElementById("powerFill");
const powerIndicator = document.getElementById("powerIndicator");
const bgMusic = document.getElementById("bgMusic");
const scoreSound = document.getElementById("scoreSound");
const bounceSound = document.getElementById("bounceSound");
const failSound = document.getElementById("failSound");
const musicBtn = document.getElementById("musicBtn");
const shootBtn = document.getElementById("shootBtn");

let power = 50; // valor inicial da força

const initialBallPos = { x: 150, y: 400 };
resetBallPosition();

function resetBallPosition() {
  ball.style.left = initialBallPos.x + "px";
  ball.style.top = initialBallPos.y + "px";
  ball.style.transform = "scale(1) rotate(0deg)";
  ball.style.filter = "brightness(1)";
  powerFill.style.width = power + "%";
  powerIndicator.style.left = `calc(${power}% - 6px)`;
}

function updateDisplay() {
  document.getElementById("redScore").textContent = gameState.redScore;
  document.getElementById("blueScore").textContent = gameState.blueScore;
  document.getElementById("redAttempts").textContent = gameState.redAttempts;
  document.getElementById("blueAttempts").textContent = gameState.blueAttempts;

  const currentTeamDiv = document.getElementById("currentTeam");
  const playerRed = document.getElementById("playerRed");
  const playerBlue = document.getElementById("playerBlue");

  if (gameState.currentTeam === "red") {
    currentTeamDiv.innerHTML =
      '<span class="team-red">🔴 VEZ DO TIME VERMELHO</span>';
    playerRed.classList.remove("hidden");
    playerBlue.classList.add("hidden");
  } else {
    currentTeamDiv.innerHTML =
      '<span class="team-blue">🔵 VEZ DO TIME AZUL</span>';
    playerRed.classList.add("hidden");
    playerBlue.classList.remove("hidden");
  }
}

// Controle da força via clique na barra
powerFill.parentElement.addEventListener("click", (e) => {
  const bar = powerFill.parentElement;
  const rect = bar.getBoundingClientRect();
  const percent = ((e.clientX - rect.left) / rect.width) * 100;
  power = Math.max(0, Math.min(100, percent));
  powerFill.style.width = power + "%";
  powerIndicator.style.left = `calc(${power}% - 6px)`;
});

// Botão para arremessar
shootBtn.addEventListener("click", () => {
  if (gameState.gameOver) return;
  throwBall(power);
});

function throwBall(powerValue) {
  // Garante que a bola começa na posição inicial
  ball.style.left = initialBallPos.x + "px";
  ball.style.top = initialBallPos.y + "px";

  // Força e direção fixa (ângulo ideal para cesta)
  const force = Math.max(30, Math.min(powerValue, 100));
  const angle = -Math.PI / 4; // 45 graus para cima
  const velocityX = Math.cos(angle) * force * 1.5;
  const velocityY = Math.sin(angle) * force * 1.5;

  animateShot(velocityX, velocityY);
}

function animateShot(vx, vy) {
  let currentX = initialBallPos.x;
  let currentY = initialBallPos.y;
  const gravity = 0.7;
  const bounce = 0.7;
  const friction = 0.9;
  let rotation = 0;
  let bounceCount = 0;
  const maxBounces = 3;
  let hasScored = false;

  function frame() {
    vy += gravity;
    currentX += vx;
    currentY += vy;
    rotation += Math.abs(vx) + Math.abs(vy);

    // Verifica se entrou na área da cesta
    const basketX = window.innerWidth - 160;
    const basketY = window.innerHeight - 580;
    const ballRadius = 20;
    const ballCenterX = currentX + ballRadius;
    const ballCenterY = currentY + ballRadius;

    const basketHoleLeft = basketX - 55;
    const basketHoleRight = basketX + 55;
    const basketHoleTop = basketY - 10;
    const basketHoleBottom = basketY + 60;

    if (
      !hasScored &&
      ballCenterX >= basketHoleLeft &&
      ballCenterX <= basketHoleRight &&
      ballCenterY >= basketHoleTop &&
      ballCenterY <= basketHoleBottom
    ) {
      hasScored = true;
      if (gameState.currentTeam === "red") {
        gameState.redScore++;
      } else {
        gameState.blueScore++;
      }
      scoreSound.currentTime = 0;
      scoreSound.play();
      ball.style.filter = "brightness(1.5) drop-shadow(0 0 15px #ffd700)";
      setTimeout(() => {
        ball.style.filter = "brightness(1)";
      }, 600);
    }

    // Quique no chão
    const groundLevel = window.innerHeight - 240;
    if (currentY >= groundLevel) {
      if (bounceCount < maxBounces && Math.abs(vy) > 1.2) {
        currentY = groundLevel;
        vy = -vy * bounce;
        vx = vx * friction;
        bounceCount++;
        bounceSound.currentTime = 0;
        bounceSound.play();
        ball.style.transform = `scaleY(0.7) scaleX(1.2) rotate(${rotation}deg)`;
        setTimeout(() => {
          ball.style.transform = `scale(1) rotate(${rotation}deg)`;
        }, 150);
      } else {
        currentY = groundLevel;
        vy = 0;
        vx = 0;
        setTimeout(() => {
          nextTurn();
        }, 800);
        return;
      }
    }

    // Limites laterais
    if (currentX <= 0) {
      currentX = 0;
      vx = -vx * bounce * 0.8;
    } else if (currentX >= window.innerWidth - 40) {
      currentX = window.innerWidth - 40;
      vx = -vx * bounce * 0.8;
    }

    // Bola saiu por cima
    if (currentY < -150) {
      failSound.currentTime = 0;
      failSound.play();
      setTimeout(() => {
        nextTurn();
      }, 800);
      return;
    }

    ball.style.left = currentX + "px";
    ball.style.top = currentY + "px";
    ball.style.transform = `scale(1) rotate(${rotation}deg)`;

    requestAnimationFrame(frame);
  }

  frame();
}

function nextTurn() {
  if (gameState.currentTeam === "red") {
    gameState.redAttempts++;
  } else {
    gameState.blueAttempts++;
  }

  if (gameState.redAttempts >= 10 && gameState.blueAttempts >= 10) {
    endGame();
    return;
  }

  gameState.currentTeam = gameState.currentTeam === "red" ? "blue" : "red";

  setTimeout(() => {
    resetBallPosition();
    updateDisplay();
  }, 1000);
}

function endGame() {
  gameState.gameOver = true;
  const gameOverDiv = document.getElementById("gameOver");
  const winnerDiv = document.getElementById("winner");
  const finalScoreDiv = document.getElementById("finalScore");

  if (gameState.redScore > gameState.blueScore) {
    winnerDiv.innerHTML =
      '🏆 <span class="team-red">TIME VERMELHO VENCEU!</span>';
  } else if (gameState.blueScore > gameState.redScore) {
    winnerDiv.innerHTML = '🏆 <span class="team-blue">TIME AZUL VENCEU!</span>';
  } else {
    winnerDiv.innerHTML = "🤝 EMPATE!";
  }

  finalScoreDiv.innerHTML = `
          <span class="team-red">Vermelho: ${gameState.redScore}</span> x 
          <span class="team-blue">Azul: ${gameState.blueScore}</span>
      `;

  gameOverDiv.style.display = "block";
}

function restartGame() {
  gameState = {
    currentTeam: "red",
    redScore: 0,
    blueScore: 0,
    redAttempts: 0,
    blueAttempts: 0,
    gameOver: false,
  };

  document.getElementById("gameOver").style.display = "none";
  resetBallPosition();
  updateDisplay();
}

musicBtn.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.volume = 0.3;
    bgMusic.play();
    musicBtn.textContent = "⏸️ Parar Música";
  } else {
    bgMusic.pause();
    musicBtn.textContent = "🎵 Música";
  }
});

updateDisplay();
