const now = new Date();
const philippinesYear = Number(new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  year: "numeric",
}).format(now));
const nextNewYear = new Date(Date.UTC(philippinesYear + 1, 0, 1) - 8 * 60 * 60 * 1000);
const previewNewYear = new URLSearchParams(window.location.search).get("preview") === "1";
const countdownTarget = previewNewYear ? now : nextNewYear;
const yearBadge = document.getElementById("yearBadge");
const countdownMessage = document.getElementById("countdownMessage");

yearBadge.textContent = philippinesYear + 1;
let newYearReached = false;
let newYearCelebrationStarted = false;
let newYearLetterPending = false;

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  const millisecondsRemaining = countdownTarget - new Date();
  const remaining = Math.max(0, millisecondsRemaining);
  const totalSeconds = Math.floor(remaining / 1000);

  document.getElementById("days").textContent = pad(Math.floor(totalSeconds / 86400));
  document.getElementById("hours").textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
  document.getElementById("minutes").textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  document.getElementById("seconds").textContent = pad(totalSeconds % 60);

  if (millisecondsRemaining <= 0) {
    newYearReached = true;
    countdownMessage.hidden = false;
    if (!surpriseCard.classList.contains("is-hidden")) {
      startNewYearCelebration();
    }
  }
}

const stars = document.getElementById("stars");
for (let i = 0; i < 38; i += 1) {
  const star = document.createElement("span");
  star.style.cssText = `
    position:absolute;
    left:${Math.random() * 100}%;
    top:${Math.random() * 100}%;
    width:${Math.random() * 2 + 1}px;
    height:${Math.random() * 2 + 1}px;
    border-radius:50%;
    background:rgba(255,248,234,${Math.random() * 0.5 + 0.25});
  `;
  stars.appendChild(star);
}

for (let i = 0; i < 9; i += 1) {
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = "♥";
  heart.style.setProperty("--heart-left", `${Math.random() * 100}%`);
  heart.style.setProperty("--heart-size", `${10 + Math.random() * 12}px`);
  heart.style.setProperty("--heart-duration", `${20 + Math.random() * 14}s`);
  heart.style.setProperty("--heart-delay", `${-Math.random() * 30}s`);
  heart.style.setProperty("--heart-drift", `${(Math.random() - 0.5) * 100}px`);
  document.body.appendChild(heart);
}

const modal = document.getElementById("wishModal");
const surpriseButton = document.getElementById("surpriseButton");
const closeModal = document.getElementById("closeModal");
const opening = document.getElementById("opening");
const surpriseCard = document.getElementById("surpriseCard");
const memoryLane = document.getElementById("memoryLane");
const memoryGrid = document.getElementById("memoryGrid");
const addPhotoInput = document.getElementById("addPhotoInput");
const fireworksCanvas = document.getElementById("fireworksCanvas");
const fireworkContext = fireworksCanvas.getContext("2d");
let bundledMemories = [
  { src: "photos/memory-01.jpg", caption: "A little moment together", alt: "A close-up photo of us" },
  { src: "photos/memory-02.jpg", caption: "My favorite company", alt: "A photo of us together" },
  { src: "photos/memory-03.jpg", caption: "Us, always", alt: "A photo of us together" },
];
const fireworkColors = [44, 345, 190, 275, 54];
const fireworkParticles = [];
const fireworkRings = [];
const particleBatches = fireworkColors.map(() => Array.from({ length: 5 }, () => []));
let fireworkAnimationFrame = 0;
let lastFireworkFrame = 0;

function resizeFireworksCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
  const width = Math.round(window.innerWidth * pixelRatio);
  const height = Math.round(window.innerHeight * pixelRatio);
  if (fireworksCanvas.width !== width || fireworksCanvas.height !== height) {
    fireworksCanvas.width = width;
    fireworksCanvas.height = height;
  }
  fireworkContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

resizeFireworksCanvas();
window.addEventListener("resize", resizeFireworksCanvas);
window.addEventListener("orientationchange", resizeFireworksCanvas);

