// 1. Seleksi Simpul DOM Utama menggunakan ES6 const
const GRID_SIZE = 8;
const boardPlayerEl = document.querySelector('#board-player');
const boardBotEl = document.querySelector('#board-bot');
const playerHpEl = document.querySelector('#player-hp');
const botHpEl = document.querySelector('#bot-hp');
const turnStatusEl = document.querySelector('#turn-indicator');
const battleLogEl = document.querySelector('#battle-log');
const resultModalEl = document.querySelector('#result-modal');

// Seleksi Elemen Statistik Akurasi (Lab Challenge 1)
const totalShotsEl = document.querySelector('#total-shots');
const totalHitsEl = document.querySelector('#total-hits');
const shotAccuracyEl = document.querySelector('#shot-accuracy');

// Konfigurasi Armada Kapal (Array of Objects ES6+)
const FLEET_CONFIG = [
  { name: 'Kapal Induk', size: 4 },
  { name: 'Kapal Penjelajah', size: 3 },
  { name: 'Kapal Perusak', size: 2 },
  { name: 'Kapal Selam', size: 2 }
];

// Fungsi Pembangkit Matriks Grid DOM Dinamis
const renderOceanGrid = (containerEl, owner) => {
  const fragment = document.createDocumentFragment();

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.dataset.owner = owner;
      fragment.appendChild(cell);
    }
  }

  containerEl.replaceChildren(fragment);
};

let state = {};

const createEmptyMatrix = () =>
  Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));

const placeShipsRandomly = (matrix, boardEl, revealShips) => {
  FLEET_CONFIG.forEach(({ name, size }) => {
    let placed = false;
    while (!placed) {
      const isHorizontal = Math.random() < 0.5;
      const startRow = Math.floor(Math.random() * GRID_SIZE);
      const startCol = Math.floor(Math.random() * GRID_SIZE);
      const coords = [];

      for (let i = 0; i < size; i++) {
        const r = isHorizontal ? startRow : startRow + i;
        const c = isHorizontal ? startCol + i : startCol;
        if (r < GRID_SIZE && c < GRID_SIZE && matrix[r][c] === null) {
          coords.push({ r, c });
        }
      }

      if (coords.length === size) {
        coords.forEach(({ r, c }) => {
          matrix[r][c] = { shipName: name, hit: false };
          if (revealShips) {
            const targetCell = boardEl.querySelector(
              `[data-row="${r}"][data-col="${c}"]`
            );
            const shipImg = document.createElement('img');
            shipImg.src = 'assets/images/ship-player.png';
            shipImg.alt = name;
            targetCell.appendChild(shipImg);
          }
        });
        placed = true;
      }
    }
  });
};

const addBattleLog = (message) => {
  const li = document.createElement('li');
  const time = new Date().toLocaleTimeString('id-ID');
  li.textContent = `[${time}] ${message}`;
  battleLogEl.prepend(li);
};

const updateScoreboard = () => {
  playerHpEl.textContent = state.playerHp;
  botHpEl.textContent = state.botHp;

  // Perbarui Statistik Akurasi Real-Time (Lab Challenge 1)
  const accuracy =
    state.totalShots === 0
      ? 0
      : Math.round((state.totalHits / state.totalShots) * 100);
  totalShotsEl.textContent = state.totalShots;
  totalHitsEl.textContent = state.totalHits;
  shotAccuracyEl.textContent = `${accuracy}%`;
};

const showGameOverModal = (isPlayerWin) => {
  state.isGameOver = true;
  const titleEl = document.querySelector('#modal-title');
  const msgEl = document.querySelector('#modal-message');

  const finalAccuracy =
    state.totalShots === 0
      ? 0
      : Math.round((state.totalHits / state.totalShots) * 100);

  titleEl.textContent = isPlayerWin ? 'KEMENANGAN ARMADA!' : 'ARMADA ANDA TENGGELAM!';
  msgEl.textContent = isPlayerWin
    ? `Selamat Komandan! Seluruh kapal Bot AI berhasil dihancurkan dengan akurasi ${finalAccuracy}%.`
    : `Bot AI berhasil menenggelamkan seluruh kapal Anda (Akurasi Anda: ${finalAccuracy}%).`;

  resultModalEl.classList.remove('hidden');
};

const renderAttackEffect = (cellEl, isHit) => {
  const effectImg = document.createElement('img');
  effectImg.src = isHit ? 'assets/images/explosion.png' : 'assets/images/splash.png';
  effectImg.alt = isHit ? 'Ledakan' : 'Meleset';
  cellEl.classList.add(isHit ? 'cell-hit' : 'cell-miss');
  cellEl.replaceChildren(effectImg);
};

