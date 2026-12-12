
/* ==========================================
   WORD HUNT GH
   Core Game Engine - Version 1.0
========================================== */

const Game = {
  level: 1,
  coins: 100,
  score: 0,
  foundWords: [],
  selectedCells: [],
  isSelecting: false,
  board: [],
  currentWords: [],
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
  },

  loadProgress() {
    try {
      const saved = JSON.parse(
        localStorage.getItem("wordHuntGH")
      );

      if (saved) {
        this.level = Math.max(1, Number(saved.level) || 1);
        this.coins = Math.max(0, Number(saved.coins) || 0);
        this.score = Math.max(0, Number(saved.score) || 0);
      }
    } catch (error) {
      console.warn("Could not load saved progress.");
    }
  },

  saveProgress() {
    localStorage.setItem(
      "wordHuntGH",
      JSON.stringify({
        level: this.level,
        coins: this.coins,
        score: this.score
      })
    );
  },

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
      ?.addEventListener("click", () => this.startGame());

    document.getElementById("dailyButton")
      ?.addEventListener("click", () => this.startGame());
  },

  getLevelData() {
    return this.levels[
      (this.level - 1) % this.levels.length
    ];
  },

  updateHome() {
    const coins = document.getElementById("coins");
    const level = document.getElementById("level");
    const progress = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");

    if (coins) coins.textContent = this.coins;

    if (level) {
      level.textContent = String(this.level).padStart(2, "0");
    }

    if (progress) {
      progress.style.width = "0%";
    }

    if (progressText) {
      progressText.textContent = "0 / 5 WORDS";
    }
  },

  startGame() {
    this.foundWords = [];
    this.selectedCells = [];
    this.currentWords = [...this.getLevelData().words];

    this.generateBoard();
    this.renderGame();
  },

  generateBoard() {
    const size = this.gridSize;

    this.board = Array.from(
      { length: size },
      () => Array(size).fill("")
    );

    const placements = [
      { word: this.currentWords[0], row: 0, col: 0 },
      { word: this.currentWords[1], row: 2, col: 0 },
      { word: this.currentWords[2], row: 4, col: 0 },
      { word: this.currentWords[3], row: 6, col: 0 },
      { word: this.currentWords[4], row: 8, col: 0 }
    ];

    placements.forEach(({ word, row, col }) => {
      [...word].forEach((letter, index) => {
        if (col + index < size) {
          this.board[row][col + index] = letter;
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

  renderGame() {
    document.querySelector(".home-screen").style.display = "none";

    const oldGame = document.getElementById("gameScreen");
    if (oldGame) oldGame.remove();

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
          <strong id="foundCount">0 / 5</strong>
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

    document.querySelector(".app-shell")
      .appendChild(screen);

    document.getElementById("backButton")
      .addEventListener("click", () => this.exitGame());

    document.getElementById("hintButton")
      .addEventListener("click", () => this.useHint());

    document.getElementById("shuffleButton")
      .addEventListener("click", () => this.shuffleBoard());

    this.renderWordList();
    this.renderBoard();
  },

  renderWordList() {
    const list = document.getElementById("wordList");

    list.innerHTML = this.currentWords.map(word => `
      <span class="word-chip ${this.foundWords.includes(word) ? "found" : ""}"
        data-word="${word}">
        ${this.foundWords.includes(word) ? "✓" : "○"}
        ${word}
      </span>
    `).join("");
  },

  renderBoard() {
    const board = document.getElementById("letterBoard");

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

        cell.addEventListener("pointerdown", event => {
          event.preventDefault();
          this.beginSelection(rowIndex, colIndex);
        });

        cell.addEventListener("pointerenter", () => {
          if (this.isSelecting) {
            this.extendSelection(rowIndex, colIndex);
          }
        });

        board.appendChild(cell);
      });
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

    const stop = () => {
      if (this.isSelecting) this.finishSelection();
    };

    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  },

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

    if (rowDiff !== 0 && colDiff !== 0 &&
        Math.abs(rowDiff) !== Math.abs(colDiff)) {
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

      if (cell) cell.classList.add("selected");
    });
  },

  finishSelection() {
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

        cell?.classList.add("found-cell");
      });

      this.updateGame();
      this.saveProgress();

      if (this.foundWords.length === this.currentWords.length) {
        this.completeLevel();
      } else {
        this.message(`Excellent! ${match} found. +10 coins!`);
      }
    } else {
      this.showSelection();
      setTimeout(() => {
        document.querySelectorAll(".letter-cell.selected")
          .forEach(cell => cell.classList.remove("selected"));
      }, 200);
    }

    this.selectedCells = [];
  },

  updateGame() {
    document.getElementById("gameScore").textContent = this.score;

    document.getElementById("foundCount").textContent =
      `${this.foundWords.length} / ${this.currentWords.length}`;

    document.querySelector(".game-coins").textContent =
      `✦ ${this.coins}`;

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
    document.getElementById("gameMessage").textContent = text;
  },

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

    this.message(`Hint: Look for a word starting with ${word[0]}.`);
    document.querySelector(".game-coins").textContent =
      `✦ ${this.coins}`;
  },

  shuffleBoard() {
    this.message("Your board has been refreshed.");
    this.generateBoard();
    this.renderBoard();

    this.foundWords = [];
    this.renderWordList();

    document.getElementById("foundCount").textContent = "0 / 5";
  },

  completeLevel() {
    this.message("Amazing! All words discovered!");

    this.level++;
    this.coins += 50;
    this.score += 250;

    this.saveProgress();
    this.updateHome();

    const button = document.getElementById("hintButton");
    button.textContent = "LEVEL COMPLETE!";

    setTimeout(() => {
      const next = confirm(
        "Congratulations! You completed the level!\n\n" +
        "You earned 50 bonus coins.\n\nPlay the next level?"
      );

      if (next) {
        this.startGame();
      } else {
        this.exitGame();
      }
    }, 400);
  },

  exitGame() {
    const screen = document.getElementById("gameScreen");
    if (screen) screen.remove();

    document.querySelector(".home-screen").style.display = "";
    document.querySelector(".bottom-nav").style.display = "flex";

    this.updateHome();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Game.init();
});