function renderMemoryGrid() {
  memoryGrid.replaceChildren();

  bundledMemories.forEach((memory, index) => {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    const caption = document.createElement("figcaption");
    const name = document.createElement("span");
    const center = (bundledMemories.length - 1) / 2;
    const offset = index - center;
    const angleStep = Math.min(26, 64 / Math.max(bundledMemories.length - 1, 1));
    const xStep = Math.min(9, 310 / Math.max(bundledMemories.length - 1, 1));

    figure.className = "memory-card";
    figure.style.setProperty("--fan-angle", `${offset * angleStep}deg`);
    figure.style.setProperty("--fan-x", `${offset * xStep}px`);
    figure.style.setProperty("--fan-y", `${Math.abs(offset) * 3 + 8}px`);
    figure.style.zIndex = String(10 - Math.round(Math.abs(offset)));
    figure.tabIndex = 0;
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", `Show photo ${index + 1}: ${memory.caption}`);
    image.src = memory.src;
    image.alt = memory.alt;
    image.loading = "lazy";
    image.decoding = "async";
    name.textContent = memory.caption;
    caption.append(name);
    figure.append(image, caption);
    figure.addEventListener("click", () => {
      memoryGrid.querySelectorAll(".memory-card.is-active").forEach((card) => {
        card.classList.remove("is-active");
      });
      figure.classList.add("is-active");
    });
    figure.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        figure.click();
      }
    });
    memoryGrid.append(figure);
  });
}

renderMemoryGrid();
updateCountdown();
setInterval(updateCountdown, 1000);

addPhotoInput.addEventListener("change", () => {
  const selectedPhotos = Array.from(addPhotoInput.files);
  if (!selectedPhotos.length) {
    return;
  }

  const additions = selectedPhotos.map((file, index) => ({
    src: URL.createObjectURL(file),
    caption: file.name.replace(/\.[^/.]+$/, "") || `Our memory ${bundledMemories.length + index + 1}`,
    alt: `Uploaded memory photo: ${file.name}`,
  }));

  bundledMemories = bundledMemories.concat(additions);
  memoryGrid.style.height = bundledMemories.length > 8 ? "430px" : "";
  renderMemoryGrid();
  addPhotoInput.value = "";
});

document.getElementById("unwrapButton").addEventListener("click", () => {
  opening.classList.add("is-leaving");
  window.setTimeout(() => {
    opening.hidden = true;
    surpriseCard.classList.remove("is-hidden");
    surpriseCard.setAttribute("aria-hidden", "false");
    surpriseCard.classList.add("is-revealed");
    surpriseButton.focus({ preventScroll: true });
    if (newYearReached) {
      startNewYearCelebration();
    }
  }, 600);
  launchConfetti();
  if (!newYearReached) {
    launchFireworks();
  }
});

surpriseButton.addEventListener("click", () => {
  modal.showModal();
  launchConfetti();
});

closeModal.addEventListener("click", () => modal.close());

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.close();
  }
});

modal.addEventListener("close", () => {
  if (!newYearLetterPending) {
    return;
  }

  newYearLetterPending = false;
  revealMemoryLane();
});