// Pembantu Target Mode Bot AI: Menambahkan koordinat tetangga (atas, bawah, kiri, kanan)
const enqueueAdjacentTargets = (r, c) => {
  const directions = [
    { r: r - 1, c }, // Atas
    { r: r + 1, c }, // Bawah
    { r, c: c - 1 }, // Kiri
    { r, c: c + 1 }  // Kanan
  ];

  directions.forEach((pos) => {
    const isInsideGrid =
      pos.r >= 0 && pos.r < GRID_SIZE && pos.c >= 0 && pos.c < GRID_SIZE;
    const isAlreadyQueued = state.botTargetQueue.some(
      (item) => item.r === pos.r && item.c === pos.c
    );

    if (isInsideGrid && !state.playerShots[pos.r][pos.c] && !isAlreadyQueued) {
      state.botTargetQueue.push(pos);
    }
  });
};

// Giliran Serangan Kecerdasan Buatan (Bot AI + Target Mode - Lab Challenge 2)
const executeBotTurn = () => {
  if (state.isGameOver) return;

  // Bersihkan antrean target yang mungkin sudah tertembak
  state.botTargetQueue = state.botTargetQueue.filter(
    (pos) => !state.playerShots[pos.r][pos.c]
  );

  let pick = null;
  if (state.botTargetQueue.length > 0) {
    // Prioritaskan petak bertetangga jika ada jejak HIT sebelumnya (Target Mode)
    pick = state.botTargetQueue.shift();
  } else {
    // Hunt Mode: Pilih petak acak yang belum pernah ditembak
    const availableTargets = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!state.playerShots[r][c]) availableTargets.push({ r, c });
      }
    }
    pick = availableTargets[Math.floor(Math.random() * availableTargets.length)];
  }

  state.playerShots[pick.r][pick.c] = true;

  const targetCell = boardPlayerEl.querySelector(
    `[data-row="${pick.r}"][data-col="${pick.c}"]`
  );
  const shipData = state.playerMatrix[pick.r][pick.c];

  if (shipData) {
    state.playerHp--;
    enqueueAdjacentTargets(pick.r, pick.c);
    renderAttackEffect(targetCell, true);
    addBattleLog(`BOT MENEMBAK (${pick.r + 1}, ${pick.c + 1}) -> HIT! ${shipData.shipName} terkena!`);
  } else {
    renderAttackEffect(targetCell, false);
    addBattleLog(`BOT MENEMBAK (${pick.r + 1}, ${pick.c + 1}) -> Meleset ke laut.`);
  }

  updateScoreboard();

  if (state.playerHp <= 0) {
    showGameOverModal(false);
  } else {
    state.isPlayerTurn = true;
    turnStatusEl.textContent = 'Giliran Anda: Klik Radar Musuh!';
  }
};

// EVENT DELEGATION pada Kontainer #board-bot
boardBotEl.addEventListener('click', (event) => {
  if (!state.isPlayerTurn || state.isGameOver) return;

  const cell = event.target.closest('.cell');
  if (!cell) return;

  const r = Number(cell.dataset.row);
  const c = Number(cell.dataset.col);

  if (state.botShots[r][c]) return;

  state.botShots[r][c] = true;
  state.isPlayerTurn = false;
  state.totalShots++;

  const targetShip = state.botMatrix[r][c];
  if (targetShip) {
    state.botHp--;
    state.totalHits++;
    renderAttackEffect(cell, true);
    addBattleLog(`ANDA MENEMBAK (${r + 1}, ${c + 1}) -> HIT! Mengenai kapal musuh!`);
  } else {
    renderAttackEffect(cell, false);
    addBattleLog(`ANDA MENEMBAK (${r + 1}, ${c + 1}) -> Meleset.`);
  }

  updateScoreboard();

  if (state.botHp <= 0) {
    showGameOverModal(true);
    return;
  }

  turnStatusEl.textContent = 'Bot AI sedang membidik koordinat...';
  setTimeout(executeBotTurn, 700);
});

const initGame = () => {
  state = {
    playerMatrix: createEmptyMatrix(),
    botMatrix: createEmptyMatrix(),
    playerShots: createEmptyMatrix(),
    botShots: createEmptyMatrix(),
    playerHp: 11,
    botHp: 11,
    totalShots: 0,
    totalHits: 0,
    botTargetQueue: [],
    isPlayerTurn: true,
    isGameOver: false
  };

  resultModalEl.classList.add('hidden');
  battleLogEl.replaceChildren();
  turnStatusEl.textContent = 'Giliran Anda: Klik Radar Musuh!';

  renderOceanGrid(boardPlayerEl, 'player');
  renderOceanGrid(boardBotEl, 'bot');

  placeShipsRandomly(state.playerMatrix, boardPlayerEl, true);
  placeShipsRandomly(state.botMatrix, boardBotEl, false);

  updateScoreboard();
  addBattleLog('Pertempuran dimulai! Bidik koordinat pada Radar Musuh.');
};

document.querySelector('#btn-reset').addEventListener('click', initGame);
document.querySelector('#btn-play-again').addEventListener('click', initGame);

// Jalankan permainan saat halaman siap
initGame();
