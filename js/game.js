const game = document.getElementById("game");
const nave = document.getElementById("nave");
const scoreDisplay = document.getElementById("score");
const menu = document.getElementById("menu");
const gameOverScreen = document.getElementById("gameOver");
const finalScoreEl = document.getElementById("finalScore");

const larguraGame = 400,
  alturaGame = 600;

let naveX = 180,
  naveY = 540;
const velX = 8,
  velY = 5,
  velTiro = 10;
let tiros = [],
  inimigos = [],
  meteoros = []; // 🌠 novo array para os meteoros
let score = 0,
  velInimigo = 1;
const keys = {};
let spawnTimer = null,
  running = false,
  rafId = 0;
let podeAtirar = true;

// ================== FUNÇÕES ==================
function limparCena() {
  game
    .querySelectorAll(".estrela, .tiro, .inimigo, .explosao, .meteoro")
    .forEach((el) => el.remove());
  tiros = [];
  inimigos = [];
}

function criarFundoEstrelas() {
  game.querySelectorAll(".estrela").forEach((e) => e.remove());
  for (let i = 0; i < 100; i++) {
    const estrela = document.createElement("div");
    estrela.className = "estrela";
    estrela.style.left = Math.random() * larguraGame + "px";
    estrela.style.top = Math.random() * alturaGame + "px";
    estrela.style.animationDuration = Math.random() * 2 + 1 + "s";
    game.appendChild(estrela);
  }
}

function criarExplosao(x, y) {
  const exp = document.createElement("div");
  exp.className = "explosao";
  exp.style.left = x + "px";
  exp.style.top = y + "px";
  game.appendChild(exp);
  setTimeout(() => exp.remove(), 320);
}

function atirar() {
  if (!running || !podeAtirar) return;
  const tiro = document.createElement("div");
  tiro.className = "tiro";
  tiro.style.left = naveX + 18 + "px";
  tiro.style.top = naveY + "px";
  game.appendChild(tiro);
  tiros.push(tiro);
  podeAtirar = false;
  setTimeout(() => (podeAtirar = true), 200);
}

function spawnInimigos() {
  if (spawnTimer) clearInterval(spawnTimer);
  spawnTimer = setInterval(() => {
    if (!running) return;
    const inimigo = document.createElement("div");
    inimigo.className = "inimigo";
    inimigo.style.left = Math.random() * (larguraGame - 40) + "px";
    inimigo.style.top = "0px";
    game.appendChild(inimigo);
    inimigos.push(inimigo);
  }, 1200);
}

function spawnMeteoro() {
  if (!running) return;

  const meteoro = document.createElement("div");
  meteoro.className = "meteoro";

  // tamanho aleatório (30px a 70px) e rotação no próprio eixo
  const tamanho = 30 + Math.random() * 40;
  meteoro.style.width = tamanho + "px";
  meteoro.style.height = tamanho + "px";
  meteoro.style.animationDuration = 1.5 + Math.random() * 2 + "s";

  // começa no canto superior direito, fora da tela
  meteoro.style.left = larguraGame + "px";
  meteoro.style.top = Math.random() * (alturaGame / 2) + "px";

  // velocidade diagonal (rápido!)
  meteoro.vx = -(2 + Math.random() * 2); // vai pra esquerda
  meteoro.vy = 3 + Math.random() * 2; // e desce

  // adiciona na tela e guarda no array
  game.appendChild(meteoro);
  meteoros.push(meteoro);
}

