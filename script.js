const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gravity = 0.4;
let dragging = false;
let force = { x: 0, y: 0 };

const ball = {
  x: 120,
  y: 400,
  vx: 0,
  vy: 0,
  radius: 15,
  img: new Image(),
  reset() {
    this.x = 120;
    this.y = 400;
    this.vx = 0;
    this.vy = 0;
  },
};
ball.img.src = "images/ball.png";

const basket = {
  x: 650,
  y: 200,
  width: 100,
  height: 50,
  img: new Image(),
};
basket.img.src = "images/basket.png";

const player = {
  x: 60,
  y: 350,
  width: 60,
  height: 100,
  img: new Image(),
};
player.img.src = "images/player_blue.png";

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Jogador
  ctx.drawImage(player.img, player.x, player.y, player.width, player.height);

  // Cesta
  ctx.drawImage(basket.img, basket.x, basket.y, basket.width, basket.height);

  // Bola
  ctx.drawImage(
    ball.img,
    ball.x - ball.radius,
    ball.y - ball.radius,
    ball.radius * 2,
    ball.radius * 2
  );
}

function update() {
  if (!dragging) {
    ball.vy += gravity;
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Quicar no chão
    if (ball.y + ball.radius > canvas.height) {
      ball.y = canvas.height - ball.radius;
      ball.vy *= -0.5;
      ball.vx *= 0.7;
    }

    // Quicar no aro (borda da cesta)
    const aroEsquerdo = basket.x + 10;
    const aroDireito = basket.x + basket.width - 10;
    const aroY = basket.y + 15;

    if (
      ball.y + ball.radius > aroY &&
      ball.y - ball.radius < aroY + 10 &&
      ball.x + ball.radius > aroEsquerdo &&
      ball.x - ball.radius < aroDireito
    ) {
      ball.vy *= -0.7;
      ball.vx *= 0.7;
    }

    // Fora da tela? Reseta
    if (ball.x > canvas.width || ball.x < 0 || ball.y > canvas.height + 100) {
      ball.reset();
    }
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

canvas.addEventListener("mousedown", (e) => {
  if (
    e.offsetX >= ball.x - ball.radius &&
    e.offsetX <= ball.x + ball.radius &&
    e.offsetY >= ball.y - ball.radius &&
    e.offsetY <= ball.y + ball.radius
  ) {
    dragging = true;
  }
});

canvas.addEventListener("mousemove", (e) => {
  if (dragging) {
    force.x = (ball.x - e.offsetX) / 5;
    force.y = (ball.y - e.offsetY) / 5;
  }
});

canvas.addEventListener("mouseup", () => {
  if (dragging) {
    ball.vx = force.x;
    ball.vy = force.y;
    dragging = false;
  }
});

gameLoop();
