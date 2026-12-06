const canvas = document.querySelector("#game-canvas");
const canvasFrame = document.querySelector(".canvas-frame");
const context = canvas.getContext("2d");
const pauseButton = document.querySelector("#pause-button");
const pauseOverlay = document.querySelector("#pause-overlay");
const resumeButton = document.querySelector("#resume-button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const GRAVITY_RAMP_DURATION = 40000;
const GRAVITY_ACCELERATION_FACTOR = 0.22;
const MISSION_TIME_LIMIT_SECONDS = 60;
const MAX_UNLOCKED_LEVEL = 3;
const PROGRESS_STORAGE_KEY = "black-hole-run-progress-v1";
const SURVIVAL_POINTS_PER_SECOND = 10;
const STAR_PICKUP_POINTS = 100;
const CRYSTAL_PICKUP_POINTS = 200;
const CHECKPOINT_POINTS = 250;
const STAR_PICKUP_COUNT = 5;
const CRYSTAL_PICKUP_COUNT = 3;
const COLLECTION_EFFECT_DURATION = 520;
const OBSTACLE_HIT_DAMAGE = 18;
const OBSTACLE_IMPACT_DURATION = 900;
const POWERUP_DURATION = 8000;
const POWERUP_PICKUP_RADIUS_FACTOR = 0.03;
const POWERUP_PICKUP_SPACING = 0.085;
const POWERUP_SPEED_MULTIPLIER = 1.5;
const GRAVITY_RESISTANCE_MULTIPLIER = 0.35;
const SPACE_MUSIC_STEP_INTERVAL = 820;
const SPACE_MUSIC_NOTES = [
  220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63,
];
const CHECKPOINT_X_POSITIONS = [0.14, 0.48, 0.92];
const LEVEL_TWO_GATE_X_POSITIONS = [0.5, 0.8];
const LEVEL_TWO_GATE_GAP_HALF_HEIGHT = 0.14;
const POWERUP_TYPES = Object.freeze({
  shield: Object.freeze({ label: "SHIELD", color: "#78f7e7" }),
  speedBoost: Object.freeze({ label: "SPEED BOOST", color: "#ffd27a" }),
  gravityResistance: Object.freeze({ label: "GRAVITY RESIST", color: "#b9a1ff" }),
});
const LEVEL_THREE_TASK_BONUS = 300;
const LEVEL_THREE_TASKS = Object.freeze([
  Object.freeze({ id: "crystals", label: "CRYSTALS", target: CRYSTAL_PICKUP_COUNT }),
  Object.freeze({ id: "checkpoints", label: "CHECKPOINTS", target: CHECKPOINT_X_POSITIONS.length }),
  Object.freeze({ id: "powerups", label: "POWER-UPS", target: Object.keys(POWERUP_TYPES).length }),
]);
const DEFAULT_MISSION_DESCRIPTION =
  "Dodge asteroids, collect stars and checkpoints, avoid the black hole, and reach the glowing exit portal.";
const DEFAULT_LEVEL_CONFIG = Object.freeze({
  gravityRampDuration: GRAVITY_RAMP_DURATION,
  gravityAccelerationFactor: GRAVITY_ACCELERATION_FACTOR,
  missionTimeLimitSeconds: MISSION_TIME_LIMIT_SECONDS,
  obstacleCount: null,
  obstacleSpeedMultiplier: 1,
  shiftingGates: false,
  description: DEFAULT_MISSION_DESCRIPTION,
});
const LEVEL_CONFIGS = Object.freeze({
  1: Object.freeze({
    gravityRampDuration: 90000,
    gravityAccelerationFactor: 0.1,
    missionTimeLimitSeconds: 90,
    obstacleCount: 4,
    obstacleSpeedMultiplier: 0.65,
    description:
      "Beginner flight: steer past four slow rocks and follow the bright cyan exit portal. Gravity grows gently.",
  }),
  2: Object.freeze({
    gravityRampDuration: 28000,
    gravityAccelerationFactor: 0.34,
    missionTimeLimitSeconds: 45,
    obstacleCount: 9,
    obstacleSpeedMultiplier: 1.2,
    shiftingGates: true,
    description:
      "Pass two shifting gates, dodge faster rocks, and reach the exit before gravity peaks.",
  }),
  3: Object.freeze({
    gravityRampDuration: 22000,
    gravityAccelerationFactor: 0.42,
    missionTimeLimitSeconds: 60,
    obstacleCount: 10,
    obstacleSpeedMultiplier: 1.3,
    shiftingGates: true,
    description:
      "Expert flight: gather every crystal and power-up, clear all checkpoints, and reach the exit. Optional tasks award bonus points.",
  }),
});
const OBSTACLE_PALETTES = {
  asteroid: { light: "#b9a694", middle: "#6c626c", dark: "#302d3d", edge: "#c6b7a5" },
  rock: { light: "#a6abc0", middle: "#62687f", dark: "#292d41", edge: "#aeb4ce" },
  debris: { light: "#a1f2eb", middle: "#4b8a98", dark: "#273a53", edge: "#a4fff2" },
};
const SHIP_COLLISION_POLYGON = [
  [31, 0],
  [4, -7],
  [-9, -17],
  [-7, -5],
  [-24, -6],
  [-32, 0],
  [-24, 6],
  [-7, 5],
  [-9, 17],
  [4, 7],
];
const menuScreen = document.querySelector("#menu-screen");
const missionScreen = document.querySelector("#mission-screen");
const missionCard = document.querySelector(".mission-card");
const touchControls = document.querySelector("#touch-controls");
const systemStatus = document.querySelector("#system-status-text");
const missionSector = document.querySelector("#mission-sector");
const missionDescription = document.querySelector(".mission-description");
const selectedSectorLabel = document.querySelector("#selected-sector-label");
const levelGrid = document.querySelector("#level-grid");
const soundButton = document.querySelector("#sound-button");
const soundLabel = document.querySelector("#sound-label");
const soundIcon = document.querySelector("#sound-icon");
const missionSoundButton = document.querySelector("#mission-sound-button");
const missionSoundLabel = document.querySelector("#mission-sound-label");
const missionSoundIcon = document.querySelector("#mission-sound-icon");
const audioStatus = document.querySelector("#audio-status");
const howToPlayDialog = document.querySelector("#how-to-play-dialog");
const levelSelectDialog = document.querySelector("#level-select-dialog");
const integrityMeter = document.querySelector("#integrity-meter");
const integrityFill = document.querySelector("#integrity-fill");
const integrityValue = document.querySelector("#integrity-value");
const gravityMeter = document.querySelector("#gravity-meter");
const gravityFill = document.querySelector("#gravity-fill");
const gravityLevel = document.querySelector("#gravity-level");
const missionAlert = document.querySelector("#mission-alert");
const victoryScreen = document.querySelector("#victory-screen");
const victoryDescription = document.querySelector("#victory-description");
const victoryScore = document.querySelector("#victory-score");
const victoryLevel = document.querySelector("#victory-level");
const victorySurvivalTime = document.querySelector("#victory-survival-time");
const victoryPlayAgain = document.querySelector("#victory-play-again");
const gameOverScreen = document.querySelector("#game-over-screen");
const gameOverDescription = document.querySelector("#game-over-description");
const gameOverScore = document.querySelector("#game-over-score");
const gameOverLevel = document.querySelector("#game-over-level");
const gameOverSurvivalTime = document.querySelector("#game-over-survival-time");
const gameOverPlayAgain = document.querySelector("#game-over-play-again");
const bestScoreValue = document.querySelector("#best-score-value");
const progressStatus = document.querySelector("#progress-status");
const scoreValue = document.querySelector("#score-value");
const crystalProgress = document.querySelector("#crystal-progress");
const levelTaskPanel = document.querySelector("#level-task-panel");
const levelTaskRows = Object.fromEntries(
  LEVEL_THREE_TASKS.map((task) => [
    task.id,
    {
      row: document.querySelector(`#level-task-${task.id}`),
      progress: document.querySelector(`#level-task-${task.id}-progress`),
    },
  ]),
);
const powerupStatus = document.querySelector("#powerup-status");
const powerupIndicators = {
  shield: document.querySelector("#shield-indicator"),
  speedBoost: document.querySelector("#speed-boost-indicator"),
  gravityResistance: document.querySelector("#gravity-resistance-indicator"),
};
const missionTimer = document.querySelector("#mission-timer");
const missionTimerDisplay = document.querySelector("#mission-timer-display");
const starProgress = document.querySelector("#star-progress");
const checkpointProgress = document.querySelector("#checkpoint-progress");
const scoreToast = document.querySelector("#score-toast");

let width = 0;
let height = 0;
let stars = [];
let galaxyParticles = [];
let animationFrame = 0;
let lastFrameTime = 0;
let nextShootingStarTime = 0;
let shootingStar = null;
let swipe = null;
let swipeImpulse = null;
let missionStartedAt = null;
let missionEndedAt = null;
let missionTimeRemaining = MISSION_TIME_LIMIT_SECONDS * 1000;
let missionState = "ready";
let pausedDuration = 0;
let pauseStartedAt = null;
let integrity = 100;
let obstacles = [];
let shiftingGates = [];
let obstacleImpactUntil = 0;
let collectibles = [];
let collectionEffects = [];
let powerupPickups = [];
let activePowerups = {};
let checkpoints = [];
let missionScore = 0;
let survivalScoreRemainder = 0;
let scoreToastUntil = 0;
let completedLevelThreeTasks = new Set();
const pressedKeys = new Set();
const pressedControls = new Set();
const player = {
  x: 0.25,
  y: 0.72,
  velocityX: 0,
  velocityY: 0,
  bank: 0,
  facing: 1,
};
let selectedSector = 1;
let unlockedLevel = 1;
let bestScore = 0;
let audioContext = null;
let ambientOscillators = [];
let soundEnabled = false;
let musicTimeoutId = null;
let musicStep = 0;
let lastCollisionSoundAt = -Infinity;

function createStars() {
  const count = Math.max(100, Math.min(300, Math.round((width * height) / 3000)));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.1 + 0.25,
    alpha: Math.random() * 0.55 + 0.2,
    speed: (Math.random() * 7 + 2) * (Math.random() < 0.72 ? 0.28 : 1),
    twinkle: Math.random() * Math.PI * 2,
    color: ["222, 220, 255", "188, 212, 255", "255, 225, 209"][Math.floor(Math.random() * 3)],
  }));
}

function createGalaxyParticles() {
  let seed = 7463;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  galaxyParticles = Array.from({ length: 105 }, () => {
    const arm = Math.floor(random() * 3);
    const distance = Math.sqrt(random());
    const angle = distance * 5 + arm * ((Math.PI * 2) / 3) + (random() - 0.5) * 0.8;
    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance * 0.52,
      radius: random() * 1.1 + 0.35,
      alpha: random() * 0.48 + 0.18,
    };
  });
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  constrainPlayer();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, width < 600 ? 1.5 : 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  createStars();
  shootingStar = null;
  nextShootingStarTime = 3000;
  createGalaxyParticles();

  if (reducedMotion.matches || missionState === "paused") {
    drawScene(performance.now() - pausedDuration, 0);
  }
}

function drawBackground(time) {
  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#080b20");
  background.addColorStop(0.52, "#11102b");
  background.addColorStop(1, "#080817");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  const nebula = context.createRadialGradient(
    width * 0.57,
    height * 0.52,
    2,
    width * 0.57,
    height * 0.52,
    Math.max(width, height) * 0.68,
  );
  nebula.addColorStop(0, "rgba(107, 70, 174, 0.23)");
  nebula.addColorStop(0.5, "rgba(45, 50, 119, 0.12)");
  nebula.addColorStop(1, "rgba(8, 9, 25, 0)");
  context.fillStyle = nebula;
  context.fillRect(0, 0, width, height);

  const distantNebula = context.createRadialGradient(
    width * 0.22,
    height * 0.25,
    0,
    width * 0.22,
    height * 0.25,
    Math.min(width, height) * 0.52,
  );
  distantNebula.addColorStop(0, "rgba(48, 108, 151, 0.16)");
  distantNebula.addColorStop(0.55, "rgba(40, 73, 132, 0.09)");
  distantNebula.addColorStop(1, "rgba(30, 36, 90, 0)");
  context.fillStyle = distantNebula;
  context.fillRect(0, 0, width, height);

  const violetCloud = context.createRadialGradient(
    width * 0.78,
    height * 0.78,
    0,
    width * 0.78,
    height * 0.78,
    Math.min(width, height) * 0.48,
  );
  violetCloud.addColorStop(0, "rgba(108, 67, 151, 0.13)");
  violetCloud.addColorStop(1, "rgba(39, 27, 77, 0)");
  context.fillStyle = violetCloud;
  context.fillRect(0, 0, width, height);

  stars.forEach((star) => {
    const pulse = reducedMotion.matches ? 1 : 0.75 + Math.sin(time / 900 + star.twinkle) * 0.25;
    context.beginPath();
    context.fillStyle = `rgba(${star.color}, ${star.alpha * pulse})`;
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  });
}

