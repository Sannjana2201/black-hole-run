const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const menuScreen = document.querySelector("#menu-screen");
const missionScreen = document.querySelector("#mission-screen");
const systemStatus = document.querySelector("#system-status-text");
const missionSector = document.querySelector("#mission-sector");
const selectedSectorLabel = document.querySelector("#selected-sector-label");
const levelGrid = document.querySelector("#level-grid");
const soundButton = document.querySelector("#sound-button");
const soundLabel = document.querySelector("#sound-label");
const soundIcon = document.querySelector("#sound-icon");
const audioStatus = document.querySelector("#audio-status");
const howToPlayDialog = document.querySelector("#how-to-play-dialog");
const levelSelectDialog = document.querySelector("#level-select-dialog");

let width = 0;
let height = 0;
let stars = [];
let animationFrame = 0;
let lastFrameTime = 0;
let selectedSector = 1;
let audioContext = null;
let ambientOscillators = [];
let soundEnabled = false;

function createStars() {
  const count = Math.max(90, Math.round((width * height) / 3600));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.25 + 0.25,
    alpha: Math.random() * 0.65 + 0.2,
    speed: Math.random() * 7 + 2,
    twinkle: Math.random() * Math.PI * 2,
  }));
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  createStars();

  if (reducedMotion.matches) {
    drawScene(0, 0);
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

  stars.forEach((star) => {
    const pulse = reducedMotion.matches ? 1 : 0.75 + Math.sin(time / 900 + star.twinkle) * 0.25;
    context.beginPath();
    context.fillStyle = `rgba(222, 220, 255, ${star.alpha * pulse})`;
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  });
}

function drawBlackHole(time) {
  const centerX = width * 0.71;
  const centerY = height * 0.51;
  const radius = Math.min(width, height) * 0.105;
  const pulse = reducedMotion.matches ? 0 : Math.sin(time / 1300) * 0.025;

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
  context.rotate(-0.2);
  context.scale(1, 0.34);
  context.strokeStyle = "rgba(193, 139, 255, 0.75)";
  context.lineWidth = Math.max(2, radius * 0.12);
  context.shadowColor = "#b16cff";
  context.shadowBlur = radius * 0.8;
  context.beginPath();
  context.ellipse(0, 0, radius * (1.85 + pulse), radius * 1.25, 0, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = "rgba(255, 211, 255, 0.72)";
  context.lineWidth = Math.max(1, radius * 0.025);
  context.shadowBlur = radius * 0.45;
  context.beginPath();
  context.ellipse(0, 0, radius * 1.55, radius * 1.1, 0, Math.PI, Math.PI * 2);
  context.stroke();
  context.restore();

  const core = context.createRadialGradient(-radius * 0.23, -radius * 0.28, 0, 0, 0, radius * 1.12);
  core.addColorStop(0, "#02020a");
  core.addColorStop(0.74, "#05040f");
  core.addColorStop(0.9, "#171029");
  core.addColorStop(1, "rgba(171, 108, 255, 0.65)");
  context.fillStyle = core;
  context.shadowColor = "rgba(178, 113, 255, 0.45)";
  context.shadowBlur = radius * 0.5;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawShip() {
  const x = width * 0.25;
  const y = height * 0.55;
  const scale = Math.max(0.7, Math.min(1.15, width / 850));

  context.save();
  context.translate(x, y);
  context.scale(scale, scale);

  const engineGlow = context.createRadialGradient(-37, 0, 1, -37, 0, 46);
  engineGlow.addColorStop(0, "rgba(255, 171, 255, 0.38)");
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

function drawScene(time, delta) {
  drawBackground(time);
  drawBlackHole(time);
  drawShip();

  if (!reducedMotion.matches) {
    stars.forEach((star) => {
      star.x -= (star.speed * delta) / 1000;
      if (star.x < 0) star.x += width;
    });
  }
}

function animate(time) {
  const delta = Math.min(time - lastFrameTime, 40);
  lastFrameTime = time;
  drawScene(time, delta);
  animationFrame = window.requestAnimationFrame(animate);
}

function formatSector(sector) {
  return String(sector).padStart(2, "0");
}

function showMenu() {
  menuScreen.hidden = false;
  missionScreen.hidden = true;
  systemStatus.textContent = "FLIGHT SYSTEMS ONLINE";
}

function launchMission() {
  menuScreen.hidden = true;
  missionScreen.hidden = false;
  missionSector.textContent = formatSector(selectedSector);
  systemStatus.textContent = "MISSION IN PROGRESS";
}

function renderLevelOptions() {
  for (let sector = 1; sector <= 9; sector += 1) {
    const option = document.createElement("button");
    option.className = "level-option";
    option.type = "button";
    option.dataset.sector = String(sector);
    option.textContent = formatSector(sector);
    levelGrid.append(option);
  }
  updateSelectedSector();
}

function updateSelectedSector() {
  selectedSectorLabel.textContent = formatSector(selectedSector);
  levelGrid.querySelectorAll(".level-option").forEach((option) => {
    const isSelected = Number(option.dataset.sector) === selectedSector;
    option.classList.toggle("is-selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  });
}

function setSoundButtonState(isEnabled) {
  soundEnabled = isEnabled;
  soundButton.setAttribute("aria-pressed", String(isEnabled));
  soundLabel.textContent = isEnabled ? "SOUND ON" : "SOUND OFF";
  soundIcon.textContent = isEnabled ? "♫" : "♪";
}

async function toggleSound() {
  soundButton.disabled = true;
  audioStatus.textContent = "";

  if (soundEnabled) {
    const activeContext = audioContext;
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
    soundButton.disabled = false;
    return;
  }

  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    audioStatus.textContent = "Audio is not supported in this browser.";
    soundButton.disabled = false;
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
  } catch (error) {
    let message = `Unable to enable sound: ${error.message}`;
    if (audioContext) {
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
    soundButton.disabled = false;
  }
}

document.querySelector("#play-button").addEventListener("click", launchMission);
document.querySelector("#return-button").addEventListener("click", showMenu);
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
  if (!option) {
    return;
  }
  selectedSector = Number(option.dataset.sector);
  updateSelectedSector();
  levelSelectDialog.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !howToPlayDialog.open && !levelSelectDialog.open) {
    showMenu();
  }
});

renderLevelOptions();

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(canvas);

if (reducedMotion.matches) {
  resizeCanvas();
} else {
  animationFrame = window.requestAnimationFrame(animate);
}

reducedMotion.addEventListener("change", () => {
  window.cancelAnimationFrame(animationFrame);
  if (reducedMotion.matches) {
    resizeCanvas();
  } else {
    lastFrameTime = 0;
    animationFrame = window.requestAnimationFrame(animate);
  }
});
