let gameState = {
  currentTeam: "red",
  redScore: 0,
  blueScore: 0,
  redAttempts: 0,
  blueAttempts: 0,
  gameOver: false,
};

const ball = document.getElementById("ball");
const trajectoryLine = document.getElementById("trajectoryLine");
const powerFill = document.getElementById("powerFill");
const powerIndicator = document.getElementById("powerIndicator");
const bgMusic = document.getElementById("bgMusic");
const scoreSound = document.getElementById("scoreSound");
const bounceSound = document.getElementById("bounceSound");
const failSound = document.getElementById("failSound");
const musicBtn = document.getElementById("musicBtn");

let isDragging = false;
let startPos = { x: 0, y: 0 };
let currentPos = { x: 0, y: 0 };

const initialBallPos = { x: 150, y: 400 };
resetBallPosition();

function resetBallPosition() {
  ball.style.left = initialBallPos.x + "px";
  ball.style.top = initialBallPos.y + "px";
  ball.style.transform = "scale(1) rotate(0deg)";
  ball.style.filter = "brightness(1)";
  ball.classList.remove("bounce-effect");
  trajectoryLine.style.display = "none";
  powerFill.style.width = "0%";
  powerIndicator.style.left = "0";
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

ball.addEventListener("mousedown", (e) => {
  if (gameState.gameOver) return;

  isDragging = true;
  ball.classList.add("dragging");

  startPos.x = e.clientX;
  startPos.y = e.clientY;
  currentPos.x = e.clientX;
  currentPos.y = e.clientY;

  e.preventDefault();
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;

  currentPos.x = e.clientX;
  currentPos.y = e.clientY;

  const ballRect = ball.getBoundingClientRect();
  const ballCenterX = ballRect.left + ballRect.width / 2;
  const ballCenterY = ballRect.top + ballRect.height / 2;

  const deltaX = currentPos.x - ballCenterX;
  const deltaY = currentPos.y - ballCenterY;
  const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;

  const power = Math.min(distance / 3, 100);
  powerFill.style.width = power + "%";
  powerIndicator.style.left = `calc(${power}% - 6px)`;

  let lineGradient, lineColor, forceLevel;
  if (distance < 60) {
    lineGradient = "linear-gradient(90deg, #22c55e, #a7f3d0)";
    lineColor = "#22c55e";
    forceLevel = "weak";
  } else if (distance < 120) {
    lineGradient = "linear-gradient(90deg, #eab308, #fde68a)";
    lineColor = "#eab308";
    forceLevel = "medium";
  } else if (distance < 180) {
    lineGradient = "linear-gradient(90deg, #f97316, #fdba74)";
    lineColor = "#f97316";
    forceLevel = "strong";
  } else {
    lineGradient = "linear-gradient(90deg, #ef4444, #fca5a5)";
    lineColor = "#ef4444";
    forceLevel = "max";
  }

  trajectoryLine.style.background = lineGradient;
  trajectoryLine.style.boxShadow = `0 0 24px 6px ${lineColor}, 0 0 8px 2px #fff4 inset`;
  trajectoryLine.style.opacity = "0.85";

  trajectoryLine.dataset.forceLevel = forceLevel;
  trajectoryLine.dataset.distance = distance;
  trajectoryLine.dataset.deltaX = deltaX;
  trajectoryLine.dataset.deltaY = deltaY;

  trajectoryLine.style.display = "block";
  trajectoryLine.style.left = ballCenterX + "px";
  trajectoryLine.style.top = ballCenterY + "px";
  trajectoryLine.style.width = Math.min(distance, 250) + "px";
  trajectoryLine.style.transform = `rotate(${angle}deg)`;
});

document.addEventListener("mouseup", (e) => {
  if (!isDragging) return;

  isDragging = false;
  ball.classList.remove("dragging");

  const deltaX = parseFloat(trajectoryLine.dataset.deltaX) || 0;
  const deltaY = parseFloat(trajectoryLine.dataset.deltaY) || 0;
  const distance = parseFloat(trajectoryLine.dataset.distance) || 0;
  const forceLevel = trajectoryLine.dataset.forceLevel || "weak";

  if (distance < 10) return;
  let velocityMultiplier;
  switch (forceLevel) {
    case "weak":
      velocityMultiplier = 14;
      break;
    case "medium":
      velocityMultiplier = 20;
      break;
    case "strong":
      velocityMultiplier = 28;
      break;
    case "max":
      velocityMultiplier = 36;
      break;
    default:
      velocityMultiplier = 14;
  }

  const vx = (deltaX / distance) * velocityMultiplier;
  const vy = (deltaY / distance) * velocityMultiplier;

  shootBall(vx, vy);
});

function shootBall(velocityX, velocityY) {
  trajectoryLine.style.display = "none";

  const currentPlayer =
    gameState.currentTeam === "red"
      ? document.getElementById("playerRed")
      : document.getElementById("playerBlue");
  currentPlayer.classList.add("player-shooting");

  setTimeout(() => {
    currentPlayer.classList.remove("player-shooting");
  }, 1200);

  let currentX = parseFloat(ball.style.left);
  let currentY = parseFloat(ball.style.top);

  const gravity = 0.5;
  const bounce = 0.7;
  const friction = 0.9;
  let vx = velocityX;
  let vy = velocityY;
  let hasScored = false;
  let bounceCount = 0;
  const maxBounces = 3;
  let rotation = 0;

  const animateShot = () => {
    vy += gravity;
    currentX += vx;
    currentY += vy;

    rotation += Math.abs(vx) + Math.abs(vy);

    const basketX = window.innerWidth - 160;
    const basketY = window.innerHeight - 580;
    const ballRadius = 20;
    const ballCenterX = currentX + ballRadius;
    const ballCenterY = currentY + ballRadius;

    const rimLeftEdge = basketX - 60;
    const rimRightEdge = basketX + 60;
    const rimTop = basketY - 4;
    const rimBottom = basketY + 4;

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

      ball.style.filter = "brightness(1.5) drop-shadow(0 0 15px #ffd700)";
      ball.style.transform = `scale(0.9) rotate(${rotation}deg)`;

      vy = vy * 0.4;
      vx = vx * 0.3;

      scoreSound.currentTime = 0;
      scoreSound.play();

      setTimeout(() => {
        ball.style.filter = "brightness(1)";
        ball.style.transform = `scale(1) rotate(${rotation}deg)`;
      }, 600);
} else if (
    ballCenterX >= rimRightEdge - 8 &&
    ballCenterX <= rimRightEdge + ballRadius &&
    ballCenterY >= rimTop - ballRadius &&
    ballCenterY <= rimBottom + ballRadius &&
    vx < 0
  ) {
        currentX = rimRightEdge;
        vx = -vx * 0.6;
        vy = vy * 0.8;

        bounceSound.currentTime = 0;
        bounceSound.play();

        ball.style.filter = "brightness(1.3)";
        setTimeout(() => {
          ball.style.filter = "brightness(1)";
        }, 200);
      } else if (
        ballCenterX >= basketX - 45 &&
        ballCenterX <= basketX + 45 &&
        ballCenterY >= rimTop - ballRadius &&
        ballCenterY <= rimTop + 8 &&
        vy > 0
      ) {
        currentY = rimTop - ballRadius;
        vy = -vy * 0.5;
        vx = vx * 0.7;

        bounceSound.currentTime = 0;
        bounceSound.play();

        ball.style.filter = "brightness(1.3)";
        setTimeout(() => {
          ball.style.filter = "brightness(1)";
        }, 200);
      }
    }

    const groundLevel = window.innerHeight - 240;
    if (currentY >= groundLevel) {
      if (bounceCount < maxBounces && Math.abs(vy) > 1.2) {
        currentY = groundLevel;
        vy = -vy * bounce;
        vx = vx * friction;
        bounceCount++;

        bounceSound.currentTime = 0;
        bounceSound.play();

        ball.classList.add("bounce-effect");
        ball.style.transform = `scaleY(0.7) scaleX(1.2) rotate(${rotation}deg)`;

        setTimeout(() => {
          ball.style.transform = `scale(1) rotate(${rotation}deg)`;
          ball.classList.remove("bounce-effect");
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

    if (currentX <= 0) {
      currentX = 0;
      vx = -vx * bounce * 0.8;
    } else if (currentX >= window.innerWidth - 40) {
      currentX = window.innerWidth - 40;
      vx = -vx * bounce * 0.8;
    }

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

    requestAnimationFrame(animateShot);
  };

  animateShot();

function nextTurn() {
  // Só conta ponto se foi cesta
  if (ball.wasScore) {
    if (gameState.currentTeam === "red") {
      gameState.redScore++;
    } else {
      gameState.blueScore++;
    }
  }
  ball.wasScore = false; // reseta para o próximo turno

  // Sempre conta tentativa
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
