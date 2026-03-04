const colors = ["red", "yellow", "blue", "green"];

let sequence = [];
let playerIndex = 0;

let acceptingInput = false;
let gameRunning = false;

let difficulty = null;
let lives = 0;
let difficultyMenuOpen = false;

let difficultyKey = null;

const leaderboardEl = document.getElementById("leaderboard");
const lbRowsEl = document.getElementById("lbRows");
const lbSelectedEl = document.getElementById("lbSelected");

const BEST_KEY = "leaderboardsByDifficulty";
const LEADERBOARD_SIZE = 10; // keep top 10 scores per difficulty

// buttons
const startBtn = document.getElementById("start");
const easyBtn = document.getElementById("easy");
const mediumBtn = document.getElementById("medium");
const hardBtn = document.getElementById("hard");
const extremeBtn = document.getElementById("extreme");
const heartsEl = document.getElementById("hearts");
const restartButton = document.getElementById("restartButton");
const container = document.getElementById("container");
const restartbtn1 = document.getElementById("restartbtn");
const quitbtn = document.getElementById("quitbtn");
const buttonsContainer = document.getElementById("buttons");

window.addEventListener("load", function () {
  startBtn.classList.add("startbtns");
  const game = document.getElementById("game");

  setTimeout(() => {
    game.classList.add("show");
  }, 100);
});

function renderHearts() {
  if (!difficulty || difficulty.attempts === 0) {
    heartsEl.textContent = "";
    return;
  }
  heartsEl.textContent = "❤️".repeat(lives);
}

