
/* ==========================================
   WORD HUNT GH
   Core Game Engine - Version 2.0
   Level Progression + Saved Progress
========================================== */

const Game = {
  level: 1,
  unlockedLevel: 1,
  coins: 100,
  score: 0,

  foundWords: [],
  selectedCells: [],
  isSelecting: false,
  isLevelCompleting: false,

  board: [],
  currentWords: [],
  completedLevels: [],
  levelProgress: {},

  gridSize: 9,

  levels: [
    {
      name: "Discover Ghana",
      words: ["GHANA", "ACCRA", "TEMA", "KUMASI", "CAPE"]
    },
    {
      name: "Ghana Explorer",
      words: ["VOLTA", "TAMALE", "HO", "SUNYANI", "WA"]
    },
    {
      name: "Football Fever",
      words: ["GOAL", "KICK", "TEAM", "BALL", "MATCH"]
    },
    {
      name: "Brain Power",
      words: ["THINK", "SMART", "LEARN", "IDEA", "BRAIN"]
    }
  ],

  init() {
    this.loadProgress();
    this.updateHome();
    this.setDate();
    this.bindHomeButtons();

    window.addEventListener("pointerup", () => {
      if (this.isSelecting) this.finishSelection();
    });

    window.addEventListener("pointercancel", () => {
      if (this.isSelecting) this.finishSelection();
    });
  },

  /* ==========================================
     SAVE AND LOAD
  ========================================== */

  loadProgress() {
    try {
      const saved = JSON.parse(
        localStorage.getItem("wordHuntGH")
      );

      if (!saved) return;

      this.level = Math.max(1, Number(saved.level) || 1);

      this.unlockedLevel = Math.max(
        1,
        Number(saved.unlockedLevel) || this.level
      );

      this.unlockedLevel = Math.max(
        this.unlockedLevel,
        this.level
      );

      this.coins = Math.max(0, Number(saved.coins) || 0);
      this.score = Math.max(0, Number(saved.score) || 0);

      this.completedLevels = Array.isArray(saved.completedLevels)
        ? saved.completedLevels.filter(
            n => Number.isInteger(n) && n >= 1
          )
        : [];

      this.levelProgress =
        saved.levelProgress &&
        typeof saved.levelProgress === "object"
          ? saved.levelProgress
          : {};

    } catch (error) {
      console.warn("Could not load saved progress.", error);
    }
  },

  saveProgress() {
    try {
      this.levelProgress[this.level] = [...this.foundWords];

      localStorage.setItem(
        "wordHuntGH",
        JSON.stringify({
          level: this.level,
          unlockedLevel: this.unlockedLevel,
          coins: this.coins,
          score: this.score,
          completedLevels: this.completedLevels,
          levelProgress: this.levelProgress
        })
      );
    } catch (error) {
      console.warn("Could not save game progress.", error);
    }
  },

  /* ==========================================
     HOME SCREEN
  ========================================== */

  setDate() {
    const dateElement = document.getElementById("dailyDate");

    if (dateElement) {
      dateElement.textContent =
        new Date().toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric"
        }).toUpperCase();
    }
  },

  bindHomeButtons() {
    document.getElementById("playButton")
      ?.addEventListener("click", () => {
        this.startGame(this.unlockedLevel);
      });

    document.getElementById("dailyButton")
      ?.addEventListener("click", () => {
        this.startGame(this.unlockedLevel);
      });

    // Add a level selection button to the home screen.
    const playButton = document.getElementById("playButton");

    if (playButton && !document.getElementById("levelsButton")) {
      const levelsButton = document.createElement("button");

      levelsButton.id = "levelsButton";
      levelsButton.textContent = "▦  SELECT LEVEL";

      levelsButton.style.cssText = `
        display:block;
        width:100%;
        max-width:320px;
        margin:12px auto;
        padding:14px;
        border:1px solid #e6e8f0;
        border-radius:14px;
        background:white;
        color:#6558e8;
        font-size:13px;
        font-weight:800;
        cursor:pointer;
      `;

      playButton.insertAdjacentElement("afterend", levelsButton);

      levelsButton.addEventListener("click", () => {
        this.showLevelPicker();
      });
    }
  },

  getLevelData(levelNumber = this.level) {
    return this.levels[
      (levelNumber - 1) % this.levels.length
    ];
  },

  updateHome() {
    const coins = document.getElementById("coins");
    const level = document.getElementById("level");
    const progress = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");

    if (coins) coins.textContent = this.coins;

    if (level) {
      level.textContent = String(this.unlockedLevel).padStart(2, "0");
    }

    const words = this.getLevelData(this.unlockedLevel).words;
    const savedWords = this.completedLevels.includes(this.unlockedLevel)
      ? words
      : (this.levelProgress[this.unlockedLevel] || []);

    const percentage = savedWords.length / words.length * 100;

    if (progress) {
      progress.style.width = `${percentage}%`;
    }

    if (progressText) {
      progressText.textContent =
        `${savedWords.length} / ${words.length} WORDS`;
    }
  },

  /* ==========================================
     LEVEL SELECTION
  ========================================== */

  showLevelPicker() {
    const existing = document.getElementById("levelPicker");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "levelPicker";

    overlay.style.cssText = `
      position:fixed;
      inset:0;
      z-index:9999;
      background:rgba(15,18,35,.75);
      display:flex;
      align-items:center;
      justify-content:center;
      padding:20px;
    `;

    let levelButtons = "";

    for (let i = 1; i <= this.unlockedLevel; i++) {
      const completed = this.completedLevels.includes(i);
      const data = this.getLevelData(i);

      levelButtons += `
        <button
          data-level="${i}"
          style="
            width:100%;
            padding:15px;
            margin-bottom:10px;
            border:1px solid #e8eaf2;
            border-radius:14px;
            background:${completed ? "#e9fff2" : "#f7f8fc"};
            color:#20243a;
            text-align:left;
            cursor:pointer;
            display:flex;
            justify-content:space-between;
            align-items:center;
          "
        >
          <span>
            <strong>Level ${String(i).padStart(2, "0")}</strong>
            <br>
            <small>${data.name}</small>
          </span>
          <span>${completed ? "✓ COMPLETED" : "PLAY →"}</span>
        </button>
      `;
    }

    overlay.innerHTML = `
      <div style="
        width:100%;
        max-width:420px;
        max-height:80vh;
        overflow-y:auto;
        padding:22px;
        border-radius:22px;
        background:white;
      ">
        <div style="
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-bottom:20px;
        ">
          <div>
            <h2 style="margin:0;color:#20243a;">Choose a level</h2>
            <small style="color:#9296a7;">
              ${this.unlockedLevel} levels unlocked
            </small>
          </div>

          <button id="closeLevelPicker" style="
            border:0;
            background:#f0f1f6;
            border-radius:50%;
            width:38px;
            height:38px;
            font-size:20px;
            cursor:pointer;
          ">×</button>
        </div>

        ${levelButtons}
      </div>
    `;

    document.querySelector(".app-shell").appendChild(overlay);

    overlay.querySelector("#closeLevelPicker")
      .addEventListener("click", () => overlay.remove());

    overlay.querySelectorAll("[data-level]")
      .forEach(button => {
        button.addEventListener("click", () => {
          const selectedLevel = Number(button.dataset.level);
          overlay.remove();
          this.startGame(selectedLevel);
        });
      });
  },

  /* ==========================================
     START GAME
  ========================================== */

  startGame(levelNumber = this.unlockedLevel) {
    if (levelNumber < 1 || levelNumber > this.unlockedLevel) {
      return;
    }

    this.level = levelNumber;
    this.isSelecting = false;
    this.isLevelCompleting = false;
    this.selectedCells = [];

    this.currentWords = [
      ...this.getLevelData().words
    ];

    // Completed levels can be replayed from the beginning.
    if (this.completedLevels.includes(this.level)) {
      this.foundWords = [];
    } else {
      this.foundWords = [
        ...(this.levelProgress[this.level] || [])
      ].filter(word => this.currentWords.includes(word));
    }

    this.generateBoard();
    this.renderGame();
    this.updateHome();
  },

  /* ==========================================
     BOARD GENERATION
  ========================================== */

  generateBoard() {
    const size = this.gridSize;

    this.board = Array.from(
      { length: size },
      () => Array(size).fill("")
    );

    this.currentWords.forEach((word, index) => {
      const row = index * 2;

      [...word].forEach((letter, col) => {
        if (row < size && col < size) {
          this.board[row][col] = letter;
        }
      });
    });

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    this.board = this.board.map(row =>
      row.map(letter =>
        letter || letters[Math.floor(Math.random() * 26)]
      )
    );
  },

  /* ==========================================
     GAME SCREEN
  ========================================== */

  renderGame() {
    document.querySelector(".home-screen").style.display = "none";

    const oldGame = document.getElementById("gameScreen");
    if (oldGame) oldGame.remove();

    const picker = document.getElementById("levelPicker");
    if (picker) picker.remove();

    document.querySelector(".bottom-nav").style.display = "none";

    const screen = document.createElement("section");

    screen.id = "gameScreen";
    screen.className = "game-screen";

    screen.innerHTML = `
      <div class="game-header">
        <button class="back-button" id="backButton" aria-label="Back">←</button>

        <div>
          <span class="muted-label">WORD HUNT GH</span>
          <h2>Level ${String(this.level).padStart(2, "0")}</h2>
        </div>

        <div class="game-coins">✦ ${this.coins}</div>
      </div>

      <div class="game-intro">
        <span class="game-tag">🇬🇭 ${this.getLevelData().name}</span>
        <h1>Find the hidden words.</h1>
        <p>Select letters in a straight line to discover each word.</p>
      </div>

      <div class="game-score-card">
        <div>
          <small>SCORE</small>
          <strong id="gameScore">${this.score}</strong>
        </div>

        <div>
          <small>FOUND</small>
          <strong id="foundCount">${this.foundWords.length} / ${this.currentWords.length}</strong>
        </div>

        <div>
          <small>REWARD</small>
          <strong>+10 ✦</strong>
        </div>
      </div>

      <div class="word-list" id="wordList"></div>

      <div class="letter-board" id="letterBoard"></div>

      <div class="game-actions">
        <button id="hintButton" class="hint-button">
          ✦ USE HINT (20)
        </button>

        <button id="shuffleButton" class="shuffle-button">
          ↻ NEW VIEW
        </button>
      </div>

      <p class="game-instruction" id="gameMessage" aria-live="polite">
        Find all five hidden words!
      </p>
    `;

    document.querySelector(".app-shell").appendChild(screen);

    document.getElementById("backButton")
      .addEventListener("click", () => this.exitGame());

    document.getElementById("hintButton")
      .addEventListener("click", () => this.useHint());

    document.getElementById("shuffleButton")
      .addEventListener("click", () => this.shuffleBoard());

    this.renderWordList();
    this.renderBoard();
    this.updateGame();

    if (this.foundWords.length === this.currentWords.length) {
      this.completeLevel();
    }
  },

  /* ==========================================
     WORD LIST
  ========================================== */

  renderWordList() {
    const list = document.getElementById("wordList");
    if (!list) return;

    list.innerHTML = this.currentWords.map(word => `
      <span class="word-chip ${this.foundWords.includes(word) ? "found" : ""}"
        data-word="${word}">
        ${this.foundWords.includes(word) ? "✓" : "○"}
        ${word}
      </span>
    `).join("");
  },

  /* ==========================================
     LETTER BOARD
  ========================================== */

  renderBoard() {
    const board = document.getElementById("letterBoard");
    if (!board) return;

    board.innerHTML = "";

    this.board.forEach((row, rowIndex) => {
      row.forEach((letter, colIndex) => {
        const cell = document.createElement("button");

        cell.type = "button";
        cell.className = "letter-cell";
        cell.textContent = letter;
        cell.dataset.row = rowIndex;
        cell.dataset.col = colIndex;
        cell.setAttribute("aria-label", letter);

        board.appendChild(cell);
      });
    });

    // Restore the visual markings for saved words.
    this.currentWords.forEach((word, index) => {
      if (!this.foundWords.includes(word)) return;

      const row = index * 2;

      [...word].forEach((letter, col) => {
        const cell = board.querySelector(
          `.letter-cell[data-row="${row}"][data-col="${col}"]`
        );

        if (cell) cell.classList.add("found-cell");
      });
    });

    board.addEventListener("pointerdown", event => {
      const cell = event.target.closest(".letter-cell");
      if (!cell) return;

      event.preventDefault();

      this.beginSelection(
        Number(cell.dataset.row),
        Number(cell.dataset.col)
      );
    });

    board.addEventListener("pointermove", event => {
      if (!this.isSelecting) return;

      const cell = document.elementFromPoint(
        event.clientX,
        event.clientY
      );

      if (cell?.classList.contains("letter-cell")) {
        this.extendSelection(
          Number(cell.dataset.row),
          Number(cell.dataset.col)
        );
      }
    });
  },

  /* ==========================================
     LETTER SELECTION
  ========================================== */

  beginSelection(row, col) {
    this.isSelecting = true;
    this.selectedCells = [{ row, col }];
    this.showSelection();
  },

  extendSelection(row, col) {
    if (!this.isSelecting) return;

    const start = this.selectedCells[0];

    const rowDiff = row - start.row;
    const colDiff = col - start.col;

    if (rowDiff === 0 && colDiff === 0) return;

    const rowStep = Math.sign(rowDiff);
    const colStep = Math.sign(colDiff);

    if (
      rowDiff !== 0 &&
      colDiff !== 0 &&
      Math.abs(rowDiff) !== Math.abs(colDiff)
    ) {
      return;
    }

    const distance = Math.max(
      Math.abs(rowDiff),
      Math.abs(colDiff)
    );

    const cells = [];

    for (let i = 0; i <= distance; i++) {
      cells.push({
        row: start.row + rowStep * i,
        col: start.col + colStep * i
      });
    }

    this.selectedCells = cells;
    this.showSelection();
  },

  showSelection() {
    document.querySelectorAll(".letter-cell")
      .forEach(cell => cell.classList.remove("selected"));

    this.selectedCells.forEach(({ row, col }) => {
      const cell = document.querySelector(
        `.letter-cell[data-row="${row}"][data-col="${col}"]`
      );

      if (cell && !cell.classList.contains("found-cell")) {
        cell.classList.add("selected");
      }
    });
  },

  finishSelection() {
    if (!this.isSelecting) return;

    this.isSelecting = false;

    const word = this.selectedCells.map(
      ({ row, col }) => this.board[row][col]
    ).join("");

    const reversed = [...word].reverse().join("");

    const match = this.currentWords.find(
      target =>
        (target === word || target === reversed) &&
        !this.foundWords.includes(target)
    );

    if (match) {
      this.foundWords.push(match);

      this.coins += 10;
      this.score += 100;

      this.selectedCells.forEach(({ row, col }) => {
        const cell = document.querySelector(
          `.letter-cell[data-row="${row}"][data-col="${col}"]`
        );

        if (cell) {
          cell.classList.remove("selected");
          cell.classList.add("found-cell");
        }
      });

      this.updateGame();
      this.saveProgress();

      if (this.foundWords.length === this.currentWords.length) {
        this.completeLevel();
      } else {
        this.message(`Excellent! ${match} found. +10 coins!`);
      }
    } else {
      document.querySelectorAll(".letter-cell.selected")
        .forEach(cell => cell.classList.remove("selected"));
    }

    this.selectedCells = [];
  },

  /* ==========================================
     UPDATE GAME INFORMATION
  ========================================== */

  updateGame() {
    const gameScore = document.getElementById("gameScore");
    const foundCount = document.getElementById("foundCount");
    const gameCoins = document.querySelector(".game-coins");

    if (gameScore) gameScore.textContent = this.score;

    if (foundCount) {
      foundCount.textContent =
        `${this.foundWords.length} / ${this.currentWords.length}`;
    }

    if (gameCoins) {
      gameCoins.textContent = `✦ ${this.coins}`;
    }

    this.renderWordList();

    const progress = document.getElementById("progressFill");
    const text = document.getElementById("progressText");

    if (progress) {
      progress.style.width =
        `${this.foundWords.length / this.currentWords.length * 100}%`;
    }

    if (text) {
      text.textContent =
        `${this.foundWords.length} / ${this.currentWords.length} WORDS`;
    }
  },

  message(text) {
    const element = document.getElementById("gameMessage");

    if (element) element.textContent = text;
  },

  /* ==========================================
     HINT
  ========================================== */

  useHint() {
    if (this.coins < 20) {
      this.message("Not enough coins for a hint!");
      return;
    }

    const remaining = this.currentWords.filter(
      word => !this.foundWords.includes(word)
    );

    if (!remaining.length) return;

    const word = remaining[0];

    this.coins -= 20;

    this.saveProgress();
    this.updateGame();

    this.message(
      `Hint: Look for a word starting with ${word[0]}.`
    );
  },

  /* ==========================================
     REFRESH BOARD
  ========================================== */

  shuffleBoard() {
    // Refresh the random letters without losing found words.
    this.generateBoard();
    this.renderBoard();
    this.updateGame();

    this.message("Your board has been refreshed. Keep going!");
  },

  /* ==========================================
     LEVEL COMPLETION
  ========================================== */

  completeLevel() {
    if (this.isLevelCompleting) return;

    this.isLevelCompleting = true;

    const isFirstCompletion =
      !this.completedLevels.includes(this.level);

    if (isFirstCompletion) {
      this.completedLevels.push(this.level);

      this.unlockedLevel = Math.max(
        this.unlockedLevel,
        this.level + 1
      );

      this.coins += 50;
      this.score += 250;
    }

    delete this.levelProgress[this.level];

    this.saveProgress();
    this.updateHome();
    this.updateGame();

    this.message(
      isFirstCompletion
        ? "Amazing! Level complete! You earned 50 bonus coins!"
        : "Amazing! You completed this level again!"
    );

    const button = document.getElementById("hintButton");

    if (button) {
      button.textContent = "LEVEL COMPLETE!";
      button.disabled = true;
    }

    setTimeout(() => {
      const next = confirm(
        "Congratulations! You completed Level " + this.level + "!\n\n" +
        (isFirstCompletion
          ? "You earned 50 bonus coins!\n\n"
          : "") +
        "Play the next level?"
      );

      if (next) {
        this.startGame(this.level + 1);
      } else {
        this.level = this.unlockedLevel;
        this.exitGame();
      }
    }, 500);
  },

  /* ==========================================
     EXIT GAME
  ========================================== */

  exitGame() {
    this.saveProgress();

    const screen = document.getElementById("gameScreen");
    if (screen) screen.remove();

    const picker = document.getElementById("levelPicker");
    if (picker) picker.remove();

    document.querySelector(".home-screen").style.display = "";
    document.querySelector(".bottom-nav").style.display = "flex";

    this.updateHome();
  }
};

/* ==========================================
   START APPLICATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  Game.init();
});
