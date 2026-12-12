/* ==========================================
   SPORTS WORD SEARCH PUZZLE
   Script JavaScript Lengkap
========================================== */

/* ---------- PENGATURAN LEVEL ---------- */

const LEVELS = {
  easy: {
    size: 8,
    wordCount: 5,
    time: 120,
    label: "Easy",
  },
  medium: {
    size: 10,
    wordCount: 8,
    time: 180,
    label: "Medium",
  },
  hard: {
    size: 12,
    wordCount: 10,
    time: 240,
    label: "Hard",
  },
};

const WORD_BANK = [
  "SOCCER",
  "TENNIS",
  "BOXING",
  "SWIMMING",
  "BASKETBALL",
  "VOLLEYBALL",
  "CYCLING",
  "RUGBY",
  "GOLF",
  "BADMINTON",
  "BASEBALL",
  "HOCKEY",
  "RUNNING",
  "SKATING",
  "SURFING",
  "CRICKET",
  "WRESTLING",
  "KARATE",
  "GYMNASTICS",
  "ARCHERY",
];

/* Delapan arah penempatan kata */
const DIRECTIONS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

/* ---------- ELEMEN HTML ---------- */

const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("timer");
const gridElement = document.getElementById("grid");
const wordListElement = document.getElementById("wordList");
const progressElement = document.getElementById("progress");
const messageElement = document.getElementById("message");
const progressBarElement = document.getElementById("progressBar");
const progressTextElement = document.getElementById("progressText");
const difficultyElement = document.getElementById("difficulty");
const difficultyInfoElement = document.getElementById("difficultyInfo");
const startGameButton = document.getElementById("startGameBtn");
const newGameButton = document.getElementById("newGameBtn");
const resetButton = document.getElementById("resetBtn");
const hintButton = document.getElementById("hintBtn");

/* ---------- STATUS PERMAINAN ---------- */

let boardSize = 10;
let board = [];
let placedWords = [];
let foundWords = [];

let score = 0;
let timeLeft = 180;
let hintsUsed = 0;
const maxHints = 3;

let timerInterval = null;
let gameStarted = false;
let gameOver = false;

let selectedCells = [];
let isSelecting = false;
let pointerStartCell = null;
let hintedCells = [];

/* ---------- FUNGSI BANTUAN ---------- */

function shuffleArray(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function getCurrentLevel() {
  return LEVELS[difficultyElement.value] || LEVELS.medium;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remainingSeconds).padStart(2, "0")
  );
}

function getCellKey(row, col) {
  return `${row}-${col}`;
}

function getWordsForLevel() {
  const level = getCurrentLevel();

  return shuffleArray(WORD_BANK)
    .sort((a, b) => b.length - a.length)
    .slice(0, level.wordCount);
}

function updateScore() {
  if (placedWords.length === 0) {
    score = 0;
  } else {
    score = Math.round((foundWords.length / placedWords.length) * 100);
  }

  if (scoreElement) {
    scoreElement.textContent = score;
  }

  if (progressElement) {
    progressElement.textContent = `${foundWords.length}/${placedWords.length}`;
  }

  const percentage = placedWords.length
    ? (foundWords.length / placedWords.length) * 100
    : 0;

  if (progressBarElement) {
    progressBarElement.style.width = `${percentage}%`;
  }

  if (progressTextElement) {
    progressTextElement.textContent = `${foundWords.length} dari ${placedWords.length} kata ditemukan`;
  }
}

function updateDifficultyInfo() {
  const level = getCurrentLevel();

  if (difficultyInfoElement) {
    difficultyInfoElement.textContent =
      `Papan ${level.size} × ${level.size} · ` +
      `${level.wordCount} kata · ` +
      `${Math.floor(level.time / 60)} menit`;
  }
}

/* ---------- MEMBUAT PAPAN ---------- */

function createEmptyBoard(size) {
  return Array.from({ length: size }, () => Array(size).fill(""));
}

function canPlaceWord(word, row, col, direction) {
  const [rowStep, colStep] = direction;

  for (let i = 0; i < word.length; i++) {
    const newRow = row + i * rowStep;
    const newCol = col + i * colStep;

    if (
      newRow < 0 ||
      newRow >= boardSize ||
      newCol < 0 ||
      newCol >= boardSize
    ) {
      return false;
    }

    const existingLetter = board[newRow][newCol];

    if (existingLetter !== "" && existingLetter !== word[i]) {
      return false;
    }
  }

  return true;
}