function checkCollision(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

// ================== LOOP PRINCIPAL ==================
function atualizar() {
  if (!running) return;

  if (keys["KeyA"] || keys["ArrowLeft"]) naveX = Math.max(0, naveX - velX);
  if (keys["KeyD"] || keys["ArrowRight"])
    naveX = Math.min(larguraGame - 40, naveX + velX);
  if (keys["KeyW"] || keys["ArrowUp"]) naveY = Math.max(0, naveY - velY);
  if (keys["KeyS"] || keys["ArrowDown"])
    naveY = Math.min(alturaGame - 40, naveY + velY);
  if (keys["Space"]) atirar();

  nave.style.left = naveX + "px";
  nave.style.top = naveY + "px";

  // Tiros
  for (let i = tiros.length - 1; i >= 0; i--) {
    const t = tiros[i];
    t.style.top = parseInt(t.style.top) - velTiro + "px";
    if (parseInt(t.style.top) < 0) {
      t.remove();
      tiros.splice(i, 1);
    }
  }

  // Inimigos
  for (let i = inimigos.length - 1; i >= 0; i--) {
    const inim = inimigos[i];
    inim.style.top = parseFloat(inim.style.top) + velInimigo + "px";
    if (parseFloat(inim.style.top) > alturaGame) {
      gameOver();
      return;
    }

    // Colisão com tiros
    for (let j = tiros.length - 1; j >= 0; j--) {
      const t = tiros[j];
      if (
        checkCollision(
          parseFloat(t.style.left),
          parseFloat(t.style.top),
          5,
          15,
          parseFloat(inim.style.left),
          parseFloat(inim.style.top),
          40,
          40
        )
      ) {
        criarExplosao(parseFloat(inim.style.left), parseFloat(inim.style.top));
        t.remove();
        inim.remove();
        tiros.splice(j, 1);
        inimigos.splice(i, 1);
        score += 10;
        scoreDisplay.textContent = "Pontuação: " + score;
        break;
      }
    }

    // 🧨 Colisão da nave com inimigos
    const naveW = 40;
    const naveH = 40;
    const inimX = parseFloat(inim.style.left);
    const inimY = parseFloat(inim.style.top);

    if (
      checkCollision(
        naveX,
        naveY,
        naveW,
        naveH,
        inimX,
        inimY,
        inim.offsetWidth,
        inim.offsetHeight
      )
    ) {
      criarExplosao(naveX, naveY);
      criarExplosao(inimX, inimY);
      gameOver();
      return;
    }
  }
  // 🌠 Meteoros
  for (let i = meteoros.length - 1; i >= 0; i--) {
    const m = meteoros[i];

    // movimento diagonal
    m.style.left = parseFloat(m.style.left) + m.vx + "px";
    m.style.top = parseFloat(m.style.top) + m.vy + "px";

    const mX = parseFloat(m.style.left);
    const mY = parseFloat(m.style.top);
    const mW = m.offsetWidth;
    const mH = m.offsetHeight;

    // se sair da tela, remove
    if (mX + mW < 0 || mY > alturaGame) {
      m.remove();
      meteoros.splice(i, 1);
      continue;
    }

    // 💥 colisão com a nave = fim de jogo
    if (checkCollision(naveX, naveY, 40, 40, mX, mY, mW, mH)) {
      criarExplosao(naveX, naveY);
      criarExplosao(mX, mY);
      gameOver();
      return;
    }

    // 💥 colisão com inimigos = ambos explodem (sem pontuação)
    for (let j = inimigos.length - 1; j >= 0; j--) {
      const inim = inimigos[j];
      const inimX = parseFloat(inim.style.left);
      const inimY = parseFloat(inim.style.top);

      if (checkCollision(inimX, inimY, 40, 40, mX, mY, mW, mH)) {
        criarExplosao(inimX, inimY);
        criarExplosao(mX, mY);
        inim.remove();
        inimigos.splice(j, 1);

        // meteoro continua — se quiser sumir também, descomenta a linha abaixo:
        // m.remove(); meteoros.splice(i, 1);
      }
    }
  }

  rafId = requestAnimationFrame(atualizar);
}

// ================== CONTROLES ==================
document.addEventListener("keydown", (e) => (keys[e.code] = true));
document.addEventListener("keyup", (e) => (keys[e.code] = false));

// ================== ESTADOS ==================
function iniciarJogo() {
  running = true;
  score = 0;
  scoreDisplay.textContent = "Pontuação: 0";
  limparCena();
  criarFundoEstrelas();

  naveX = 180;
  naveY = 540;
  nave.style.left = naveX + "px";
  nave.style.top = naveY + "px";

  spawnInimigos();

  // 🌠 Faz meteoros aparecerem de tempos em tempos
  setInterval(() => {
    if (running && Math.random() < 0.6) spawnMeteoro(); // 50% de chance
  }, 5000); // tenta criar um meteoro a cada 5 segundos

  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(atualizar);
}

function gameOver() {
  running = false;
  if (spawnTimer) clearInterval(spawnTimer);
  cancelAnimationFrame(rafId);

  // Remove inimigos e tiros
  inimigos.forEach((n) => n.remove());
  tiros.forEach((t) => t.remove());
  inimigos = [];
  tiros = [];

  // Mostra pontuação final
  finalScoreEl.textContent = "SUA PONTUAÇÃO: " + score;

  // Inicia fade out da tela de jogo
  game.style.transition = "opacity 3s ease";
  game.style.opacity = "0";

  // Depois do fade, mostra tela de game over
  setTimeout(() => {
    game.style.opacity = "1"; // reseta transparência do jogo pra próxima vez
    gameOverScreen.style.display = "flex";
    gameOverScreen.classList.add("mostrar");
  }, 1000); // 1 segundos de fade
}

// ================== BOTÕES ==================
document.getElementById("startBtn").addEventListener("click", () => {
  menu.style.display = "none";
  iniciarJogo();
});

document.getElementById("menuBtn").addEventListener("click", () => {
  gameOverScreen.style.display = "none";
  running = false;
  if (spawnTimer) clearInterval(spawnTimer);
  cancelAnimationFrame(rafId);
  limparCena();
  menu.style.display = "flex";
});