// all difficulty buttons
const difficultyButtons = [...document.querySelectorAll('.difficulty')];
console.log(difficultyButtons);
// pads
const pads = Object.fromEntries(
  colors.map((c) => [c, document.querySelector("." + c)]),
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 25% faster helper
const faster25 = (cfg) => ({
  ...cfg,
  flashOn: Math.round(cfg.flashOn * 0.75),
  betweenFlashes: Math.round(cfg.betweenFlashes * 0.75),
  startDelay: Math.round(cfg.startDelay * 0.75),
});

// ---- Difficulty settings ----
const DIFFICULTIES = {
  easy: {
    name: "🐌",
    attempts: 4,
    flashOn: 250,
    betweenFlashes: 250,
    startDelay: 100,
  },
};

DIFFICULTIES.medium = {
  ...faster25(DIFFICULTIES.easy),
  name: "🐇",
  attempts: 3,
};
// Derived difficulties
DIFFICULTIES.hard = {
  ...faster25(DIFFICULTIES.medium),
  name: "🦌",
  attempts: 2,
};

DIFFICULTIES.extreme = {
  ...faster25(DIFFICULTIES.hard),
  name: "🐆",
  attempts: 0, // no lives
};

// Prevent 4 identical colors in a row
function pickNextColor() {
  const n = sequence.length;

  if (n >= 3) {
    const a = sequence[n - 1];
    const b = sequence[n - 2];
    const c = sequence[n - 3];

    if (a === b && b === c) {
      const options = colors.filter((col) => col !== a);
      return options[Math.floor(Math.random() * options.length)];
    }
  }

  return colors[Math.floor(Math.random() * colors.length)];
}

function setDifficulty(key) {
  difficultyKey = key;
  difficulty = DIFFICULTIES[key];
  lives = difficulty.attempts;
  difficultyButtons.forEach((btn) => btn.classList.remove("selected"));
  document.getElementById(key).classList.add("selected");
  restartButton.classList.remove("hidden");
  restartButton.classList.add("shows");
  renderHearts();
  restartButton.addEventListener("click", () => {
    setTimeout(() => {
      gameOver();
    }, 300);
  });
  updateStartText();

  dimAll();
  setTimeout(() => {
    startGame();
  }, 300);
}
// Difficulty selection
easyBtn.addEventListener("click", () => {
  difficultyButtons.forEach((btn) => {
    btn.style.display = "";
    btn.classList.add("hidden");
  });
  hideLeaderboard();
  setDifficulty("easy");
});
mediumBtn.addEventListener("click", () => {
  difficultyButtons.forEach((btn) => {
    btn.style.display = "";
    btn.classList.add("hidden");
  });
  hideLeaderboard();
  setDifficulty("medium");
});
hardBtn.addEventListener("click", () => {
  difficultyButtons.forEach((btn) => {
    btn.style.display = "";
    btn.classList.add("hidden");
  });
  hideLeaderboard();
  setDifficulty("hard");
});
extremeBtn.addEventListener("click", () => {
  difficultyButtons.forEach((btn) => {
    btn.style.display = "";
    btn.classList.add("hidden");
  });
  hideLeaderboard();
  setDifficulty("extreme");
});

// Pad clicks
colors.forEach((color) => {
  pads[color].addEventListener("click", () => handlePlayerClick(color));
});

// Start
startBtn.addEventListener("click", () => {
  if (!difficultyMenuOpen) {
    startBtn.classList.remove("startBtns");

    setTimeout(() => {
      difficultyButtons.forEach((btn) => {
        btn.classList.remove("hidden");

        // trigger the fade-in transition
        requestAnimationFrame(() => {
          btn.classList.add("show");
        });
      });
    }, 300);

  difficultyMenuOpen = true;
  setTimeout(()=>{startBtn.classList.add("hidden");},300)
    
    return;
  }

  if (!difficulty) return;
  hideLeaderboard();
});

function startGame() {
  sequence = [];
  playerIndex = 0;
  acceptingInput = false;
  gameRunning = true;
  lives = difficulty.attempts;
  renderHearts();
  updateStartText();

  startBtn.style.display = "none";
  difficultyButtons.forEach((btn) => (btn.style.display = "none"));

  nextRound();
}

function updateStartText() {
  if (!difficulty) {
    startBtn.textContent = "Start";
    return;
  }
  if (difficulty.attempts === 0) {
    startBtn.textContent = "Start  🐆 Mode";
    return;
  }
  if (difficulty.attempts === 2) {
    startBtn.textContent = "Start 🦌 Mode";
    return;
  }
  if (difficulty.attempts === 4) {
    startBtn.textContent = "Start 🐌 Mode";
    return;
  } else {
    startBtn.textContent = "Start 🐇 Mode";
  }
}

async function nextRound() {
  if (!gameRunning) return;

  acceptingInput = false;
  playerIndex = 0;

  sequence.push(pickNextColor());
  await playSequence(sequence);

  acceptingInput = true;
}

async function playSequence(seq) {
  // ensure user can't click while sequence is playing
  acceptingInput = false;

  dimAll(true);
  await sleep(difficulty.startDelay);

  for (const color of seq) {
    await flash(color);
    await sleep(difficulty.betweenFlashes);
  }

  dimAll(false);
}

async function flash(color) {
  const el = pads[color];
  if (!el) return;

  el.classList.add("active");
  await sleep(difficulty.flashOn);
  el.classList.remove("active");
}

function dimAll(dim) {
  colors.forEach((c) => pads[c].classList.toggle("dim", dim));
}

async function handlePlayerClick(color) {
  if (!gameRunning || !acceptingInput) return;

  // lock to prevent spam / queued clicks while flashing
  acceptingInput = false;

  await flash(color);

  // Correct
  if (color === sequence[playerIndex]) {
    playerIndex++;

    // round complete
    if (playerIndex === sequence.length) {
      await sleep(650);
      nextRound();
      return;
    }

    // allow next click in current round
    acceptingInput = true;
    return;
  }

  // Wrong click
  if (difficulty.attempts === 0) {
    return gameOver();
  }

  lives--;
  renderHearts();
  updateStartText();

  if (lives > 0) {
    // ✅ FIX: restart input position for retry
    playerIndex = 0;

    alert(`Wrong! Lives left: ${lives}`);
    await sleep(200);

    await playSequence(sequence);

    // allow retry from start of sequence
    acceptingInput = true;
  } else {
    gameOver();
  }
}

function gameOver() {
  // stop gameplay
  gameRunning = false;
  acceptingInput = false;
  // ✅ save ranked score properly
  if (difficultyKey) {
    const score = Math.max(0, sequence.length - 1);
    addScoreToLeaderboard(difficultyKey, score);
  }
  restartButton.classList.remove("shows");
  restartButton.classList.add("hidden");
  // hide leaderboard (only visible on difficulty menu)
  restartbtn1.classList.remove("hidden");
  restartbtn1.classList.add("shows");
  quitbtn.classList.remove("hidden");
  quitbtn.classList.add("shows");
  buttonsContainer.classList.remove("hidden");
  showLeaderboard(difficultyKey);
  container.classList.add("hidden");

  // reset difficulty + UI selection

  // reset menu flow
  difficultyMenuOpen = false;

  // reset hearts

  lives = 0;
  renderHearts();

  // hide difficulty buttons again
  difficultyButtons.forEach((btn) => {
    btn.style.display = "";
    btn.classList.remove("hidden");
    btn.classList.add("show");
  });

  // clear board visuals
  dimAll(false);
  colors.forEach((c) => pads[c].classList.remove("active"));

  // reset game data
  playerIndex = 0;
  sequence = [];

  updateStartText();
}

restartbtn1.addEventListener("click", () => {
  for (let i = 0; i < difficultyButtons.length; i++) {
    if (difficultyButtons[i].classList.contains("selected")) {
      var buttonId = difficultyButtons[i].id;
    }
  }
  setTimeout(() => {buttonsContainer.classList.add("hidden");},300);
  setTimeout(() => {
    difficultyButtons.forEach((btn) => (btn.style.display = "none"));
  }, 200);
  setTimeout(() => {
    hideLeaderboard();
    container.classList.remove("hidden");
  }, 200);
  setTimeout(() => {
    setDifficulty(buttonId);
  }, 650);
});

quitbtn.addEventListener("click", () => {
  setTimeout(()=>{buttonsContainer.classList.add('hidden');},300);

  setTimeout(() => {
    hideLeaderboard();
  }, 400);
  setTimeout(() => {
    container.classList.remove("hidden");
  }, 500);

  difficultyButtons.forEach((btn) => {
    btn.style.display = "";
    btn.classList.remove("hidden");
    btn.classList.add("show");
  });
  difficultyButtons.forEach((btn) => btn.classList.remove("selected"));
});

function getLeaderboards() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || {};
  } catch {
    return {};
  }
}

