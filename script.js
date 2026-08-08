/* ==========================================================================
   CONFIGURAÇÕES GERAIS E BANCO DE PERSONAGENS
   ========================================================================== */
const IMAGE_PATH = 'imagem/'; 

const allCharacters = [
  { name: 'Hello Kitty', img: 'hellokitty.jpg' },
  { name: 'Dear Daniel', img: 'deardaniel.jpg' },
  { name: 'My Melody', img: 'Melody.webp' },
  { name: 'Kuromi', img: 'kuromi.jpg' },
  { name: 'Cinnamoroll', img: 'cinnamoroll.webp' },
  { name: 'Pompompurin', img: 'pompompurin.jpg' },
  { name: 'Badtz-Maru', img: 'badtzmaru.jpg' },
  { name: 'Keroppi', img: 'keroppi.jpg' },
  { name: 'Tuxedosam', img: 'tuxedosam.png' },
  { name: 'Chococat', img: 'chococat.jpg' },
  { name: 'Kiki', img: 'kiki.jpg' },
  { name: 'Lala', img: 'lala.jpg' },
  { name: 'Pochacco', img: 'pochaco.jpg' },
  { name: 'Hangyodon', img: 'Hangyodon.jpg' },
  { name: 'Pekkle', img: 'pekkle.jpg' }
];

// Configurações dos Níveis de Dificuldade
const difficultySettings = {
  easy: { pairs: 6, gridClass: 'easy' },
  medium: { pairs: 10, gridClass: 'medium' },
  hard: { pairs: 15, gridClass: 'hard' }
};

// Estado Global do Jogo
let currentDifficulty = 'hard';
let totalPairs = 15;
let cardsData = [];
let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let matches = 0;

// Cronômetro
let timerInterval = null;
let secondsElapsed = 0;
let gameStarted = false;

// Elementos do DOM
const board = document.getElementById('game-board');
const movesElement = document.getElementById('moves');
const matchesElement = document.getElementById('matches');
const totalPairsElement = document.getElementById('total-pairs');
const timerElement = document.getElementById('timer');

/* ==========================================================================
   INICIALIZAÇÃO E REINÍCIO
   ========================================================================== */
function initGame() {
  const config = difficultySettings[currentDifficulty];
  totalPairs = config.pairs;
  totalPairsElement.textContent = totalPairs;

  // Seleciona e duplica a quantidade correta de cartas
  const selectedChars = allCharacters.slice(0, totalPairs);
  cardsData = [...selectedChars, ...selectedChars];
  cardsData.sort(() => Math.random() - 0.5);

  // Ajusta a classe do grid
  board.className = `memory-board ${config.gridClass}`;
  board.innerHTML = '';

  // Reseta variáveis
  moves = 0;
  matches = 0;
  movesElement.textContent = moves;
  matchesElement.textContent = matches;
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];

  // Reseta Cronômetro
  stopTimer();
  secondsElapsed = 0;
  gameStarted = false;
  timerElement.textContent = "00:00";

  // Cria e renderiza os cards
  cardsData.forEach(item => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.character = item.name;

    const fullImgPath = `${IMAGE_PATH}${item.img}`;

    card.innerHTML = `
      <div class="card-front">
        <img src="${fullImgPath}" alt="${item.name}" loading="lazy">
      </div>
      <div class="card-back"></div>
    `;

    card.addEventListener('click', flipCard);
    board.appendChild(card);
  });

  generateBackgroundDecorations();
}

function changeDifficulty(val) {
  currentDifficulty = val;
  initGame();
}

/* ==========================================================================
   LÓGICA PRINCIPAL DO JOGO
   ========================================================================== */
function flipCard() {
  if (lockBoard) return;
  if (this === firstCard) return;

  if (!gameStarted) {
    startTimer();
    gameStarted = true;
  }

  this.classList.add('flip');

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  moves++;
  movesElement.textContent = moves;

  checkForMatch();
}

function checkForMatch() {
  let isMatch = firstCard.dataset.character === secondCard.dataset.character;
  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  firstCard.removeEventListener('click', flipCard);
  secondCard.removeEventListener('click', flipCard);

  firstCard.classList.add('matched');
  secondCard.classList.add('matched');

  matches++;
  matchesElement.textContent = matches;

  resetBoardState();

  if (matches === totalPairs) {
    stopTimer();
    setTimeout(() => {
      handleVictory();
    }, 500);
  }
}

function unflipCards() {
  lockBoard = true;

  firstCard.classList.add('wrong');
  secondCard.classList.add('wrong');

  setTimeout(() => {
    firstCard.classList.remove('wrong', 'flip');
    secondCard.classList.remove('wrong', 'flip');
    resetBoardState();
  }, 900);
}

function resetBoardState() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

/* ==========================================================================
   CRONÔMETRO
   ========================================================================== */
function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    secondsElapsed++;
    const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
    const secs = String(secondsElapsed % 60).padStart(2, '0');
    timerElement.textContent = `${mins}:${secs}`;
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

/* ==========================================================================
   TELA DE VITÓRIA
   ========================================================================== */
function handleVictory() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }

  document.getElementById('final-time').textContent = timerElement.textContent;
  document.getElementById('final-moves').textContent = moves;

  let rating = "⭐⭐⭐";
  if (moves > totalPairs * 2) rating = "⭐⭐";
  if (moves > totalPairs * 3) rating = "⭐";
  document.getElementById('final-rating').textContent = rating;

  document.getElementById('victory-modal').classList.add('active');
}

function closeVictoryModal() {
  document.getElementById('victory-modal').classList.remove('active');
  restartGame();
}

/* ==========================================================================
   DECORAÇÕES DE FUNDO
   ========================================================================== */
function generateBackgroundDecorations() {
  const container = document.getElementById('bg-decorations');
  container.innerHTML = '';
  const symbols = ['🎀', '💖', '✨', '🌸', '☁️'];

  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.classList.add('floating-item');
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDelay = Math.random() * 10 + 's';
    el.style.animationDuration = (Math.random() * 8 + 8) + 's';
    container.appendChild(el);
  }
}

function restartGame() {
  initGame();
}

// Iniciar ao carregar a página
document.addEventListener('DOMContentLoaded', initGame);