function launchConfetti() {
  const colors = ["#dfb45b", "#e48a91", "#fff8ea", "#78a6c8"];

  for (let i = 0; i < 70; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 280}px`);
    piece.style.setProperty("--duration", `${2.5 + Math.random() * 2.5}s`);
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    document.body.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

function launchFireworks(onComplete) {
  resizeFireworksCanvas();
  for (let burst = 0; burst < 2; burst += 1) {
    window.setTimeout(createFireworkBurst, burst * 520);
  }

  if (onComplete) {
    window.setTimeout(onComplete, 3100);
  }
}

function createFireworkBurst() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const centerX = width * (0.16 + Math.random() * 0.68);
  const centerY = height * (0.12 + Math.random() * 0.38);
  const hue = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];

  fireworkRings.push({ x: centerX, y: centerY, radius: 5, alpha: 1, hue });

  const colorIndex = fireworkColors.indexOf(hue);
  for (let i = 0; i < 48; i += 1) {
    const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.08;
    const speed = 2.8 + Math.random() * 5;
    const lifetime = 55 + Math.random() * 34;
    fireworkParticles.push({
      x: centerX,
      y: centerY,
      previousX: centerX,
      previousY: centerY,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: lifetime,
      maxLife: lifetime,
      colorIndex,
    });
  }

  if (!fireworkAnimationFrame) {
    lastFireworkFrame = 0;
    fireworkAnimationFrame = window.requestAnimationFrame(animateFireworks);
  }
}

function animateFireworks(timestamp) {
  const frameScale = lastFireworkFrame
    ? Math.min((timestamp - lastFireworkFrame) / 16.67, 3)
    : 1;
  lastFireworkFrame = timestamp;
  fireworkContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  fireworkContext.globalCompositeOperation = "source-over";
  fireworkContext.lineCap = "round";
  particleBatches.forEach((colorBatches) => colorBatches.forEach((batch) => {
    batch.length = 0;
  }));

  for (let i = fireworkRings.length - 1; i >= 0; i -= 1) {
    const ring = fireworkRings[i];
    ring.radius += 3.3 * frameScale;
    ring.alpha -= 0.022 * frameScale;
    if (ring.alpha <= 0) {
      fireworkRings.splice(i, 1);
      continue;
    }

    fireworkContext.beginPath();
    fireworkContext.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
    fireworkContext.strokeStyle = `hsla(${ring.hue}, 100%, 72%, ${ring.alpha})`;
    fireworkContext.lineWidth = 2.5;
    fireworkContext.stroke();
  }

  for (let i = fireworkParticles.length - 1; i >= 0; i -= 1) {
    const particle = fireworkParticles[i];
    particle.previousX = particle.x;
    particle.previousY = particle.y;
    particle.x += particle.velocityX * frameScale;
    particle.y += particle.velocityY * frameScale;
    particle.velocityX *= Math.pow(0.986, frameScale);
    particle.velocityY = particle.velocityY * Math.pow(0.986, frameScale) + 0.035 * frameScale;
    particle.life -= frameScale;

    if (particle.life <= 0) {
      fireworkParticles.splice(i, 1);
      continue;
    }

    const alpha = particle.life / particle.maxLife;
    const alphaBand = Math.min(4, Math.floor(alpha * 5));
    particleBatches[particle.colorIndex][alphaBand].push(
      particle.previousX,
      particle.previousY,
      particle.x,
      particle.y,
    );
  }

  fireworkContext.shadowBlur = 0;
  particleBatches.forEach((colorBatches, colorIndex) => {
    colorBatches.forEach((segments, alphaBand) => {
      if (segments.length === 0) {
        return;
      }

      fireworkContext.beginPath();
      for (let i = 0; i < segments.length; i += 4) {
        fireworkContext.moveTo(segments[i], segments[i + 1]);
        fireworkContext.lineTo(segments[i + 2], segments[i + 3]);
      }
      fireworkContext.strokeStyle = `hsla(${fireworkColors[colorIndex]}, 100%, 72%, ${(alphaBand + 0.5) / 5})`;
      fireworkContext.lineWidth = 2.4;
      fireworkContext.stroke();
    });
  });

  fireworkContext.globalCompositeOperation = "source-over";
  fireworkContext.shadowBlur = 0;

  if (fireworkParticles.length || fireworkRings.length) {
    fireworkAnimationFrame = window.requestAnimationFrame(animateFireworks);
  } else {
    fireworkAnimationFrame = 0;
    lastFireworkFrame = 0;
    fireworkContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function startNewYearCelebration() {
  if (newYearCelebrationStarted) {
    return;
  }

  newYearCelebrationStarted = true;
  launchConfetti();
  for (let wave = 0; wave < 4; wave += 1) {
    window.setTimeout(() => {
      launchFireworks(wave === 3 ? openNewYearLetter : undefined);
    }, wave * 1600);
  }
}

function openNewYearLetter() {
  newYearLetterPending = true;
  if (!modal.open) {
    modal.showModal();
  }
}

function revealMemoryLane() {
  if (!memoryLane.hidden) {
    return;
  }

  memoryLane.hidden = false;
  memoryLane.classList.add("is-visible");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  memoryLane.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
}