function setLeaderboards(data) {
  localStorage.setItem(BEST_KEY, JSON.stringify(data));
}

function addScoreToLeaderboard(key, score) {
  const data = getLeaderboards();
  const arr = Array.isArray(data[key]) ? data[key] : [];

  arr.push(score);
  arr.sort((a, b) => b - a);

  data[key] = arr.slice(0, LEADERBOARD_SIZE);
  setLeaderboards(data);
}

function showLeaderboard(selectedKey) {
  leaderboardEl.classList.remove("hidden");
  updateLeaderboardUI(selectedKey);
}

function hideLeaderboard() {
  leaderboardEl.classList.add("hidden");
}
function updateLeaderboardUI(selectedKey = null) {
  const data = getLeaderboards();

  // Title line
  lbSelectedEl.textContent = selectedKey
    ? `Selected: ${DIFFICULTIES[selectedKey].name}`
    : "Select a difficulty";

  // Clear list
  lbRowsEl.innerHTML = "";

  // If nothing selected, show nothing (or keep it empty)
  if (!selectedKey) return;

  const scores = Array.isArray(data[selectedKey]) ? data[selectedKey] : [];

  if (scores.length === 0) {
    const empty = document.createElement("div");
    empty.className = "lbSub";
    empty.textContent = "No scores yet.";
    lbRowsEl.appendChild(empty);
    return;
  }

  // Ranked rows
  scores.forEach((score, index) => {
    const row = document.createElement("div");
    row.className = "lbRow";
    row.innerHTML = `<span>#${index + 1}</span><strong>${score}</strong>`;
    lbRowsEl.appendChild(row);
  });
}
