const STORAGE_KEY = "nailong-laugh-count";

/** 本地已确认的奶龙大笑素材 */
const STICKERS = [
  "./assets/nailong-cn-01.jpg",
  "./assets/nailong-cn-03.jpg",
  "./assets/nailong-cn-04.gif",
  "./assets/nailong-cn-05.gif",
  "./assets/nailong-cn-07.gif",
  "./assets/nailong-cn-09.png",
  "./assets/nailong-cn-11.gif",
  "./assets/nailong-cn-26.jpg",
  "./assets/nailong-cn-28.jpg",
  "./assets/nailong-cn-29.png",
  "./assets/nailong-cn-38.jpg",
  "./assets/nailong-cn-39.jpg",
  "./assets/nailong-cn-40.jpg",
  "./assets/nailong-cn-41.jpg",
  "./assets/nailong-cn-42.jpg",
  "./assets/nailong-cn-43.jpg",
  "./assets/nailong-cn-44.jpg",
  "./assets/nailong-cn-46.jpg",
  "./assets/nailong-cn-50.png",
  "./assets/nailong-cn-51.png",
  "./assets/nailong-cn-52.png",
  "./assets/nailong-cn-54.png",
  "./assets/nailong-cn-55.png",
  "./assets/nailong-cn-57.jpg",
  "./assets/nailong-cn-65.gif",
  "./assets/nailong-cn-68.gif",
  "./assets/nailong-cn-76.gif",
];

const HERO_SRC = "./assets/nailong-cn-03.jpg";

const heroHit = document.getElementById("heroHit");
const heroImg = document.getElementById("heroImg");
const counterValue = document.getElementById("counterValue");
const resetBtn = document.getElementById("resetBtn");
const rainLayer = document.getElementById("rainLayer");

let count = Number(localStorage.getItem(STORAGE_KEY) || 0);
let audioCtx = null;

heroImg.src = HERO_SRC;
renderCount();

heroHit.addEventListener("click", onLaugh);
resetBtn.addEventListener("click", () => {
  count = 0;
  persist();
  renderCount();
});

function renderCount() {
  counterValue.textContent = String(count);
}

function persist() {
  localStorage.setItem(STORAGE_KEY, String(count));
}

function onLaugh() {
  count += 1;
  persist();
  renderCount();
  counterValue.classList.remove("pop");
  void counterValue.offsetWidth;
  counterValue.classList.add("pop");

  heroHit.classList.remove("laughing");
  void heroHit.offsetWidth;
  heroHit.classList.add("laughing");

  playLaughSound();
  spawnRain(14 + Math.floor(Math.random() * 10));
}

function pickSticker() {
  return STICKERS[Math.floor(Math.random() * STICKERS.length)];
}

function spawnRain(n) {
  for (let i = 0; i < n; i += 1) {
    const img = document.createElement("img");
    img.className = "rain-sticker";
    img.src = pickSticker();
    img.alt = "";
    img.draggable = false;

    const size = 52 + Math.random() * 70;
    const left = Math.random() * 100;
    const duration = 1.8 + Math.random() * 2.4;
    const delay = Math.random() * 0.35;
    const drift = (Math.random() - 0.5) * 160;
    const rotStart = (Math.random() - 0.5) * 40;
    const rotEnd = rotStart + (Math.random() - 0.5) * 80;

    img.style.left = `${left}vw`;
    img.style.setProperty("--size", `${size}px`);
    img.style.setProperty("--drift", `${drift}px`);
    img.style.setProperty("--rot-start", `${rotStart}deg`);
    img.style.setProperty("--rot-end", `${rotEnd}deg`);
    img.style.animationDuration = `${duration}s`;
    img.style.animationDelay = `${delay}s`;

    rainLayer.appendChild(img);
    window.setTimeout(() => img.remove(), (duration + delay) * 1000 + 80);
  }
}

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/** 简易“哈哈哈”合成音效，无需外部音频文件 */
function playLaughSound() {
  const ctx = ensureAudio();
  const now = ctx.currentTime;
  const bursts = [
    { t: 0, f: 420, d: 0.09 },
    { t: 0.1, f: 520, d: 0.1 },
    { t: 0.22, f: 470, d: 0.11 },
    { t: 0.36, f: 560, d: 0.12 },
    { t: 0.5, f: 500, d: 0.14 },
  ];

  for (const b of bursts) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(b.f, now + b.t);
    osc.frequency.exponentialRampToValueAtTime(b.f * 0.75, now + b.t + b.d);
    gain.gain.setValueAtTime(0.0001, now + b.t);
    gain.gain.exponentialRampToValueAtTime(0.08, now + b.t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + b.t + b.d);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + b.t);
    osc.stop(now + b.t + b.d + 0.02);
  }
}
