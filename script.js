// ===== Demo values for the on-screen widget =====
const steps = 8240;
const goalSteps = 10000;

const sleepHours = 7;
const sleepMin = 35;
const goalSleepMin = 8 * 60;

const hr = 68;
const hrGoal = 80;

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
function pct(value, goal) { return clamp(Math.round((value / goal) * 100), 0, 100); }
function setBar(id, percent) { document.getElementById(id).style.width = percent + "%"; }

// Render demo stats
document.getElementById("statSteps").textContent = steps.toLocaleString("en-US");
document.getElementById("statSleep").textContent = `${sleepHours}h ${sleepMin}m`;
document.getElementById("statHr").textContent = hr;

document.getElementById("aSteps").textContent = steps.toLocaleString("en-US");
const aPercent = pct(steps, goalSteps);
document.getElementById("aPct").textContent = aPercent + "%";
setBar("aBar", aPercent);

const sleepTotal = sleepHours * 60 + sleepMin;
const sPercent = pct(sleepTotal, goalSleepMin);
document.getElementById("sSleep").textContent = `${sleepHours}h ${sleepMin}m`;
document.getElementById("sPct").textContent = sPercent + "%";
setBar("sBar", sPercent);

document.getElementById("hHr").textContent = hr;
const hPercent = pct(Math.min(hr, hrGoal), hrGoal);
setBar("hBar", hPercent);

// Clock
function tick() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  document.getElementById("clock").textContent = `${hh}:${mm}`;
}
tick(); setInterval(tick, 1000);

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Hero darken-on-scroll effect =====
const hero = document.getElementById("hero");
function updateHeroShade() {
  const rect = hero.getBoundingClientRect();
  const heroH = Math.max(1, rect.height);
  const progress = clamp((-rect.top) / heroH, 0, 1);
  const shade = 0.60 + progress * 0.28;
  hero.style.setProperty("--heroShade", shade.toFixed(2));
}
updateHeroShade();
window.addEventListener("scroll", updateHeroShade, { passive: true });
window.addEventListener("resize", updateHeroShade);

// ===== Hero photo slider (3 photos) =====
const slides = Array.from(document.querySelectorAll(".hero-bg .slide"));
const dotsWrap = document.getElementById("heroDots");
let heroIndex = 0;
let heroTimer = null;

function buildDots() {
  dotsWrap.innerHTML = "";
  slides.forEach((_, i) => {
    const d = document.createElement("button");
    d.className = "dot" + (i === heroIndex ? " active" : "");
    d.setAttribute("aria-label", "Go to photo " + (i + 1));
    d.addEventListener("click", () => { setHero(i); restartHeroTimer(); });
    dotsWrap.appendChild(d);
  });
}

function setHero(i) {
  heroIndex = (i + slides.length) % slides.length;
  slides.forEach((s, idx) => s.classList.toggle("active", idx === heroIndex));
  buildDots();
}
function nextHero() { setHero(heroIndex + 1); }
function prevHero() { setHero(heroIndex - 1); }

document.getElementById("heroNext").addEventListener("click", () => { nextHero(); restartHeroTimer(); });
document.getElementById("heroPrev").addEventListener("click", () => { prevHero(); restartHeroTimer(); });

function restartHeroTimer() {
  if (heroTimer) clearInterval(heroTimer);
  heroTimer = setInterval(nextHero, 6000);
}
buildDots();
restartHeroTimer();

// ===== Rating distribution bars =====
setBar("rb5", 78);
setBar("rb4", 16);
setBar("rb3", 4);
setBar("rb2", 1);
setBar("rb1", 1);

// ===== Reviews carousel (left/right) =====
const track = document.getElementById("revTrack");
const cards = Array.from(track.children);
let revIndex = 0;

function cardWidth() {
  const first = cards[0];
  const style = getComputedStyle(track);
  const gap = parseFloat(style.columnGap || style.gap || "12") || 12;
  return first.getBoundingClientRect().width + gap;
}

function clampRev() {
  const carousel = document.querySelector(".carousel");
  if (!carousel || cards.length === 0) return;
  const visible = Math.max(1, Math.floor(carousel.getBoundingClientRect().width / (cards[0].getBoundingClientRect().width)));
  const maxIndex = Math.max(0, cards.length - visible);
  revIndex = clamp(revIndex, 0, maxIndex);
}

function renderRev() {
  clampRev();
  const x = -(revIndex * cardWidth());
  track.style.transform = `translateX(${x}px)`;
}

document.getElementById("revNext").addEventListener("click", () => { revIndex++; renderRev(); });
document.getElementById("revPrev").addEventListener("click", () => { revIndex--; renderRev(); });

window.addEventListener("resize", renderRev);

// Drag to scroll (optional)
let isDown = false, startX = 0, startT = 0;
track.addEventListener("pointerdown", (e) => {
  isDown = true;
  track.setPointerCapture(e.pointerId);
  startX = e.clientX;
  const m = track.style.transform.match(/-?\d+(\.\d+)?/);
  startT = m ? parseFloat(m[0]) : 0;
});
track.addEventListener("pointermove", (e) => {
  if (!isDown) return;
  const dx = e.clientX - startX;
  track.style.transition = "none";
  track.style.transform = `translateX(${startT + dx}px)`;
});
track.addEventListener("pointerup", () => {
  isDown = false;
  track.style.transition = "";
  const m = track.style.transform.match(/-?\d+(\.\d+)?/);
  const current = m ? parseFloat(m[0]) : 0;
  const w = cardWidth();
  revIndex = Math.round(Math.abs(current) / w);
  renderRev();
});

renderRev();

// Mobile menu (simple)
// ===== Mobile menu (real drawer) =====
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const mobileOverlay = document.getElementById("mobileOverlay");
const mmClose = document.getElementById("mmClose");

function openMenu(){
  document.body.classList.add("menu-open");
  mobileMenu.setAttribute("aria-hidden", "false");
  mobileOverlay.setAttribute("aria-hidden", "false");
}
function closeMenu(){
  document.body.classList.remove("menu-open");
  mobileMenu.setAttribute("aria-hidden", "true");
  mobileOverlay.setAttribute("aria-hidden", "true");
}

menuBtn.addEventListener("click", openMenu);
mmClose.addEventListener("click", closeMenu);
mobileOverlay.addEventListener("click", closeMenu);

// Close on ESC
window.addEventListener("keydown", (e) => {
  if(e.key === "Escape") closeMenu();
});

// Close when user clicks a link
document.querySelectorAll(".mmLink").forEach(a => {
  a.addEventListener("click", closeMenu);
});