function placeWord(word) {
  const directions = shuffleArray(DIRECTIONS);

  for (let attempt = 0; attempt < 1000; attempt++) {
    const row = Math.floor(Math.random() * boardSize);
    const col = Math.floor(Math.random() * boardSize);
    const direction = directions[Math.floor(Math.random() * directions.length)];

    if (!canPlaceWord(word, row, col, direction)) {
      continue;
    }

    const cells = [];

    for (let i = 0; i < word.length; i++) {
      const newRow = row + i * direction[0];
      const newCol = col + i * direction[1];

      board[newRow][newCol] = word[i];

      cells.push({
        row: newRow,
        col: newCol,
      });
    }

    placedWords.push({
      word,
      cells,
    });

    return true;
  }

  return false;
}

function generateBoard() {
  const level = getCurrentLevel();

  boardSize = level.size;
  placedWords = [];
  board = createEmptyBoard(boardSize);

  const words = getWordsForLevel();

  for (const word of words) {
    if (!placeWord(word)) {
      console.warn("Kata tidak berhasil ditempatkan:", word);
    }
  }

  /* Isi kotak kosong dengan huruf acak */
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  for (let row = 0; row < boardSize; row++) {
    for (let col = 0; col < boardSize; col++) {
      if (board[row][col] === "") {
        board[row][col] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }
}

/* ---------- MENAMPILKAN PAPAN ---------- */

function renderBoard() {
  gridElement.innerHTML = "";

  gridElement.style.gridTemplateColumns = `repeat(${boardSize}, minmax(0, 1fr))`;

  gridElement.style.gridTemplateRows = `repeat(${boardSize}, minmax(0, 1fr))`;

  gridElement.classList.add("letter-grid");

  for (let row = 0; row < boardSize; row++) {
    for (let col = 0; col < boardSize; col++) {
      const cell = document.createElement("button");

      cell.type = "button";
      cell.className = "letter-cell";
      cell.textContent = board[row][col];
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.setAttribute(
        "aria-label",
        `Baris ${row + 1}, kolom ${col + 1}, huruf ${board[row][col]}`,
      );

      cell.draggable = false;

      gridElement.appendChild(cell);
    }
  }

  updateCellStyles();
}

function renderWordList() {
  wordListElement.innerHTML = "";

  placedWords.forEach((entry) => {
    const item = document.createElement("div");

    item.className = "word-item";
    item.dataset.word = entry.word;
    item.textContent = entry.word;

    if (foundWords.includes(entry.word)) {
      item.classList.add("found");
    }

    wordListElement.appendChild(item);
  });
}

function updateCellStyles() {
  const cells = gridElement.querySelectorAll(".letter-cell");

  cells.forEach((cell) => {
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    const key = getCellKey(row, col);

    cell.classList.remove("selected", "selecting", "found", "hint", "hinted");

    const isSelected = selectedCells.some(
      (position) => position.row === row && position.col === col,
    );

    if (isSelected) {
      cell.classList.add("selecting");
    }

    const isFound = placedWords.some(
      (entry) =>
        foundWords.includes(entry.word) &&
        entry.cells.some(
          (position) => position.row === row && position.col === col,
        ),
    );

    if (isFound) {
      cell.classList.add("found");
    }

    if (hintedCells.includes(key)) {
      cell.classList.add("hinted");
    }
  });
}

/* ---------- MEMILIH KATA ---------- */

function getCellFromPointer(x, y) {
  const element = document.elementFromPoint(x, y);

  if (!element) {
    return null;
  }

  const cell = element.closest(".letter-cell");

  if (!cell || !gridElement.contains(cell)) {
    return null;
  }

  return {
    row: Number(cell.dataset.row),
    col: Number(cell.dataset.col),
  };
}

function getLineCells(start, end) {
  if (!start || !end) {
    return [];
  }

  const rowDifference = end.row - start.row;
  const colDifference = end.col - start.col;

  const steps = Math.max(Math.abs(rowDifference), Math.abs(colDifference));

  if (steps === 0) {
    return [start];
  }

  /* Hanya horizontal, vertikal, atau diagonal */
  if (
    rowDifference !== 0 &&
    colDifference !== 0 &&
    Math.abs(rowDifference) !== Math.abs(colDifference)
  ) {
    return [];
  }

  const rowStep = Math.sign(rowDifference);
  const colStep = Math.sign(colDifference);

  const result = [];

  for (let i = 0; i <= steps; i++) {
    result.push({
      row: start.row + i * rowStep,
      col: start.col + i * colStep,
    });
  }

  return result;
}

function getSelectedWord(cells) {
  return cells.map((position) => board[position.row][position.col]).join("");
}

function clearSelection() {
  selectedCells = [];
  pointerStartCell = null;
  isSelecting = false;

  updateCellStyles();
}

function checkSelectedWord() {
  if (selectedCells.length < 2) {
    clearSelection();
    return;
  }

  const selectedWord = getSelectedWord(selectedCells);
  const reversedWord = selectedWord.split("").reverse().join("");

  const match = placedWords.find(
    (entry) =>
      !foundWords.includes(entry.word) &&
      (entry.word === selectedWord || entry.word === reversedWord),
  );

  if (match) {
    foundWords.push(match.word);

    hintedCells = [];

    renderWordList();
    updateScore();
    updateCellStyles();

    if (foundWords.length === placedWords.length) {
      finishGame(true);
      return;
    }

    messageElement.textContent = `Bagus! Kamu menemukan kata ${match.word}!`;

    clearSelection();
  } else {
    messageElement.textContent = "Belum cocok. Coba cari kata lainnya!";

    clearSelection();
  }
}

/* ---------- EVENT MOUSE DAN TOUCH ---------- */

gridElement.addEventListener("pointerdown", (event) => {
  if (!gameStarted || gameOver) {
    return;
  }

  const cell = event.target.closest(".letter-cell");

  if (!cell) {
    return;
  }

  event.preventDefault();

  pointerStartCell = {
    row: Number(cell.dataset.row),
    col: Number(cell.dataset.col),
  };

  selectedCells = [pointerStartCell];
  isSelecting = true;

  updateCellStyles();
});

document.addEventListener("pointermove", (event) => {
  if (!gameStarted || gameOver || !isSelecting) {
    return;
  }

  const currentCell = getCellFromPointer(event.clientX, event.clientY);

  if (!currentCell) {
    return;
  }

  selectedCells = getLineCells(pointerStartCell, currentCell);

  updateCellStyles();
});

document.addEventListener("pointerup", () => {
  if (!isSelecting) {
    return;
  }

  if (!gameStarted || gameOver) {
    clearSelection();
    return;
  }

  isSelecting = false;
  checkSelectedWord();
});

/* ---------- TIMER ---------- */

function startTimer() {
  clearInterval(timerInterval);

  timerElement.textContent = formatTime(timeLeft);

  timerInterval = setInterval(() => {
    if (!gameStarted || gameOver) {
      clearInterval(timerInterval);
      return;
    }

    timeLeft--;

    if (timeLeft < 0) {
      timeLeft = 0;
    }

    timerElement.textContent = formatTime(timeLeft);

    if (timeLeft <= 0) {
      finishGame(false);
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

/* ---------- PETUNJUK ---------- */

function showHint() {
  if (!gameStarted || gameOver) {
    messageElement.textContent = "Tekan Mulai Permainan terlebih dahulu!";
    return;
  }

  if (hintsUsed >= maxHints) {
    messageElement.textContent = "Kesempatan petunjuk sudah habis!";
    return;
  }

  const remainingWords = placedWords.filter(
    (entry) => !foundWords.includes(entry.word),
  );

  if (remainingWords.length === 0) {
    return;
  }

  const chosenWord =
    remainingWords[Math.floor(Math.random() * remainingWords.length)];

  const firstCell = chosenWord.cells[0];

  hintedCells = [getCellKey(firstCell.row, firstCell.col)];

  hintsUsed++;

  updateCellStyles();

  hintButton.textContent = `💡 Petunjuk (${maxHints - hintsUsed} tersisa)`;

  messageElement.textContent =
    "Cari kata yang belum ditemukan. Salah satu huruf awalnya sudah disorot!";

  if (hintsUsed >= maxHints) {
    hintButton.disabled = true;
  }
}

/* ---------- AKHIR PERMAINAN ---------- */

function finishGame(won) {
  if (gameOver) {
    return;
  }

  gameOver = true;
  gameStarted = false;

  stopTimer();
  clearSelection();

  const resultModal = document.getElementById("resultModal");
  const resultIcon = document.getElementById("resultIcon");
  const resultTitle = document.getElementById("resultTitle");
  const resultMessage = document.getElementById("resultMessage");
  const finalScore = document.getElementById("finalScore");
  const finalProgress = document.getElementById("finalProgress");

  // Jika semua kata ditemukan, skor akhir adalah 100
  if (won) {
    score = 100;

    resultIcon.textContent = "🏆";
    resultTitle.textContent = "Luar Biasa!";
    resultMessage.textContent =
      "Kamu berhasil menemukan semua kata! Pertahankan kemampuanmu!";
  } else {
    resultIcon.textContent = "⏰";
    resultTitle.textContent = "Waktu Habis!";

    if (foundWords.length === 0) {
      resultMessage.textContent =
        "Belum ada kata yang ditemukan. Jangan menyerah, coba lagi!";
    } else if (foundWords.length < placedWords.length) {
      resultMessage.textContent =
        "Waktu permainan sudah habis. Bagus, kamu sudah berusaha! Coba lagi untuk mendapatkan skor lebih tinggi.";
    } else {
      resultMessage.textContent =
        "Permainan selesai. Terima kasih sudah bermain!";
    }
  }

  // Tampilkan skor dan progres akhir
  if (scoreElement) {
    scoreElement.textContent = score;
  }

  finalScore.textContent = score;

  finalProgress.textContent = `${foundWords.length} dari ${placedWords.length} kata ditemukan`;

  // Perbarui tombol dan tampilkan layar hasil
  startGameButton.textContent = "Permainan Selesai";
  startGameButton.disabled = true;

  hintButton.disabled = true;

  resultModal.hidden = false;
}

/* ---------- MEMULAI PERMAINAN ---------- */

function startGame() {
  if (gameStarted || gameOver) {
    return;
  }

  gameStarted = true;

  // Aktifkan papan permainan
  gridElement.classList.remove("game-not-started");

  // Nonaktifkan pilihan level selama permainan
  difficultyElement.disabled = true;

  // Perbarui tombol mulai
  startGameButton.textContent = "🎮 Permainan Berlangsung";
  startGameButton.disabled = true;

  // Tampilkan pesan
  messageElement.textContent = "Ayo temukan semua kata! Semangat!";

  // Mulai timer
  startTimer();
}

/* ---------- RESET DAN PERMAINAN BARU ---------- */

function newGame() {
  stopTimer();

  gameStarted = false;
  gameOver = false;
  isSelecting = false;

  score = 0;
  hintsUsed = 0;
  foundWords = [];
  selectedCells = [];
  hintedCells = [];
  pointerStartCell = null;

  const level = getCurrentLevel();

  timeLeft = level.time;

  updateDifficultyInfo();

  generateBoard();
  renderBoard();
  renderWordList();
  updateScore();

  timerElement.textContent = formatTime(timeLeft);

  messageElement.textContent = "Pilih level, lalu tekan Mulai Permainan!";

  startGameButton.textContent = "▶ Mulai Permainan";
  startGameButton.disabled = false;

  difficultyElement.disabled = false;

  hintButton.disabled = false;
  hintButton.textContent = `💡 Petunjuk (${maxHints} tersisa)`;

  /* Papan ditampilkan, tetapi belum bisa dimainkan */
  gridElement.classList.add("game-not-started");

  startGameButton.textContent = "▶ Mulai Permainan";
  startGameButton.disabled = false;

  difficultyElement.disabled = false;
}

/* ---------- EVENT TOMBOL ---------- */

startGameButton.addEventListener("click", startGame);

if (newGameButton) {
  newGameButton.addEventListener("click", newGame);
}

if (resetButton) {
  resetButton.addEventListener("click", newGame);
}

if (hintButton) {
  hintButton.addEventListener("click", showHint);
}

difficultyElement.addEventListener("change", newGame);

/* ---------- JALANKAN SAAT WEBSITE DIBUKA ---------- */

newGame();

/* ---------- PERBAIKAN TOMBOL HASIL ---------- */

const resultModalElement = document.getElementById("resultModal");
const playAgainButton = document.getElementById("playAgainBtn");
const backToGameButton = document.getElementById("backToGameBtn");

// Tombol Main Lagi
if (playAgainButton) {
  playAgainButton.onclick = function (event) {
    event.preventDefault();
    event.stopPropagation();

    if (resultModalElement) {
      resultModalElement.hidden = true;
    }

    newGame();
  };
}

// Tombol Kembali ke Game
if (backToGameButton) {
  backToGameButton.onclick = function (event) {
    event.preventDefault();
    event.stopPropagation();

    if (resultModalElement) {
      resultModalElement.hidden = true;
    }
  };
}