function drawDistantGalaxy(time) {
  const centerX = width * 0.83;
  const centerY = height * 0.2;
  const radius = Math.min(width, height) * 0.115;
  const rotation = reducedMotion.matches ? -0.22 : -0.22 + time * 0.000002;

  context.save();
  context.translate(centerX, centerY);
  context.rotate(rotation);

  const glow = context.createRadialGradient(0, 0, radius * 0.08, 0, 0, radius * 1.5);
  glow.addColorStop(0, "rgba(247, 215, 255, 0.34)");
  glow.addColorStop(0.16, "rgba(181, 130, 255, 0.25)");
  glow.addColorStop(0.52, "rgba(89, 114, 221, 0.12)");
  glow.addColorStop(1, "rgba(72, 81, 169, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.ellipse(0, 0, radius * 1.5, radius * 0.78, 0, 0, Math.PI * 2);
  context.fill();

  context.lineCap = "round";
  context.lineWidth = Math.max(1, radius * 0.035);
  context.strokeStyle = "rgba(185, 143, 255, 0.19)";
  context.shadowColor = "#a582ff";
  context.shadowBlur = radius * 0.24;
  for (let arm = 0; arm < 3; arm += 1) {
    context.beginPath();
    for (let step = 0; step <= 64; step += 1) {
      const progress = step / 64;
      const angle = arm * ((Math.PI * 2) / 3) + progress * 5;
      const x = Math.cos(angle) * progress * radius;
      const y = Math.sin(angle) * progress * radius * 0.52;
      if (step === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
    context.stroke();
  }
  context.shadowBlur = 0;

  galaxyParticles.forEach((particle) => {
    context.beginPath();
    context.fillStyle = `rgba(237, 224, 255, ${particle.alpha})`;
    context.arc(
      particle.x * radius,
      particle.y * radius,
      particle.radius,
      0,
      Math.PI * 2,
    );
    context.fill();
  });

  context.restore();
}

function drawPlanet(x, y, radius, colors, withRings, time, phase) {
  const drift = reducedMotion.matches ? 0 : Math.sin(time / 4200 + phase) * radius * 0.025;
  context.save();
  context.translate(x, y + drift);

  if (withRings) {
    context.save();
    context.rotate(-0.2);
    context.strokeStyle = "rgba(169, 198, 255, 0.44)";
    context.lineWidth = Math.max(1.5, radius * 0.11);
    context.beginPath();
    context.ellipse(0, 0, radius * 1.72, radius * 0.48, 0, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgba(227, 216, 255, 0.28)";
    context.lineWidth = Math.max(1, radius * 0.025);
    context.beginPath();
    context.ellipse(0, 0, radius * 1.9, radius * 0.56, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  context.save();
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.clip();

  const surface = context.createRadialGradient(
    -radius * 0.38,
    -radius * 0.36,
    radius * 0.08,
    radius * 0.2,
    radius * 0.15,
    radius * 1.4,
  );
  surface.addColorStop(0, colors[0]);
  surface.addColorStop(0.56, colors[1]);
  surface.addColorStop(1, colors[2]);
  context.fillStyle = surface;
  context.fillRect(-radius, -radius, radius * 2, radius * 2);

  context.globalAlpha = 0.2;
  context.strokeStyle = colors[0];
  context.lineWidth = Math.max(1, radius * 0.12);
  for (let band = -2; band <= 2; band += 1) {
    const bandY = band * radius * 0.32;
    context.beginPath();
    context.moveTo(-radius, bandY);
    context.quadraticCurveTo(0, bandY + radius * 0.13, radius, bandY - radius * 0.04);
    context.stroke();
  }
  context.restore();

  context.strokeStyle = "rgba(223, 219, 255, 0.32)";
  context.lineWidth = Math.max(1, radius * 0.035);
  context.beginPath();
  context.arc(0, 0, radius * 0.98, -Math.PI * 0.83, -Math.PI * 0.18);
  context.stroke();
  context.restore();
}

function drawPlanets(time) {
  const scale = Math.min(width, height);
  drawPlanet(
    width * 0.16,
    height * 0.3,
    scale * 0.048,
    ["#c4f1ef", "#45859a", "#101d42"],
    true,
    time,
    0.2,
  );
  drawPlanet(
    width * 0.46,
    height * 0.82,
    scale * 0.034,
    ["#f3d9b8", "#bb7180", "#352746"],
    false,
    time,
    2.4,
  );
}

function drawShootingStar(time) {
  if (reducedMotion.matches) {
    shootingStar = null;
    return;
  }

  if (!shootingStar && time >= nextShootingStarTime) {
    shootingStar = {
      x: Math.random() * width * 0.7 + width * 0.15,
      y: Math.random() * height * 0.35,
      angle: Math.PI * (0.18 + Math.random() * 0.16),
      duration: 360 + Math.random() * 280,
      startTime: time,
    };
  }

  if (!shootingStar) {
    return;
  }

  const progress = (time - shootingStar.startTime) / shootingStar.duration;
  if (progress >= 1) {
    shootingStar = null;
    nextShootingStarTime = time + 6500 + Math.random() * 9000;
    return;
  }

  const distance = Math.min(width, height) * 0.66 * progress;
  const headX = shootingStar.x + Math.cos(shootingStar.angle) * distance;
  const headY = shootingStar.y + Math.sin(shootingStar.angle) * distance;
  const tailLength = Math.min(width, height) * 0.11;
  const tailX = headX - Math.cos(shootingStar.angle) * tailLength;
  const tailY = headY - Math.sin(shootingStar.angle) * tailLength;
  const trail = context.createLinearGradient(tailX, tailY, headX, headY);
  trail.addColorStop(0, "rgba(196, 184, 255, 0)");
  trail.addColorStop(1, "rgba(222, 235, 255, 0.8)");

  context.save();
  context.strokeStyle = trail;
  context.lineWidth = 1.4;
  context.shadowColor = "#c5b4ff";
  context.shadowBlur = 9;
  context.beginPath();
  context.moveTo(tailX, tailY);
  context.lineTo(headX, headY);
  context.stroke();
  context.restore();
}

function getBlackHolePosition() {
  return { x: width * 0.71, y: height * 0.51 };
}

function getLevelConfig() {
  return LEVEL_CONFIGS[selectedSector] || DEFAULT_LEVEL_CONFIG;
}

function getGravityProgress(time) {
  if (missionStartedAt === null) {
    return 0;
  }
  const endTime = missionEndedAt === null ? time : missionEndedAt;
  return Math.min(
    1,
    Math.max(0, (endTime - missionStartedAt) / getLevelConfig().gravityRampDuration),
  );
}

function getGravityFieldRadius(progress) {
  return Math.min(width, height) * (0.9 + progress * 0.55);
}

function updateMissionHud(progress, inDanger, hasImpact = false) {
  const integrityPercent = Math.round(integrity);
  const gravityPercent = Math.round(progress * 100);
  const level = progress < 0.34 ? "LOW" : progress < 0.67 ? "RISING" : "HIGH";
  let warning = "";
  if (inDanger) {
    warning = "GRAVITY CRITICAL — STEER AWAY";
  } else if (hasImpact) {
    warning = "HAZARD IMPACT — HULL DAMAGED";
  } else if (integrityPercent <= 25) {
    warning = "HULL CRITICAL — REACH THE EXIT PORTAL";
  } else if (progress >= 0.67) {
    warning = "GRAVITY FIELD INTENSIFYING";
  }

  integrityFill.style.width = `${integrityPercent}%`;
  integrityValue.textContent = `${integrityPercent}%`;
  integrityMeter.setAttribute("aria-valuenow", String(integrityPercent));
  integrityMeter.classList.toggle("is-critical", integrityPercent <= 30);

  gravityFill.style.width = `${gravityPercent}%`;
  gravityLevel.textContent = level;
  gravityMeter.setAttribute("aria-valuenow", String(gravityPercent));
  missionScreen.dataset.gravityLevel = level.toLowerCase();
  missionScreen.classList.toggle("in-danger", inDanger);
  missionScreen.classList.toggle("has-impact", hasImpact);

  missionAlert.hidden = !warning;
  missionAlert.classList.toggle("is-danger", inDanger);
  missionAlert.classList.toggle("is-impact", hasImpact && !inDanger);
  if (missionAlert.textContent !== warning) {
    missionAlert.textContent = warning;
  }
}

function formatScore(score) {
  return String(score).padStart(6, "0");
}

function showProgressMessage(message) {
  progressStatus.textContent = message;
  progressStatus.hidden = !message;
}

function updateBestScore() {
  bestScoreValue.textContent = formatScore(bestScore);
}

function loadProgress() {
  try {
    const storedProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (storedProgress === null) {
      updateBestScore();
      return;
    }

    const progress = JSON.parse(storedProgress);
    if (
      !progress ||
      typeof progress !== "object" ||
      Array.isArray(progress) ||
      !Number.isInteger(progress.unlockedLevel) ||
      progress.unlockedLevel < 1 ||
      progress.unlockedLevel > MAX_UNLOCKED_LEVEL ||
      !Number.isSafeInteger(progress.bestScore) ||
      progress.bestScore < 0
    ) {
      throw new TypeError("Saved progress has an invalid format.");
    }

    unlockedLevel = progress.unlockedLevel;
    bestScore = progress.bestScore;
  } catch (error) {
    showProgressMessage(`Saved progress could not be loaded: ${error.message}`);
  }
  updateBestScore();
}

function saveProgress() {
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ unlockedLevel, bestScore }),
    );
    showProgressMessage("");
  } catch (error) {
    showProgressMessage(`Progress could not be saved: ${error.message}`);
  }
}

function recordMissionProgress(succeeded) {
  let changed = false;
  if (missionScore > bestScore) {
    bestScore = missionScore;
    changed = true;
  }
  if (
    succeeded &&
    selectedSector < MAX_UNLOCKED_LEVEL &&
    unlockedLevel <= selectedSector
  ) {
    unlockedLevel = selectedSector + 1;
    changed = true;
  }

  updateBestScore();
  updateSelectedSector();
  if (changed) {
    saveProgress();
  }
}

function formatSurvivalTime(milliseconds) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateScoreHud() {
  scoreValue.textContent = formatScore(missionScore);
  const starsCollected = collectibles.filter(
    (item) => item.type === "star" && item.collected,
  ).length;
  const crystalsCollected = collectibles.filter(
    (item) => item.type === "crystal" && item.collected,
  ).length;
  const checkpointsReached = checkpoints.filter((item) => item.reached).length;
  starProgress.textContent = `STARS ${starsCollected}/${STAR_PICKUP_COUNT}`;
  crystalProgress.textContent = `CRYSTALS ${crystalsCollected}/${CRYSTAL_PICKUP_COUNT}`;
  checkpointProgress.textContent = `CHECKPOINTS ${checkpointsReached}/${CHECKPOINT_X_POSITIONS.length}`;
}

function updateLevelThreeTasks(time) {
  const isLevelThree = selectedSector === 3;
  levelTaskPanel.hidden = !isLevelThree;
  if (!isLevelThree) {
    return;
  }

  const progressValues = {
    crystals: collectibles.filter((item) => item.type === "crystal" && item.collected).length,
    checkpoints: checkpoints.filter((checkpoint) => checkpoint.reached).length,
    powerups: powerupPickups.filter((pickup) => pickup.collected).length,
  };
  let completedCount = 0;

  LEVEL_THREE_TASKS.forEach((task) => {
    const progress = progressValues[task.id];
    const isComplete = progress >= task.target;
    const elements = levelTaskRows[task.id];
    const progressText = `${progress}/${task.target}`;
    if (elements.progress.textContent !== progressText) {
      elements.progress.textContent = progressText;
    }

    if (isComplete && !completedLevelThreeTasks.has(task.id)) {
      completedLevelThreeTasks.add(task.id);
      completedCount += 1;
    }

    const completed = completedLevelThreeTasks.has(task.id);
    elements.row.classList.toggle("is-complete", completed);
    elements.row.setAttribute(
      "aria-label",
      `${task.label}: ${progress} of ${task.target}${completed ? ", task complete" : ""}`,
    );
  });

  if (completedCount > 0) {
    const bonus = completedCount * LEVEL_THREE_TASK_BONUS;
    missionScore += bonus;
    updateScoreHud();
    const taskLabel = completedCount === 1 ? "TASK COMPLETE" : `${completedCount} TASKS COMPLETE`;
    showScoreToast(`${taskLabel} +${bonus}`, time);
  }
}

function updateMissionTimer() {
  const secondsRemaining = Math.ceil(missionTimeRemaining / 1000);
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  if (missionTimer.textContent !== display) {
    missionTimer.textContent = display;
  }
  missionTimerDisplay.classList.toggle("is-critical", secondsRemaining <= 10);
}

function showScoreToast(message, time) {
  scoreToast.textContent = message;
  scoreToast.hidden = false;
  scoreToastUntil = time + 1200;
}

function isPowerupActive(type, time) {
  return activePowerups[type] > time;
}

function updatePowerupHud(time) {
  let activeCount = 0;

  Object.entries(POWERUP_TYPES).forEach(([type, powerup]) => {
    const remaining = (activePowerups[type] || 0) - time;
    const indicator = powerupIndicators[type];
    if (remaining <= 0) {
      delete activePowerups[type];
      if (!indicator.hidden) {
        indicator.hidden = true;
      }
      return;
    }

    activeCount += 1;
    const secondsRemaining = Math.ceil(remaining / 1000);
    const text = `${powerup.label} ${secondsRemaining}s`;
    const accessibleLabel = `${powerup.label} active for ${secondsRemaining} seconds`;
    if (indicator.textContent !== text) {
      indicator.textContent = text;
      indicator.setAttribute("aria-label", accessibleLabel);
    }
    if (indicator.hidden) {
      indicator.hidden = false;
    }
  });

  const shouldHide = activeCount === 0;
  if (powerupStatus.hidden !== shouldHide) {
    powerupStatus.hidden = shouldHide;
  }
}

function updatePowerupPickups(time) {
  powerupPickups.forEach((pickup) => {
    if (
      pickup.collected ||
      !circleCollidesWithShip(
        pickup.x * width,
        pickup.y * height,
        pickup.radiusFactor * Math.min(width, height),
        time,
      )
    ) {
      return;
    }

    pickup.collected = true;
    activePowerups[pickup.type] = time + POWERUP_DURATION;
    showScoreToast(`${POWERUP_TYPES[pickup.type].label} ACTIVE`, time);
    playPowerupSound(pickup.type);
  });
  updatePowerupHud(time);
}

function createCollectionEffect(item, time) {
  return {
    x: item.x,
    y: item.y,
    type: item.type,
    startedAt: time,
    particles: Array.from({ length: 8 }, (_, index) => ({
      angle: (index / 8) * Math.PI * 2,
      distance: 0.045 + (index % 2) * 0.018,
    })),
  };
}

function finishMission(succeeded, time, reason = "hull") {
  missionState = succeeded ? "complete" : "failed";
  missionEndedAt = time;
  recordMissionProgress(succeeded);
  playMissionResultSound(succeeded);
  clearFlightInput();
  missionScreen.classList.remove("in-danger");
  missionScreen.classList.remove("has-impact");
  missionAlert.hidden = true;
  const survivalTime = formatSurvivalTime(time - missionStartedAt);
  if (succeeded) {
    victoryDescription.textContent =
      selectedSector === 1
        ? "Level 2 is unlocked. Select it from the main menu to continue."
        : "Your ship reached the glowing exit portal.";
    victoryScore.textContent = formatScore(missionScore);
    victoryLevel.textContent = formatSector(selectedSector);
    victorySurvivalTime.textContent = survivalTime;
    victoryScreen.hidden = false;
    gameOverScreen.hidden = true;
    victoryPlayAgain.focus();
  } else {
    gameOverDescription.textContent =
      reason === "timeout"
        ? "The countdown expired before you reached the exit portal."
        : "The black hole overwhelmed your ship. Try a different route.";
    gameOverScore.textContent = formatScore(missionScore);
    gameOverLevel.textContent = formatSector(selectedSector);
    gameOverSurvivalTime.textContent = survivalTime;
    gameOverScreen.hidden = false;
    victoryScreen.hidden = true;
    gameOverPlayAgain.focus();
  }
  scoreToast.hidden = true;
  systemStatus.textContent = succeeded ? "EXIT PORTAL REACHED" : "MISSION FAILED";
}

function updateSurvival(delta, time) {
  if (missionState !== "active") {
    return false;
  }

  const seconds = delta / 1000;
  const hole = getBlackHolePosition();
  const destination = getSafeDestination();
  const playerX = player.x * width;
  const playerY = player.y * height;
  const minDimension = Math.min(width, height);
  const distanceToHole = Math.hypot(hole.x - playerX, hole.y - playerY);
  const distanceToDestination = Math.hypot(destination.x - playerX, destination.y - playerY);
  const inDanger = distanceToHole < minDimension * 0.36;

  if (distanceToDestination < minDimension * 0.075) {
    updateMissionHud(getGravityProgress(time), false, time < obstacleImpactUntil);
    finishMission(true, time);
    return true;
  }

  if (integrity === 0) {
    updateMissionHud(getGravityProgress(time), inDanger, time < obstacleImpactUntil);
    finishMission(false, time);
    return true;
  }

  if (inDanger && !isPowerupActive("shield", time)) {
    const danger = 1 - distanceToHole / (minDimension * 0.36);
    integrity = Math.max(0, integrity - seconds * (9 + danger * 27));
  } else if (!inDanger) {
    integrity = Math.min(100, integrity + seconds * 5);
  }

  updateMissionHud(getGravityProgress(time), inDanger, time < obstacleImpactUntil);
  if (integrity === 0) {
    finishMission(false, time);
    return true;
  }
  return false;
}

function createObstacles() {
  const minDimension = Math.min(width, height);
  if (!minDimension) {
    obstacles = [];
    return;
  }

  const levelConfig = getLevelConfig();
  const count =
    levelConfig.obstacleCount || Math.max(7, Math.min(12, Math.round(minDimension / 70)));
  const types = ["asteroid", "rock", "debris"];
  const placed = [];
  for (let index = 0; index < count; index += 1) {
    const type = types[index % types.length];
    const radiusFactor = 0.026 + Math.random() * 0.024;
    const radius = radiusFactor * minDimension;
    let x = 0.5;
    let y = 0.5;

    for (let attempt = 0; attempt < 30; attempt += 1) {
      x = 0.04 + Math.random() * 0.92;
      y = 0.06 + Math.random() * 0.88;
      const startDistance = Math.hypot((x - 0.25) * width, (y - 0.72) * height);
      const destinationDistance = Math.hypot((x - 0.9) * width, (y - 0.72) * height);
      const clearStart = startDistance > minDimension * 0.17 + radius;
      const clearDestination = destinationDistance > minDimension * 0.14 + radius;
      const clearCheckpoints = checkpoints.every(
        (checkpoint) =>
          Math.hypot((x - checkpoint.x) * width, (y - checkpoint.y) * height) >
          minDimension * 0.12 + radius,
      );
      const clearShiftingGates = shiftingGates.every(
        (gate) => Math.abs(x - gate.x) * width > minDimension * 0.12 + radius,
      );
      const clearOtherObstacles = placed.every(
        (other) =>
          Math.hypot((x - other.x) * width, (y - other.y) * height) >
          minDimension * 0.09 + radius,
      );
      if (
        clearStart &&
        clearDestination &&
        clearCheckpoints &&
        clearShiftingGates &&
        clearOtherObstacles
      ) {
        break;
      }
    }

    const angle = Math.random() * Math.PI * 2;
    const speed = (0.055 + Math.random() * 0.09) * levelConfig.obstacleSpeedMultiplier;
    const sides =
      type === "debris" ? 5 + Math.floor(Math.random() * 3) : 8 + Math.floor(Math.random() * 5);
    const shape = Array.from({ length: sides }, () => 0.72 + Math.random() * 0.28);
    const craters =
      type === "debris"
        ? []
        : Array.from({ length: 2 }, () => ({
          angle: Math.random() * Math.PI * 2,
          distance: Math.random() * 0.36,
          size: 0.08 + Math.random() * 0.08,
        }));

    placed.push({
      type,
      x,
      y,
      radiusFactor,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.9,
      shape,
      craters,
      touching: false,
      flashUntil: 0,
    });
  }
  obstacles = placed;
}

function createShiftingGates() {
  if (!getLevelConfig().shiftingGates) {
    return [];
  }

  return LEVEL_TWO_GATE_X_POSITIONS.map((x, index) => ({
    x,
    phase: index * 2.1,
    touching: false,
  }));
}

function getShiftingGateGapCenter(gate, time) {
  const endTime = missionEndedAt === null ? time : missionEndedAt;
  const elapsed = Math.max(0, endTime - missionStartedAt);
  return 0.66 + Math.sin(elapsed / 4800 + gate.phase) * 0.13;
}

function createCollectibles() {
  const minDimension = Math.min(width, height);
  const hole = getBlackHolePosition();
  const placed = [];
  const pickupTypes = [
    { type: "star", count: STAR_PICKUP_COUNT, radiusFactor: 0.022 },
    { type: "crystal", count: CRYSTAL_PICKUP_COUNT, radiusFactor: 0.028 },
  ];

  pickupTypes.forEach((pickupType) => {
    for (let index = 0; index < pickupType.count; index += 1) {
      const position = findPickupPosition(placed, minDimension, hole);
      placed.push({
        ...position,
        type: pickupType.type,
        radiusFactor: pickupType.radiusFactor,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        collected: false,
      });
    }
  });

  return placed;
}

function createPowerupPickups() {
  const minDimension = Math.min(width, height);
  const hole = getBlackHolePosition();
  const placed = [];

  Object.keys(POWERUP_TYPES).forEach((type) => {
    const position = findPickupPosition(
      [...collectibles, ...placed],
      minDimension,
      hole,
      POWERUP_PICKUP_SPACING,
    );
    placed.push({
      ...position,
      type,
      radiusFactor: POWERUP_PICKUP_RADIUS_FACTOR,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      collected: false,
    });
  });

  return placed;
}

function findPickupPosition(placed, minDimension, hole, pickupSpacing = 0.095) {
  let x = 0.5;
  let y = 0.5;
  let positionFound = false;

  const isClearOfExistingPickups = (candidateX, candidateY, spacing = pickupSpacing) =>
    placed.every(
      (item) =>
        Math.hypot((candidateX - item.x) * width, (candidateY - item.y) * height) >
        minDimension * spacing,
    );
  const isClearOfMissionUi = (candidateX, candidateY) =>
    !pointIsCoveredByMissionUi(candidateX, candidateY, minDimension * 0.035);
  const isValidPosition = (
    candidateX,
    candidateY,
    requireClearPath,
    minimumPickupSpacing = pickupSpacing,
  ) => {
    const startDistance = Math.hypot(
      (candidateX - player.x) * width,
      (candidateY - player.y) * height,
    );
    const destinationDistance = Math.hypot(
      (candidateX - 0.9) * width,
      (candidateY - 0.72) * height,
    );
    const holeDistance = Math.hypot(candidateX * width - hole.x, candidateY * height - hole.y);
    if (
      startDistance <= minDimension * 0.12 ||
      destinationDistance <= minDimension * 0.11 ||
      holeDistance <= minDimension * 0.38 ||
      !isClearOfExistingPickups(candidateX, candidateY, minimumPickupSpacing) ||
      !isClearOfMissionUi(candidateX, candidateY)
    ) {
      return false;
    }

    const clearCheckpoints = checkpoints.every(
      (checkpoint) =>
        Math.hypot(
          (candidateX - checkpoint.x) * width,
          (candidateY - checkpoint.y) * height,
        ) >
        minDimension * 0.09,
    );
    const clearObstacles = obstacles.every(
      (obstacle) =>
        Math.hypot(
          (candidateX - obstacle.x) * width,
          (candidateY - obstacle.y) * height,
        ) >
        minDimension * 0.07 + obstacle.radiusFactor * minDimension,
    );
    const clearGates = shiftingGates.every(
      (gate) => Math.abs(candidateX - gate.x) * width > minDimension * 0.06,
    );
    return clearGates && (!requireClearPath || (clearCheckpoints && clearObstacles));
  };

  for (let attempt = 0; attempt < 160; attempt += 1) {
    const candidateX = 0.06 + Math.random() * 0.88;
    const candidateY = 0.08 + Math.random() * 0.84;
    if (isValidPosition(candidateX, candidateY, true)) {
      x = candidateX;
      y = candidateY;
      positionFound = true;
      break;
    }
  }

  for (let row = 0; !positionFound && row <= 24; row += 1) {
    for (let column = 0; column <= 24; column += 1) {
      const candidateX = 0.04 + (column / 24) * 0.92;
      const candidateY = 0.06 + (row / 24) * 0.88;
      if (isValidPosition(candidateX, candidateY, false)) {
        x = candidateX;
        y = candidateY;
        positionFound = true;
        break;
      }
    }
  }

  for (let row = 0; !positionFound && row <= 48; row += 1) {
    for (let column = 0; column <= 48; column += 1) {
      const candidateX = 0.04 + (column / 48) * 0.92;
      const candidateY = 0.06 + (row / 48) * 0.88;
      if (
        isValidPosition(
          candidateX,
          candidateY,
          false,
          Math.min(pickupSpacing, 0.06),
        )
      ) {
        x = candidateX;
        y = candidateY;
        positionFound = true;
        break;
      }
    }
  }

  if (!positionFound) {
    throw new Error("Unable to place a visible collectible.");
  }

  return { x, y };
}

function createCheckpoints() {
  const radius = Math.min(width, height) * 0.045;
  const yCandidates = [0.62, 0.68, 0.74, 0.8, 0.86, 0.92];
  const availableY = yCandidates.find((candidate) =>
    CHECKPOINT_X_POSITIONS.every((x) =>
      !pointIsCoveredByMissionUi(x, candidate, radius * 1.5),
    ),
  );
  const y = availableY === undefined ? 0.92 : availableY;

  return CHECKPOINT_X_POSITIONS.map((x) => ({
    x,
    y,
    radiusFactor: 0.045,
    reached: false,
  }));
}

function pointIsCoveredByMissionUi(x, y, padding) {
  const canvasBounds = canvas.getBoundingClientRect();
  const pointX = canvasBounds.left + x * width;
  const pointY = canvasBounds.top + y * height;
  const rectangles = [missionCard.getBoundingClientRect()];
  if (!levelTaskPanel.hidden) {
    rectangles.push(levelTaskPanel.getBoundingClientRect());
  }
  if (touchControls.getClientRects().length) {
    touchControls.querySelectorAll(".touch-control").forEach((control) => {
      rectangles.push(control.getBoundingClientRect());
    });
  }

  return rectangles.some(
    (rect) =>
      pointX >= rect.left - padding &&
      pointX <= rect.right + padding &&
      pointY >= rect.top - padding &&
      pointY <= rect.bottom + padding,
  );
}

function obstacleCollidesWithPlayer(obstacle, time) {
  return circleCollidesWithShip(
    obstacle.x * width,
    obstacle.y * height,
    obstacle.radiusFactor * Math.min(width, height),
    time,
  );
}

function circleCollidesWithShip(centerX, centerY, radiusPixels, time) {
  const minDimension = Math.min(width, height);
  const scale = getShipScale();
  const bob = reducedMotion.matches ? 0 : Math.sin(time / 440) * 1.5;
  const deltaX = centerX - player.x * width;
  const deltaY = centerY - (player.y * height + bob);
  const cosine = Math.cos(player.bank);
  const sine = Math.sin(player.bank);
  const localX = (deltaX * cosine + deltaY * sine) / (scale * player.facing);
  const localY = (-deltaX * sine + deltaY * cosine) / scale;
  const radius = radiusPixels / scale;
  let inside = false;

  for (
    let index = 0, previous = SHIP_COLLISION_POLYGON.length - 1;
    index < SHIP_COLLISION_POLYGON.length;
    previous = index, index += 1
  ) {
    const [currentX, currentY] = SHIP_COLLISION_POLYGON[index];
    const [previousX, previousY] = SHIP_COLLISION_POLYGON[previous];
    if (
      (currentY > localY) !== (previousY > localY) &&
      localX <
        ((previousX - currentX) * (localY - currentY)) / (previousY - currentY) +
          currentX
    ) {
      inside = !inside;
    }

    const edgeX = previousX - currentX;
    const edgeY = previousY - currentY;
    const edgeLengthSquared = edgeX * edgeX + edgeY * edgeY;
    const projection = Math.max(
      0,
      Math.min(1, ((localX - currentX) * edgeX + (localY - currentY) * edgeY) / edgeLengthSquared),
    );
    const nearestX = currentX + projection * edgeX;
    const nearestY = currentY + projection * edgeY;
    const distanceX = localX - nearestX;
    const distanceY = localY - nearestY;

    if (distanceX * distanceX + distanceY * distanceY <= radius * radius) {
      return true;
    }
  }

  return inside;
}

function updateScoring(delta, time) {
  if (time >= scoreToastUntil) {
    scoreToast.hidden = true;
  }

  survivalScoreRemainder += (delta / 1000) * SURVIVAL_POINTS_PER_SECOND;
  let pointsAwarded = Math.floor(survivalScoreRemainder);
  survivalScoreRemainder -= pointsAwarded;
  let notification = "";

  collectibles.forEach((item) => {
    if (
      !item.collected &&
      circleCollidesWithShip(
        item.x * width,
        item.y * height,
        item.radiusFactor * Math.min(width, height),
        time,
      )
    ) {
      item.collected = true;
      const points = item.type === "crystal" ? CRYSTAL_PICKUP_POINTS : STAR_PICKUP_POINTS;
      pointsAwarded += points;
      notification = `${item.type.toUpperCase()} +${points}`;
      collectionEffects.push(createCollectionEffect(item, time));
      playCollectionSound(item.type);
    }
  });

  checkpoints.forEach((checkpoint, index) => {
    if (
      !checkpoint.reached &&
      circleCollidesWithShip(
        checkpoint.x * width,
        checkpoint.y * height,
        checkpoint.radiusFactor * Math.min(width, height),
        time,
      )
    ) {
      checkpoint.reached = true;
      pointsAwarded += CHECKPOINT_POINTS;
      notification = `CHECKPOINT ${index + 1} +${CHECKPOINT_POINTS}`;
    }
  });

  if (pointsAwarded > 0) {
    missionScore += pointsAwarded;
    updateScoreHud();
  }
  if (notification) {
    showScoreToast(notification, time);
  }
}

function updateObstacles(delta, time) {
  if (missionState !== "active") {
    return;
  }

  const seconds = delta / 1000;
  const minDimension = Math.min(width, height);
  obstacles.forEach((obstacle) => {
    obstacle.x += (obstacle.speedX * minDimension * seconds) / width;
    obstacle.y += (obstacle.speedY * minDimension * seconds) / height;
    if (!reducedMotion.matches) {
      obstacle.rotation += obstacle.spin * seconds;
    }

    const radiusX = (obstacle.radiusFactor * minDimension) / width;
    const radiusY = (obstacle.radiusFactor * minDimension) / height;
    if (obstacle.x < -radiusX) obstacle.x = 1 + radiusX;
    if (obstacle.x > 1 + radiusX) obstacle.x = -radiusX;
    if (obstacle.y < -radiusY) obstacle.y = 1 + radiusY;
    if (obstacle.y > 1 + radiusY) obstacle.y = -radiusY;

    const colliding = obstacleCollidesWithPlayer(obstacle, time);
    if (colliding && !obstacle.touching) {
      if (!isPowerupActive("shield", time)) {
        integrity = Math.max(0, integrity - OBSTACLE_HIT_DAMAGE);
        obstacleImpactUntil = time + OBSTACLE_IMPACT_DURATION;
        obstacle.flashUntil = time + 260;
        playCollisionSound();
      }
    }
    obstacle.touching = colliding;
  });
}

function updateShiftingGates(time) {
  const scale = getShipScale();
  const shipHalfWidth = (36 * scale + 8) / width;
  const shipHalfHeight = (20 * scale + 8) / height;
  const gateHalfWidth = (Math.min(width, height) * 0.012) / width;

  shiftingGates.forEach((gate) => {
    const gapCenter = getShiftingGateGapCenter(gate, time);
    const overlapsGate = Math.abs(player.x - gate.x) <= gateHalfWidth + shipHalfWidth;
    const outsideOpening =
      Math.abs(player.y - gapCenter) > LEVEL_TWO_GATE_GAP_HALF_HEIGHT - shipHalfHeight;
    const colliding = overlapsGate && outsideOpening;

    if (colliding && !gate.touching && !isPowerupActive("shield", time)) {
      integrity = Math.max(0, integrity - OBSTACLE_HIT_DAMAGE);
      obstacleImpactUntil = time + OBSTACLE_IMPACT_DURATION;
      playCollisionSound();
    }
    gate.touching = colliding;
  });
}

function drawGravityField(time) {
  if (missionStartedAt === null) {
    return;
  }

  const { x, y } = getBlackHolePosition();
  const progress = getGravityProgress(time);
  const radius = getGravityFieldRadius(progress);

  context.save();
  context.translate(x, y);
  context.rotate(reducedMotion.matches ? -0.2 : -0.2 + time * 0.000035);
  context.scale(1, 0.72);
  context.setLineDash([5, 12]);
  context.lineDashOffset = reducedMotion.matches ? 0 : -time * 0.018;
  context.strokeStyle = `rgba(150, 169, 255, ${0.08 + progress * 0.1})`;
  context.lineWidth = Math.max(1, Math.min(width, height) * 0.002);
  context.shadowColor = "#8b9cff";
  context.shadowBlur = Math.min(width, height) * 0.025;
  context.beginPath();
  context.ellipse(0, 0, radius, radius, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function getSafeDestination() {
  return { x: width * 0.9, y: height * 0.72 };
}

function drawSafeDestination(time) {
  if (missionStartedAt === null) {
    return;
  }

  const destination = getSafeDestination();
  const radius = Math.min(width, height) * 0.07;
  const pulse = reducedMotion.matches ? 0 : (Math.sin(time / 450) + 1) * 0.08;

  context.save();
  context.translate(destination.x, destination.y);
  context.rotate(reducedMotion.matches ? 0 : time * 0.00015);

  const glow = context.createRadialGradient(0, 0, 0, 0, 0, radius * 2.8);
  glow.addColorStop(0, "rgba(196, 255, 246, 0.42)");
  glow.addColorStop(0.35, "rgba(72, 230, 207, 0.18)");
  glow.addColorStop(1, "rgba(72, 230, 207, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 0, radius * 2.8, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(166, 255, 239, 0.92)";
  context.lineWidth = Math.max(1.2, radius * 0.045);
  context.shadowColor = "#62f2d5";
  context.shadowBlur = radius * 0.55;
  context.beginPath();
  context.arc(0, 0, radius * (1.25 + pulse), 0, Math.PI * 2);
  context.stroke();

  context.shadowBlur = radius * 0.35;
  context.strokeStyle = "rgba(204, 255, 247, 0.9)";
  context.lineWidth = Math.max(1, radius * 0.035);
  context.beginPath();
  context.ellipse(0, 0, radius * 0.56, radius * 0.83, 0, 0, Math.PI * 2);
  context.stroke();

  context.setLineDash([2, 5]);
  context.lineWidth = Math.max(1, radius * 0.03);
  context.strokeStyle = "rgba(130, 255, 229, 0.85)";
  context.beginPath();
  context.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = "#e5fff9";
  context.beginPath();
  context.moveTo(0, -radius * 0.48);
  context.lineTo(radius * 0.4, 0);
  context.lineTo(0, radius * 0.48);
  context.lineTo(-radius * 0.4, 0);
  context.closePath();
  context.fill();

  context.rotate(reducedMotion.matches ? 0 : -time * 0.00015);
  context.shadowBlur = 0;
  context.fillStyle = "rgba(185, 255, 242, 0.9)";
  context.font = "9px Consolas, 'Courier New', monospace";
  context.textAlign = "center";
  context.fillText("EXIT PORTAL", 0, radius * 2.5);
  context.restore();
}

function drawShiftingGates(time) {
  if (!shiftingGates.length) {
    return;
  }

  const minDimension = Math.min(width, height);
  const gapHalfHeight = height * LEVEL_TWO_GATE_GAP_HALF_HEIGHT;
  const railWidth = Math.max(6, minDimension * 0.022);
  const bracketHalfWidth = minDimension * 0.04;

  shiftingGates.forEach((gate, index) => {
    const x = gate.x * width;
    const gapCenter = getShiftingGateGapCenter(gate, time) * height;
    const gapTop = gapCenter - gapHalfHeight;
    const gapBottom = gapCenter + gapHalfHeight;

    context.save();
    context.lineCap = "round";
    context.shadowColor = "#ffad73";
    context.shadowBlur = minDimension * 0.035;
    context.strokeStyle = "rgba(255, 146, 111, 0.28)";
    context.lineWidth = railWidth;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, gapTop);
    context.moveTo(x, gapBottom);
    context.lineTo(x, height);
    context.stroke();

    context.shadowBlur = minDimension * 0.018;
    context.strokeStyle = "rgba(255, 190, 133, 0.92)";
    context.lineWidth = Math.max(1.5, minDimension * 0.005);
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, gapTop);
    context.moveTo(x, gapBottom);
    context.lineTo(x, height);
    context.stroke();

    context.shadowColor = "#8fffea";
    context.shadowBlur = minDimension * 0.025;
    context.strokeStyle = "rgba(143, 255, 234, 0.92)";
    context.lineWidth = Math.max(1.5, minDimension * 0.005);
    context.beginPath();
    context.moveTo(x - bracketHalfWidth, gapTop);
    context.lineTo(x + bracketHalfWidth, gapTop);
    context.moveTo(x - bracketHalfWidth, gapBottom);
    context.lineTo(x + bracketHalfWidth, gapBottom);
    context.stroke();

    context.setLineDash([5, 9]);
    context.strokeStyle = "rgba(143, 255, 234, 0.25)";
    context.lineWidth = Math.max(1, minDimension * 0.003);
    context.beginPath();
    context.moveTo(x, gapTop + minDimension * 0.02);
    context.lineTo(x, gapBottom - minDimension * 0.02);
    context.stroke();
    context.setLineDash([]);

    context.shadowBlur = 0;
    context.fillStyle = "rgba(212, 255, 246, 0.9)";
    context.font = `${Math.max(7, minDimension * 0.025)}px Consolas, 'Courier New', monospace`;
    context.textAlign = "center";
    context.fillText(`GATE ${index + 1}`, x, gapTop - minDimension * 0.025);
    context.restore();
  });
}

function drawObstacles(time) {
  if (missionStartedAt === null) {
    return;
  }

  const minDimension = Math.min(width, height);
  obstacles.forEach((obstacle) => {
    const radius = obstacle.radiusFactor * minDimension;
    const palette = OBSTACLE_PALETTES[obstacle.type];
    const flashing = time < obstacle.flashUntil;

    context.save();
    context.translate(obstacle.x * width, obstacle.y * height);
    context.rotate(obstacle.rotation);

    const fill = context.createRadialGradient(
      -radius * 0.28,
      -radius * 0.34,
      radius * 0.04,
      0,
      0,
      radius,
    );
    fill.addColorStop(0, flashing ? "#ffe2ab" : palette.light);
    fill.addColorStop(0.42, palette.middle);
    fill.addColorStop(1, palette.dark);
    context.fillStyle = fill;
    context.strokeStyle = flashing ? "#fff0cb" : palette.edge;
    context.lineWidth = Math.max(1, radius * 0.08);
    context.shadowColor = flashing ? "#ffb46f" : palette.edge;
    context.shadowBlur = flashing ? radius * 0.9 : radius * 0.24;

    context.beginPath();
    obstacle.shape.forEach((point, index) => {
      const angle = (index / obstacle.shape.length) * Math.PI * 2;
      const x = Math.cos(angle) * radius * point;
      const y = Math.sin(angle) * radius * point;
      if (index === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    });
    context.closePath();
    context.fill();
    context.stroke();
    context.shadowBlur = 0;

    obstacle.craters.forEach((crater) => {
      const x = Math.cos(crater.angle) * radius * crater.distance;
      const y = Math.sin(crater.angle) * radius * crater.distance;
      context.fillStyle = "rgba(12, 14, 27, 0.34)";
      context.beginPath();
      context.arc(x, y, radius * crater.size, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(226, 218, 210, 0.2)";
      context.lineWidth = Math.max(0.7, radius * 0.035);
      context.beginPath();
      context.arc(
        x - radius * crater.size * 0.12,
        y - radius * crater.size * 0.12,
        radius * crater.size * 0.8,
        Math.PI * 1.05,
        Math.PI * 1.85,
      );
      context.stroke();
    });

    if (obstacle.type === "debris") {
      context.strokeStyle = "rgba(202, 255, 246, 0.46)";
      context.lineWidth = Math.max(0.8, radius * 0.045);
      context.beginPath();
      context.moveTo(-radius * 0.38, -radius * 0.12);
      context.lineTo(radius * 0.34, radius * 0.18);
      context.moveTo(-radius * 0.12, radius * 0.4);
      context.lineTo(radius * 0.14, -radius * 0.34);
      context.stroke();
    }

    context.restore();
  });
}

function drawCheckpoints(time) {
  if (missionStartedAt === null) {
    return;
  }

  const minDimension = Math.min(width, height);
  checkpoints.forEach((checkpoint, index) => {
    const radius = minDimension * 0.034;
    const pulse = reducedMotion.matches ? 0 : (Math.sin(time / 420 + index) + 1) * 0.1;
    const color = checkpoint.reached ? "#77eac9" : "#ffd982";
    const x = checkpoint.x * width;
    const y = checkpoint.y * height;

    context.save();
    context.translate(x, y);
    context.strokeStyle = checkpoint.reached ? "rgba(119, 234, 201, 0.48)" : "rgba(255, 217, 130, 0.86)";
    context.lineWidth = Math.max(1.2, radius * 0.08);
    context.shadowColor = color;
    context.shadowBlur = checkpoint.reached ? radius * 0.3 : radius * 0.8;
    context.setLineDash(checkpoint.reached ? [] : [4, 5]);
    context.beginPath();
    context.arc(0, 0, radius * (1.2 + pulse), 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);

    if (checkpoint.reached) {
      context.strokeStyle = color;
      context.lineWidth = Math.max(1.5, radius * 0.16);
      context.beginPath();
      context.moveTo(-radius * 0.35, 0);
      context.lineTo(-radius * 0.08, radius * 0.27);
      context.lineTo(radius * 0.4, -radius * 0.28);
      context.stroke();
    } else {
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(0, -radius * 0.52);
      context.lineTo(radius * 0.4, 0);
      context.lineTo(0, radius * 0.52);
      context.lineTo(-radius * 0.4, 0);
      context.closePath();
      context.fill();
    }

    context.shadowBlur = 0;
    context.fillStyle = checkpoint.reached ? "rgba(145, 245, 220, 0.7)" : "#fff0c7";
    context.font = "8px Consolas, 'Courier New', monospace";
    context.textAlign = "center";
    context.fillText(`CP ${index + 1}`, 0, radius * 2.15);
    context.restore();
  });
}

function drawCollectibles(time) {
  if (missionStartedAt === null) {
    return;
  }

  const minDimension = Math.min(width, height);
  collectibles.forEach((item) => {
    if (item.collected) {
      return;
    }

    const radius = item.radiusFactor * minDimension;
    const rotation = reducedMotion.matches ? item.rotation : item.rotation + time * 0.00035;
    const pulse = reducedMotion.matches ? 0 : (Math.sin(time / 260 + item.phase) + 1) * 0.12;
    const isCrystal = item.type === "crystal";
    const glowColor = isCrystal ? "rgba(91, 225, 255, 0.34)" : "rgba(255, 230, 153, 0.42)";
    const glowEdgeColor = isCrystal ? "rgba(63, 180, 255, 0.14)" : "rgba(255, 203, 105, 0.15)";
    const glowRadius = radius * (2.8 + pulse);

    context.save();
    context.translate(item.x * width, item.y * height);
    context.rotate(rotation);

    const glow = context.createRadialGradient(0, 0, radius * 0.15, 0, 0, glowRadius);
    glow.addColorStop(0, glowColor);
    glow.addColorStop(0.35, glowEdgeColor);
    glow.addColorStop(1, isCrystal ? "rgba(63, 180, 255, 0)" : "rgba(255, 203, 105, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, 0, glowRadius, 0, Math.PI * 2);
    context.fill();

    if (isCrystal) {
      context.shadowColor = "#5ce8ff";
      context.shadowBlur = radius * 0.95;
      context.lineWidth = Math.max(1, radius * 0.1);
      context.strokeStyle = "#a9f6ff";
      const crystalFill = context.createLinearGradient(-radius, -radius, radius, radius);
      crystalFill.addColorStop(0, "#e5ffff");
      crystalFill.addColorStop(0.42, "#59e5ff");
      crystalFill.addColorStop(1, "#3d8cff");
      context.fillStyle = crystalFill;
      context.beginPath();
      context.moveTo(0, -radius * 1.15);
      context.lineTo(radius * 0.68, -radius * 0.42);
      context.lineTo(radius * 0.5, radius * 0.66);
      context.lineTo(0, radius * 1.15);
      context.lineTo(-radius * 0.5, radius * 0.66);
      context.lineTo(-radius * 0.68, -radius * 0.42);
      context.closePath();
      context.fill();
      context.stroke();

      context.shadowBlur = 0;
      context.fillStyle = "rgba(232, 255, 255, 0.78)";
      context.beginPath();
      context.moveTo(0, -radius * 1.02);
      context.lineTo(0, radius * 0.98);
      context.lineTo(-radius * 0.5, radius * 0.58);
      context.lineTo(-radius * 0.62, -radius * 0.38);
      context.closePath();
      context.fill();
      context.strokeStyle = "rgba(225, 255, 255, 0.78)";
      context.lineWidth = Math.max(1, radius * 0.07);
      context.beginPath();
      context.moveTo(0, -radius * 0.98);
      context.lineTo(radius * 0.52, -radius * 0.37);
      context.lineTo(0, radius * 0.98);
      context.stroke();
    } else {
      context.shadowColor = "#ffe69c";
      context.shadowBlur = radius * 0.8;
      context.fillStyle = "#fff4c4";
      context.strokeStyle = "#ffc96a";
      context.lineWidth = Math.max(1, radius * 0.12);
      context.beginPath();
      for (let point = 0; point < 10; point += 1) {
        const pointRadius = point % 2 === 0 ? radius : radius * 0.44;
        const angle = (point / 10) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * pointRadius;
        const y = Math.sin(angle) * pointRadius;
        if (point === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      }
      context.closePath();
      context.fill();
      context.stroke();
    }
    context.restore();
  });
}

function drawPowerupPickups(time) {
  if (missionStartedAt === null) {
    return;
  }

  const minDimension = Math.min(width, height);
  powerupPickups.forEach((pickup) => {
    if (pickup.collected) {
      return;
    }

    const radius = pickup.radiusFactor * minDimension;
    const powerup = POWERUP_TYPES[pickup.type];
    const rotation = reducedMotion.matches ? pickup.rotation : pickup.rotation + time * 0.00028;
    const pulse = reducedMotion.matches ? 0 : (Math.sin(time / 300 + pickup.phase) + 1) * 0.12;

    context.save();
    context.translate(pickup.x * width, pickup.y * height);
    context.rotate(rotation);
    context.shadowColor = powerup.color;
    context.shadowBlur = radius * 1.1;
    const glow = context.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * (2.5 + pulse));
    glow.addColorStop(0, powerup.color);
    glow.addColorStop(0.35, "rgba(91, 94, 172, 0.24)");
    glow.addColorStop(1, "rgba(91, 94, 172, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, 0, radius * (2.5 + pulse), 0, Math.PI * 2);
    context.fill();

    context.lineWidth = Math.max(1.2, radius * 0.11);
    context.strokeStyle = powerup.color;
    context.fillStyle = "rgba(13, 16, 38, 0.9)";
    context.beginPath();
    context.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.lineWidth = Math.max(1.4, radius * 0.12);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();

    if (pickup.type === "shield") {
      context.moveTo(0, -radius * 0.52);
      context.lineTo(radius * 0.4, -radius * 0.31);
      context.lineTo(radius * 0.34, radius * 0.18);
      context.lineTo(0, radius * 0.53);
      context.lineTo(-radius * 0.34, radius * 0.18);
      context.lineTo(-radius * 0.4, -radius * 0.31);
      context.closePath();
      context.stroke();
    } else if (pickup.type === "speedBoost") {
      context.moveTo(radius * 0.08, -radius * 0.55);
      context.lineTo(-radius * 0.3, radius * 0.03);
      context.lineTo(-radius * 0.03, radius * 0.03);
      context.lineTo(-radius * 0.14, radius * 0.55);
      context.lineTo(radius * 0.34, -radius * 0.12);
      context.lineTo(radius * 0.08, -radius * 0.12);
      context.closePath();
      context.stroke();
    } else {
      context.arc(0, 0, radius * 0.38, -Math.PI * 0.68, Math.PI * 0.68);
      context.moveTo(radius * 0.18, radius * 0.28);
      context.lineTo(radius * 0.42, radius * 0.3);
      context.lineTo(radius * 0.34, radius * 0.08);
    }
    context.stroke();
    context.restore();
  });
}

function drawCollectionEffects(time) {
  collectionEffects = collectionEffects.filter(
    (effect) => time - effect.startedAt < COLLECTION_EFFECT_DURATION,
  );
  const minDimension = Math.min(width, height);

  collectionEffects.forEach((effect) => {
    const progress = reducedMotion.matches
      ? 0
      : (time - effect.startedAt) / COLLECTION_EFFECT_DURATION;
    const isCrystal = effect.type === "crystal";
    const color = isCrystal ? "104, 232, 255" : "255, 224, 142";
    const centerX = effect.x * width;
    const centerY = effect.y * height;
    const ringRadius = minDimension * (reducedMotion.matches ? 0.045 : 0.012 + progress * 0.075);
    const alpha = reducedMotion.matches ? 0.7 : 1 - progress;

    context.save();
    context.globalAlpha = alpha;
    context.strokeStyle = `rgba(${color}, 0.9)`;
    context.lineWidth = Math.max(1.5, minDimension * 0.003);
    context.shadowColor = `rgb(${color})`;
    context.shadowBlur = minDimension * 0.018;
    context.beginPath();
    context.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
    context.stroke();
    context.shadowBlur = 0;
    effect.particles.forEach((particle) => {
      const distance = minDimension * (reducedMotion.matches ? 0.06 : 0.015 + progress * particle.distance);
      const x = centerX + Math.cos(particle.angle) * distance;
      const y = centerY + Math.sin(particle.angle) * distance;
      context.fillStyle = `rgba(${color}, 0.95)`;
      context.beginPath();
      context.arc(x, y, Math.max(1, minDimension * 0.004), 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  });
}

function drawBlackHole(time) {
  const { x: centerX, y: centerY } = getBlackHolePosition();
  const radius = Math.min(width, height) * 0.135;
  const pulse = reducedMotion.matches ? 0 : Math.sin(time / 1200) * 0.035;
  const rotation = reducedMotion.matches ? 0 : time * 0.00012;

  context.save();
  context.translate(centerX, centerY);

  const halo = context.createRadialGradient(0, 0, radius * 0.6, 0, 0, radius * 3.2);
  halo.addColorStop(0, "rgba(13, 9, 28, 0)");
  halo.addColorStop(0.38, "rgba(130, 86, 220, 0.08)");
  halo.addColorStop(0.57, "rgba(194, 129, 255, 0.24)");
  halo.addColorStop(0.72, "rgba(93, 99, 213, 0.08)");
  halo.addColorStop(1, "rgba(20, 20, 60, 0)");
  context.fillStyle = halo;
  context.beginPath();
  context.arc(0, 0, radius * 3.2, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.rotate(-0.2 + rotation);
  context.scale(1, 0.36);

  const diskGlow = context.createRadialGradient(0, 0, radius * 0.72, 0, 0, radius * 2.45);
  diskGlow.addColorStop(0, "rgba(45, 28, 90, 0)");
  diskGlow.addColorStop(0.55, "rgba(144, 83, 227, 0.13)");
  diskGlow.addColorStop(0.82, "rgba(255, 153, 222, 0.22)");
  diskGlow.addColorStop(1, "rgba(64, 117, 244, 0)");
  context.fillStyle = diskGlow;
  context.beginPath();
  context.ellipse(0, 0, radius * 2.45, radius * 1.4, 0, 0, Math.PI * 2);
  context.fill();

  const ringGradient = context.createLinearGradient(-radius * 2.2, 0, radius * 2.2, 0);
  ringGradient.addColorStop(0, "rgba(114, 139, 255, 0.28)");
  ringGradient.addColorStop(0.25, "rgba(187, 124, 255, 0.88)");
  ringGradient.addColorStop(0.48, "rgba(255, 228, 255, 0.96)");
  ringGradient.addColorStop(0.68, "rgba(255, 163, 211, 0.86)");
  ringGradient.addColorStop(1, "rgba(126, 128, 255, 0.3)");
  context.strokeStyle = ringGradient;
  context.lineWidth = Math.max(2, radius * 0.1);
  context.shadowColor = "#ca86ff";
  context.shadowBlur = radius * 0.72;
  context.beginPath();
  context.ellipse(0, 0, radius * (2.05 + pulse), radius * 1.28, 0, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = "rgba(255, 221, 255, 0.83)";
  context.lineWidth = Math.max(1, radius * 0.025);
  context.shadowBlur = radius * 0.35;
  context.beginPath();
  context.ellipse(0, 0, radius * 1.78, radius * 1.1, 0, Math.PI, Math.PI * 2);
  context.stroke();

  for (let particle = 0; particle < 18; particle += 1) {
    const angle = (particle / 18) * Math.PI * 2 + rotation * 4.2;
    const x = Math.cos(angle) * radius * 2.03;
    const y = Math.sin(angle) * radius * 1.27;
    const particleSize = radius * (particle % 4 === 0 ? 0.042 : 0.022);

    context.beginPath();
    context.strokeStyle = "rgba(255, 215, 255, 0.52)";
    context.lineWidth = Math.max(1, radius * 0.018);
    context.shadowBlur = radius * 0.24;
    context.ellipse(
      0,
      0,
      radius * 2.03,
      radius * 1.27,
      0,
      angle - 0.055,
      angle + 0.025,
    );
    context.stroke();
    context.beginPath();
    context.fillStyle = particle % 3 === 0 ? "#fff0ff" : "#c8b4ff";
    context.arc(x, y, particleSize, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.save();
  context.rotate(-0.2 + rotation * 0.55);
  context.scale(1, 0.78);
  context.strokeStyle = "rgba(171, 201, 255, 0.78)";
  context.lineWidth = Math.max(1, radius * 0.018);
  context.shadowColor = "#9cbeff";
  context.shadowBlur = radius * 0.3;
  context.beginPath();
  context.ellipse(0, 0, radius * 1.32, radius * 1.32, 0, Math.PI * 1.08, Math.PI * 1.92);
  context.stroke();
  context.restore();

  const core = context.createRadialGradient(-radius * 0.23, -radius * 0.28, 0, 0, 0, radius * 1.12);
  core.addColorStop(0, "#010108");
  core.addColorStop(0.76, "#03030b");
  core.addColorStop(0.9, "#0b0716");
  core.addColorStop(1, "rgba(187, 126, 255, 0.78)");
  context.fillStyle = core;
  context.shadowColor = "rgba(196, 132, 255, 0.62)";
  context.shadowBlur = radius * 0.65;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.strokeStyle = "rgba(255, 231, 255, 0.9)";
  context.lineWidth = Math.max(1.5, radius * 0.025);
  context.shadowColor = "#f4caff";
  context.shadowBlur = radius * 0.4;
  context.arc(0, 0, radius * 1.015, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function getFlightInput() {
  let x = 0;
  let y = 0;

  if (pressedKeys.has("arrowleft") || pressedKeys.has("a") || pressedControls.has("left")) x -= 1;
  if (pressedKeys.has("arrowright") || pressedKeys.has("d") || pressedControls.has("right")) x += 1;
  if (pressedKeys.has("arrowup") || pressedKeys.has("w") || pressedControls.has("up")) y -= 1;
  if (pressedKeys.has("arrowdown") || pressedKeys.has("s") || pressedControls.has("down")) y += 1;

  const activeSwipe =
    swipe || (swipeImpulse && performance.now() < swipeImpulse.expiresAt ? swipeImpulse : null);
  if (activeSwipe) {
    x += activeSwipe.x;
    y += activeSwipe.y;
  }

  const magnitude = Math.hypot(x, y);
  if (magnitude > 1) {
    x /= magnitude;
    y /= magnitude;
  }
  return { x, y };
}

function isPlayerMoving() {
  return Math.abs(player.velocityX) > 0.0005 || Math.abs(player.velocityY) > 0.0005;
}

function getShipScale() {
  const fitScale = Math.min(width / 850, height / 500);
  return Math.max(0.6, Math.min(1.15, fitScale));
}

function constrainPlayer() {
  if (!width || !height) {
    return;
  }
  const scale = getShipScale();
  const marginX = (36 * scale + 8) / width;
  const marginY = (20 * scale + 8) / height;
  if (player.x < marginX || player.x > 1 - marginX) player.velocityX = 0;
  if (player.y < marginY || player.y > 1 - marginY) player.velocityY = 0;
  player.x = Math.max(marginX, Math.min(1 - marginX, player.x));
  player.y = Math.max(marginY, Math.min(1 - marginY, player.y));
}

function updatePlayer(delta, time) {
  if (!width || !height || (missionStartedAt !== null && missionState !== "active")) {
    return;
  }

  updatePowerupHud(time);
  const seconds = delta / 1000;
  const input = getFlightInput();
  const speedMultiplier = isPowerupActive("speedBoost", time) ? POWERUP_SPEED_MULTIPLIER : 1;
  const speed = Math.min(width, height) * 0.68 * speedMultiplier;
  const easing = 1 - Math.exp(-(input.x || input.y ? 8 : 4.5) * seconds);
  const targetVelocityX = (input.x * speed) / width;
  const targetVelocityY = (input.y * speed) / height;

  player.velocityX += (targetVelocityX - player.velocityX) * easing;
  player.velocityY += (targetVelocityY - player.velocityY) * easing;

  if (missionStartedAt !== null) {
    const blackHole = getBlackHolePosition();
    const deltaX = blackHole.x - player.x * width;
    const deltaY = blackHole.y - player.y * height;
    const distance = Math.hypot(deltaX, deltaY);
    const progress = getGravityProgress(time);
    const fieldRadius = getGravityFieldRadius(progress);

    if (distance > 0 && distance < fieldRadius) {
      const falloff = 1 - distance / fieldRadius;
      const resistance = isPowerupActive("gravityResistance", time)
        ? GRAVITY_RESISTANCE_MULTIPLIER
        : 1;
      const acceleration =
        Math.min(width, height) *
        getLevelConfig().gravityAccelerationFactor *
        progress *
        falloff *
        resistance;
      player.velocityX += ((deltaX / distance) * acceleration * seconds) / width;
      player.velocityY += ((deltaY / distance) * acceleration * seconds) / height;
    }

    const velocityX = player.velocityX * width;
    const velocityY = player.velocityY * height;
    const velocity = Math.hypot(velocityX, velocityY);
    if (velocity > speed) {
      player.velocityX = (velocityX / velocity) * (speed / width);
      player.velocityY = (velocityY / velocity) * (speed / height);
    }
  }

  player.x += player.velocityX * seconds;
  player.y += player.velocityY * seconds;
  player.bank += (input.x * -0.12 - player.bank) * easing;
  if (input.x !== 0) {
    player.facing = Math.sign(input.x);
  }
  if (!input.x && Math.abs(player.velocityX) < 0.0005) player.velocityX = 0;
  if (!input.y && Math.abs(player.velocityY) < 0.0005) player.velocityY = 0;
  constrainPlayer();
  if (missionState === "active") {
    updateObstacles(delta, time);
    updateShiftingGates(time);
    updateScoring(delta, time);
    updatePowerupPickups(time);
    updateLevelThreeTasks(time);
    missionTimeRemaining = Math.max(0, missionTimeRemaining - delta);
    updateMissionTimer();
    if (!updateSurvival(delta, time) && missionTimeRemaining === 0) {
      finishMission(false, time, "timeout");
    }
  }
}

function drawShip(time) {
  const scale = getShipScale();
  const bob = reducedMotion.matches ? 0 : Math.sin(time / 440) * 1.5;
  const enginePulse = reducedMotion.matches ? 0.9 : 0.78 + (Math.sin(time / 85) + 1) * 0.14;
  const speedBoostActive = isPowerupActive("speedBoost", time);
  const speedRatio = Math.min(
    1,
    Math.hypot(player.velocityX * width, player.velocityY * height) /
      Math.min(width, height) /
      0.68,
  );

  context.save();
  context.translate(player.x * width, player.y * height + bob);
  context.rotate(player.bank);
  context.scale(player.facing * scale, scale);

  const flameLength = 12 + enginePulse * 8 + speedRatio * 15;
  const flame = context.createLinearGradient(-30, 0, -30 - flameLength, 0);
  flame.addColorStop(
    0,
    speedBoostActive ? "rgba(255, 238, 164, 0.98)" : "rgba(255, 222, 255, 0.9)",
  );
  flame.addColorStop(
    0.32,
    speedBoostActive ? "rgba(255, 169, 82, 0.9)" : "rgba(172, 129, 255, 0.8)",
  );
  flame.addColorStop(
    1,
    speedBoostActive ? "rgba(255, 120, 69, 0)" : "rgba(81, 160, 255, 0)",
  );
  context.fillStyle = flame;
  context.beginPath();
  context.moveTo(-26, -3.2);
  context.lineTo(-26 - flameLength, 0);
  context.lineTo(-26, 3.2);
  context.closePath();
  context.fill();

  const engineGlow = context.createRadialGradient(-37, 0, 1, -37, 0, 46);
  engineGlow.addColorStop(0, `rgba(255, 171, 255, ${0.22 + enginePulse * 0.2})`);
  engineGlow.addColorStop(1, "rgba(133, 100, 255, 0)");
  context.fillStyle = engineGlow;
  context.beginPath();
  context.arc(-37, 0, 46, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(186, 152, 255, 0.22)";
  context.lineWidth = 1;
  context.setLineDash([3, 7]);
  context.beginPath();
  context.moveTo(-145, 0);
  context.lineTo(-38, 0);
  context.stroke();
  context.setLineDash([]);

  context.shadowColor = "rgba(174, 137, 255, 0.7)";
  context.shadowBlur = 17;
  context.fillStyle = "#d9d2ff";
  context.strokeStyle = "#a58bff";
  context.lineWidth = 1.2;
  context.beginPath();
  context.moveTo(31, 0);
  context.lineTo(3, -9);
  context.lineTo(-24, -6);
  context.lineTo(-32, 0);
  context.lineTo(-24, 6);
  context.lineTo(3, 9);
  context.closePath();
  context.fill();
  context.stroke();

  context.shadowBlur = 5;
  context.fillStyle = "#8b74ec";
  context.beginPath();
  context.moveTo(4, -7);
  context.lineTo(-9, -17);
  context.lineTo(-7, -5);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(4, 7);
  context.lineTo(-9, 17);
  context.lineTo(-7, 5);
  context.closePath();
  context.fill();

  context.fillStyle = "#fff";
  context.beginPath();
  context.arc(15, 0, 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPowerupAura(time) {
  const shieldActive = isPowerupActive("shield", time);
  const resistanceActive = isPowerupActive("gravityResistance", time);
  if (!shieldActive && !resistanceActive) {
    return;
  }

  const minDimension = Math.min(width, height);
  const bob = reducedMotion.matches ? 0 : Math.sin(time / 440) * 1.5;
  const pulse = reducedMotion.matches ? 0 : (Math.sin(time / 160) + 1) * 0.04;
  context.save();
  context.translate(player.x * width, player.y * height + bob);

  if (shieldActive) {
    const radius = minDimension * (0.055 + pulse);
    context.strokeStyle = POWERUP_TYPES.shield.color;
    context.fillStyle = "rgba(120, 247, 231, 0.08)";
    context.shadowColor = POWERUP_TYPES.shield.color;
    context.shadowBlur = minDimension * 0.025;
    context.lineWidth = Math.max(1.5, minDimension * 0.004);
    context.beginPath();
    context.ellipse(0, 0, radius * 1.2, radius, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }

  if (resistanceActive) {
    const radius = minDimension * (0.075 + pulse);
    context.strokeStyle = POWERUP_TYPES.gravityResistance.color;
    context.shadowColor = POWERUP_TYPES.gravityResistance.color;
    context.shadowBlur = minDimension * 0.02;
    context.lineWidth = Math.max(1, minDimension * 0.0025);
    context.setLineDash(reducedMotion.matches ? [] : [5, 6]);
    context.beginPath();
    context.ellipse(
      0,
      0,
      radius * 1.4,
      radius,
      reducedMotion.matches ? 0 : time * 0.0004,
      0,
      Math.PI * 2,
    );
    context.stroke();
    context.setLineDash([]);
  }

  context.restore();
}

function drawScene(time, delta) {
  if (!width || !height) {
    return;
  }

  updatePlayer(delta, time);
  drawBackground(time);
  drawDistantGalaxy(time);
  drawGravityField(time);
  drawSafeDestination(time);
  drawShiftingGates(time);
  drawShootingStar(time);
  drawPlanets(time);
  drawObstacles(time);
  drawCheckpoints(time);
  drawCollectibles(time);
  drawPowerupPickups(time);
  drawBlackHole(time);
  drawShip(time);
  drawPowerupAura(time);
  drawCollectionEffects(time);

  if (!reducedMotion.matches) {
    stars.forEach((star) => {
      star.x -= (star.speed * delta) / 1000;
      if (star.x < 0) star.x += width;
    });
  }
}

function animate(time) {
  animationFrame = 0;
  if (missionState === "paused") {
    return;
  }
  const gameTime = time - pausedDuration;
  const delta = lastFrameTime ? Math.min(gameTime - lastFrameTime, 40) : 16.67;
  lastFrameTime = gameTime;
  drawScene(gameTime, delta);
  const input = getFlightInput();
  if (!reducedMotion.matches || !missionScreen.hidden || input.x || input.y || isPlayerMoving()) {
    animationFrame = window.requestAnimationFrame(animate);
  }
}

function startAnimation() {
  if (!animationFrame && !document.hidden && missionState !== "paused") {
    lastFrameTime = 0;
    animationFrame = window.requestAnimationFrame(animate);
  }
}

function clearFlightInput() {
  pressedKeys.clear();
  pressedControls.clear();
  swipe = null;
  swipeImpulse = null;
  document.querySelectorAll(".touch-control").forEach((control) => {
    control.classList.remove("is-active");
  });
  player.velocityX = 0;
  player.velocityY = 0;
  player.bank = 0;
}

function pauseMission() {
  if (missionState !== "active") {
    return;
  }

  missionState = "paused";
  pauseStartedAt = performance.now();
  clearFlightInput();
  pauseOverlay.hidden = false;
  document.body.classList.add("is-mission-paused");
  systemStatus.textContent = "MISSION PAUSED";
  if (animationFrame) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }
  resumeButton.focus();
}

function resumeMission() {
  if (missionState !== "paused" || pauseStartedAt === null) {
    return;
  }

  pausedDuration += performance.now() - pauseStartedAt;
  pauseStartedAt = null;
  missionState = "active";
  pauseOverlay.hidden = true;
  document.body.classList.remove("is-mission-paused");
  systemStatus.textContent = "MISSION IN PROGRESS";
  startAnimation();
  pauseButton.focus();
}

function formatSector(sector) {
  return String(sector).padStart(2, "0");
}

function showMenu() {
  clearFlightInput();
  pausedDuration = 0;
  pauseStartedAt = null;
  pauseOverlay.hidden = true;
  document.body.classList.remove("is-mission-paused");
  missionStartedAt = null;
  missionEndedAt = null;
  missionState = "ready";
  integrity = 100;
  obstacles = [];
  shiftingGates = [];
  obstacleImpactUntil = 0;
  collectibles = [];
  collectionEffects = [];
  powerupPickups = [];
  activePowerups = {};
  checkpoints = [];
  missionScore = 0;
  survivalScoreRemainder = 0;
  completedLevelThreeTasks = new Set();
  missionTimeRemaining = getLevelConfig().missionTimeLimitSeconds * 1000;
  updateMissionTimer();
  scoreToastUntil = 0;
  scoreToast.hidden = true;
  updatePowerupHud(performance.now());
  updateScoreHud();
  updateLevelThreeTasks(performance.now());
  updateMissionHud(0, false);
  victoryScreen.hidden = true;
  gameOverScreen.hidden = true;
  menuScreen.hidden = false;
  missionScreen.hidden = true;
  systemStatus.textContent = "FLIGHT SYSTEMS ONLINE";
  if (reducedMotion.matches) {
    drawScene(performance.now(), 0);
  }
}

function startMission() {
  if (selectedSector > unlockedLevel) {
    showProgressMessage(
      `Level ${formatSector(selectedSector)} is locked. Complete Level ${formatSector(unlockedLevel)} to unlock it.`,
    );
    return;
  }

  clearFlightInput();
  pausedDuration = 0;
  pauseStartedAt = null;
  pauseOverlay.hidden = true;
  document.body.classList.remove("is-mission-paused");
  player.x = 0.25;
  player.y = 0.72;
  player.facing = 1;
  integrity = 100;
  missionScore = 0;
  survivalScoreRemainder = 0;
  completedLevelThreeTasks = new Set();
  collectionEffects = [];
  powerupPickups = [];
  activePowerups = {};
  obstacleImpactUntil = 0;
  scoreToastUntil = 0;
  scoreToast.hidden = true;
  missionStartedAt = performance.now();
  updatePowerupHud(missionStartedAt);
  missionEndedAt = null;
  missionState = "active";
  missionTimeRemaining = getLevelConfig().missionTimeLimitSeconds * 1000;
  updateMissionTimer();
  victoryScreen.hidden = true;
  gameOverScreen.hidden = true;
  missionScreen.classList.remove("in-danger");
  missionScreen.classList.remove("has-impact");
  menuScreen.hidden = true;
  missionScreen.hidden = false;
  missionScreen.dataset.sector = String(selectedSector);
  levelTaskPanel.hidden = selectedSector !== 3;
  missionSector.textContent = formatSector(selectedSector);
  missionDescription.textContent = getLevelConfig().description;
  checkpoints = createCheckpoints();
  shiftingGates = createShiftingGates();
  createObstacles();
  collectibles = createCollectibles();
  powerupPickups = createPowerupPickups();
  scoreToast.hidden = true;
  updateScoreHud();
  updateLevelThreeTasks(missionStartedAt);
  updateMissionHud(0, false);
  systemStatus.textContent = "MISSION IN PROGRESS";
  startAnimation();
  pauseButton.focus();
}

function launchMission() {
  startMission();
}

function renderLevelOptions() {
  for (let sector = 1; sector <= 9; sector += 1) {
    const option = document.createElement("button");
    option.className = "level-option";
    option.type = "button";
    option.dataset.sector = String(sector);
    const number = document.createElement("span");
    number.textContent = formatSector(sector);
    option.append(number);
    const levelLabel =
      sector === 1 ? "BEGINNER" : sector === 2 ? "CHALLENGE" : sector === 3 ? "EXPERT" : "";
    const levelBadge = document.createElement("span");
    levelBadge.className = "level-badge";
    if (sector === 2) {
      levelBadge.classList.add("is-challenge");
    }
    levelBadge.textContent = levelLabel;
    option.append(levelBadge);
    levelGrid.append(option);
  }
  updateSelectedSector();
}

function updateSelectedSector() {
  selectedSectorLabel.textContent = formatSector(selectedSector);
  levelGrid.querySelectorAll(".level-option").forEach((option) => {
    const sector = Number(option.dataset.sector);
    const isSelected = sector === selectedSector;
    const isUnlocked = sector <= unlockedLevel;
    const label =
      sector === 1 ? "BEGINNER" : sector === 2 ? "CHALLENGE" : sector === 3 ? "EXPERT" : "";
    const lockReason =
      sector === 2
        ? "Complete Level 1 to unlock."
        : sector === 3
          ? "Complete Level 2 to unlock."
          : "Coming soon.";
    const badge = option.querySelector(".level-badge");
    option.disabled = !isUnlocked;
    option.classList.toggle("is-locked", !isUnlocked);
    option.classList.toggle("is-selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
    option.setAttribute(
      "aria-label",
      isUnlocked
        ? `Level ${formatSector(sector)}${label ? ` - ${label}` : ""}`
        : `Level ${formatSector(sector)} locked. ${lockReason}`,
    );
    option.title = isUnlocked
      ? `Level ${formatSector(sector)}${label ? ` - ${label}` : ""}`
      : lockReason;
    badge.textContent = isUnlocked ? label : "LOCKED";
    badge.classList.toggle("is-locked", !isUnlocked);
    badge.classList.toggle("is-challenge", sector === 2);
  });
}

function setSoundButtonState(isEnabled) {
  soundEnabled = isEnabled;
  [soundButton, missionSoundButton].forEach((button) => {
    button.setAttribute("aria-pressed", String(isEnabled));
  });
  soundLabel.textContent = isEnabled ? "SOUND ON" : "SOUND OFF";
  soundIcon.textContent = isEnabled ? "♫" : "♪";
  missionSoundLabel.textContent = isEnabled ? "SOUND ON" : "SOUND OFF";
  missionSoundIcon.textContent = isEnabled ? "♫" : "♪";
}

function setSoundButtonsDisabled(disabled) {
  soundButton.disabled = disabled;
  missionSoundButton.disabled = disabled;
}

function playTone(frequency, duration, volume, waveform = "sine", delay = 0, endFrequency = null) {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") {
    return;
  }

  const startAt = audioContext.currentTime + delay;
  const endAt = startAt + duration;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, endAt);
  }
  envelope.gain.setValueAtTime(0.0001, startAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startAt + Math.min(0.025, duration * 0.25));
  envelope.gain.exponentialRampToValueAtTime(0.0001, endAt);
  oscillator.connect(envelope);
  envelope.connect(audioContext.destination);
  oscillator.addEventListener(
    "ended",
    () => {
      oscillator.disconnect();
      envelope.disconnect();
    },
    { once: true },
  );
  oscillator.start(startAt);
  oscillator.stop(endAt + 0.02);
}

function playButtonSound() {
  playTone(660, 0.08, 0.014, "triangle");
  playTone(990, 0.1, 0.008, "sine", 0.035);
}

function playCollectionSound(type) {
  const isCrystal = type === "crystal";
  playTone(
    isCrystal ? 880 : 660,
    0.2,
    isCrystal ? 0.035 : 0.024,
    isCrystal ? "sine" : "triangle",
    0,
    isCrystal ? 1320 : 990,
  );
}

function playPowerupSound(type) {
  const frequency = type === "shield" ? 660 : type === "speedBoost" ? 740 : 520;
  playTone(frequency, 0.24, 0.03, "sine");
  playTone(frequency * 1.5, 0.3, 0.018, "triangle", 0.08);
}

function playCollisionSound() {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") {
    return;
  }

  const now = audioContext.currentTime;
  if (now - lastCollisionSoundAt < 0.18) {
    return;
  }
  lastCollisionSoundAt = now;
  playTone(112, 0.24, 0.04, "sawtooth", 0, 48);
  playTone(175, 0.12, 0.014, "triangle");
}

function playMissionResultSound(succeeded) {
  const notes = succeeded ? [523.25, 659.25, 783.99, 1046.5] : [392, 311.13, 233.08];
  notes.forEach((note, index) => {
    playTone(
      note,
      succeeded ? 0.32 : 0.38,
      succeeded ? 0.026 : 0.022,
      succeeded ? "sine" : "triangle",
      index * 0.12,
      succeeded ? note * 1.04 : note * 0.78,
    );
  });
}

function playSpaceMusic() {
  if (!soundEnabled || !audioContext) {
    musicTimeoutId = null;
    return;
  }

  if (audioContext.state === "running") {
    const note = SPACE_MUSIC_NOTES[musicStep % SPACE_MUSIC_NOTES.length];
    playTone(note, 0.68, 0.012, "sine");

    if (musicStep % 4 === 0) {
      const chordRoots = [110, 130.81, 146.83, 98];
      const root = chordRoots[Math.floor(musicStep / 4) % chordRoots.length];
      playTone(root, 2.9, 0.007, "triangle");
      playTone(root * 1.5, 2.3, 0.004, "sine", 0.04);
    }
    musicStep += 1;
  }

  musicTimeoutId = window.setTimeout(playSpaceMusic, SPACE_MUSIC_STEP_INTERVAL);
}

function stopSpaceMusic() {
  if (musicTimeoutId !== null) {
    window.clearTimeout(musicTimeoutId);
    musicTimeoutId = null;
  }
  musicStep = 0;
}

async function toggleSound() {
  setSoundButtonsDisabled(true);
  audioStatus.textContent = "";

  if (soundEnabled) {
    const activeContext = audioContext;
    stopSpaceMusic();
    ambientOscillators.forEach((oscillator) => oscillator.stop());
    ambientOscillators = [];
    audioContext = null;
    setSoundButtonState(false);
    if (activeContext) {
      try {
        await activeContext.close();
      } catch (error) {
        audioStatus.textContent = `Unable to stop sound: ${error.message}`;
      }
    }
    setSoundButtonsDisabled(false);
    return;
  }

  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    audioStatus.textContent = "Audio is not supported in this browser.";
    setSoundButtonsDisabled(false);
    return;
  }

  try {
    const activeContext = new AudioContextConstructor();
    audioContext = activeContext;
    const volume = activeContext.createGain();
    volume.gain.value = 0.006;
    volume.connect(activeContext.destination);

    const bass = activeContext.createOscillator();
    bass.type = "sine";
    bass.frequency.value = 55;
    bass.connect(volume);
    bass.start();
    ambientOscillators.push(bass);

    const overTone = activeContext.createOscillator();
    overTone.type = "sine";
    overTone.frequency.value = 82.41;
    overTone.connect(volume);
    overTone.start();
    ambientOscillators.push(overTone);

    await activeContext.resume();
    setSoundButtonState(true);
    lastCollisionSoundAt = -Infinity;
    playSpaceMusic();
  } catch (error) {
    let message = `Unable to enable sound: ${error.message}`;
    if (audioContext) {
      stopSpaceMusic();
      ambientOscillators.forEach((oscillator) => oscillator.stop());
      ambientOscillators = [];
      try {
        await audioContext.close();
      } catch (closeError) {
        message += ` Audio cleanup failed: ${closeError.message}`;
      }
      audioContext = null;
    }
    audioStatus.textContent = message;
    setSoundButtonState(false);
  } finally {
    setSoundButtonsDisabled(false);
  }
}

document.querySelector("#play-button").addEventListener("click", launchMission);
pauseButton.addEventListener("click", pauseMission);
resumeButton.addEventListener("click", resumeMission);
document.querySelector("#restart-button").addEventListener("click", startMission);
document.querySelector("#pause-menu-button").addEventListener("click", showMenu);
document.querySelector("#return-button").addEventListener("click", showMenu);
victoryPlayAgain.addEventListener("click", startMission);
document.querySelector("#victory-main-menu").addEventListener("click", showMenu);
gameOverPlayAgain.addEventListener("click", startMission);
document.querySelector("#game-over-main-menu").addEventListener("click", showMenu);
document.querySelector("#home-link").addEventListener("click", (event) => {
  event.preventDefault();
  showMenu();
});
document.querySelector("#how-to-play-button").addEventListener("click", () => {
  howToPlayDialog.showModal();
});
document.querySelector("#level-select-button").addEventListener("click", () => {
  levelSelectDialog.showModal();
});
soundButton.addEventListener("click", toggleSound);
missionSoundButton.addEventListener("click", toggleSound);
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest("button");
  if (
    !button ||
    button.disabled ||
    button === soundButton ||
    button === missionSoundButton ||
    button.classList.contains("touch-control")
  ) {
    return;
  }
  playButtonSound();
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

for (const dialog of [howToPlayDialog, levelSelectDialog]) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

levelGrid.addEventListener("click", (event) => {
  const option = event.target.closest(".level-option");
  if (!option || option.disabled) {
    return;
  }
  selectedSector = Number(option.dataset.sector);
  updateSelectedSector();
  levelSelectDialog.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !howToPlayDialog.open && !levelSelectDialog.open) {
    showMenu();
    return;
  }
  if (
    missionScreen.hidden ||
    missionState === "paused" ||
    howToPlayDialog.open ||
    levelSelectDialog.open
  ) {
    return;
  }

  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"].includes(key)) {
    event.preventDefault();
    pressedKeys.add(key);
    startAnimation();
  }
});

document.addEventListener("keyup", (event) => {
  pressedKeys.delete(event.key.toLowerCase());
});

document.querySelectorAll(".touch-control").forEach((control) => {
  const direction = control.dataset.flightControl;
  const releaseControl = (event) => {
    event.preventDefault();
    pressedControls.delete(direction);
    control.classList.remove("is-active");
  };

  control.addEventListener("pointerdown", (event) => {
    if (missionScreen.hidden || missionState !== "active") {
      return;
    }
    event.preventDefault();
    control.setPointerCapture(event.pointerId);
    pressedControls.add(direction);
    control.classList.add("is-active");
    startAnimation();
  });
  control.addEventListener("pointerup", releaseControl);
  control.addEventListener("pointercancel", releaseControl);
  control.addEventListener("lostpointercapture", releaseControl);
});

canvasFrame.addEventListener("pointerdown", (event) => {
  if (
    missionScreen.hidden ||
    missionState !== "active" ||
    event.button !== 0 ||
    event.target.closest("button, a, .mission-card")
  ) {
    return;
  }

  event.preventDefault();
  canvasFrame.setPointerCapture(event.pointerId);
  swipe = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    x: 0,
    y: 0,
  };
  startAnimation();
});

canvasFrame.addEventListener("pointermove", (event) => {
  if (!swipe || event.pointerId !== swipe.pointerId) {
    return;
  }

  event.preventDefault();
  const deltaX = event.clientX - swipe.startX;
  const deltaY = event.clientY - swipe.startY;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance === 0) {
    swipe.x = 0;
    swipe.y = 0;
    return;
  }

  const threshold = Math.max(18, Math.min(width, height) * 0.06);
  const strength = Math.min(1, distance / threshold);
  swipe.x = (deltaX / distance) * strength;
  swipe.y = (deltaY / distance) * strength;
});

function finishSwipe(event, allowImpulse) {
  if (!swipe || event.pointerId !== swipe.pointerId) {
    return;
  }

  event.preventDefault();
  const strength = Math.hypot(swipe.x, swipe.y);
  if (allowImpulse && strength >= 0.55) {
    swipeImpulse = {
      x: swipe.x / strength,
      y: swipe.y / strength,
      expiresAt: performance.now() + 300,
    };
  }
  swipe = null;
}

canvasFrame.addEventListener("pointerup", (event) => finishSwipe(event, true));
canvasFrame.addEventListener("pointercancel", (event) => finishSwipe(event, false));
canvasFrame.addEventListener("lostpointercapture", (event) => finishSwipe(event, false));

window.addEventListener("blur", clearFlightInput);

loadProgress();
renderLevelOptions();

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(canvas);
window.addEventListener("resize", resizeCanvas);

if (reducedMotion.matches) {
  resizeCanvas();
} else {
  startAnimation();
}

reducedMotion.addEventListener("change", () => {
  window.cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  if (reducedMotion.matches) {
    resizeCanvas();
    if (getFlightInput().x || getFlightInput().y || isPlayerMoving()) {
      startAnimation();
    }
  } else if (!document.hidden) {
    startAnimation();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    clearFlightInput();
  } else if (!reducedMotion.matches || getFlightInput().x || getFlightInput().y || isPlayerMoving()) {
    startAnimation();
  }
});
