"use strict";

const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");
const themeLabel = document.querySelector("#theme-label");
const themePreference = window.matchMedia("(prefers-color-scheme: dark)");
const themeKey = "maher-portfolio-theme";
let explicitTheme = false;
try { explicitTheme = ["light", "dark"].includes(localStorage.getItem(themeKey)); } catch {}

function applyTheme(theme, save = false) {
  root.dataset.theme = theme;
  themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
  themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#1c1c1b" : "#f3ede3";
  if (save) {
    explicitTheme = true;
    try { localStorage.setItem(themeKey, theme); } catch {}
  }
}

function toggleTheme() {
  applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
}

applyTheme(root.dataset.theme);
themePreference.addEventListener("change", event => {
  if (!explicitTheme) applyTheme(event.matches ? "dark" : "light");
});

let pull = null;
let suppressPointerClick = false;
const triggerDistance = 42;

function resetLamp() {
  themeButton.style.setProperty("--pull", "0px");
  themeButton.style.setProperty("--swing", "0deg");
  themeButton.classList.remove("dragging");
}

themeButton.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  pull = { id: event.pointerId, x: event.clientX, y: event.clientY, dy: 0, moved: false };
  suppressPointerClick = false;
  themeButton.setPointerCapture(event.pointerId);
  themeButton.classList.add("dragging");
});

themeButton.addEventListener("pointermove", event => {
  if (!pull || event.pointerId !== pull.id) return;
  const dx = event.clientX - pull.x;
  const dy = event.clientY - pull.y;
  pull.dy = Math.max(0, dy);
  pull.moved ||= Math.hypot(dx, dy) > 6;
  const distance = Math.min(pull.dy, 92);
  themeButton.style.setProperty("--pull", distance + "px");
  themeButton.style.setProperty("--swing", Math.max(-11, Math.min(11, dx * 0.24 + distance * 0.05)) + "deg");
});

themeButton.addEventListener("pointerup", event => {
  if (!pull || event.pointerId !== pull.id) return;
  const distance = Math.max(0, event.clientY - pull.y);
  const moved = pull.moved || Math.hypot(event.clientX - pull.x, event.clientY - pull.y) > 6;
  suppressPointerClick = moved;
  if (distance >= triggerDistance) toggleTheme();
  else if (!moved) {
    // A captured touch or mouse click can end outside the tiny cord.
    toggleTheme();
    suppressPointerClick = true;
  }
  pull = null;
  resetLamp();
});

themeButton.addEventListener("pointercancel", () => {
  pull = null;
  suppressPointerClick = true;
  resetLamp();
});

themeButton.addEventListener("lostpointercapture", () => {
  if (pull) {
    pull = null;
    resetLamp();
  }
});

themeButton.addEventListener("click", event => {
  if (event.detail === 0 || !suppressPointerClick) toggleTheme();
  suppressPointerClick = false;
});

const screenshots = [
  { src: "assets/data-search.webp", alt: "Data Coming product search interface", title: "Search" },
  { src: "assets/data-filter.webp", alt: "Data Coming monitor category and product listing", title: "Category" },
  { src: "assets/data-cart.webp", alt: "Data Coming shopping cart with sample products", title: "Cart" }
];
const galleryPicture = document.querySelector("#data-preview");
const galleryCaption = document.querySelector("#gallery-caption");
let screenshotIndex = 0;

function showScreenshot(index) {
  screenshotIndex = (index + screenshots.length) % screenshots.length;
  const picture = screenshots[screenshotIndex];
  galleryPicture.src = picture.src;
  galleryPicture.alt = picture.alt;
  galleryCaption.textContent = picture.title + " · " + (screenshotIndex + 1) + " / " + screenshots.length;
}
document.querySelector("[data-gallery-prev]").addEventListener("click", () => showScreenshot(screenshotIndex - 1));
document.querySelector("[data-gallery-next]").addEventListener("click", () => showScreenshot(screenshotIndex + 1));
document.querySelector("[data-gallery]").addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showScreenshot(screenshotIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

const services = {
  frontend: "Exposes search, book information and purchase APIs; routes requests to backend services.",
  catalog: "Stores book details and stock in SQLite and serves catalog queries.",
  order: "Processes purchases and coordinates stock updates with the catalog service."
};
const serviceButtons = document.querySelectorAll("[data-service]");
serviceButtons.forEach(button => {
  button.addEventListener("click", () => {
    serviceButtons.forEach(service => service.setAttribute("aria-pressed", String(service === button)));
    document.querySelector("#service-detail").textContent = services[button.dataset.service];
  });
});

// A deterministic synthetic scene and genuine 3 x 3 median filter.
const canvas = document.querySelector("#noise-canvas");
const context = canvas.getContext("2d");
const range = document.querySelector("#comparison-range");
const width = canvas.width;
const height = canvas.height;
const noisy = context.createImageData(width, height);
let randomState = 1337;
function nextRandom() {
  randomState = (1664525 * randomState + 1013904223) >>> 0;
  return randomState / 4294967296;
}

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const ridge = 125 + 25 * Math.sin(x / 37) + 18 * Math.cos(x / 19);
    const lower = 166 + 14 * Math.sin(x / 30 + 1.6);
    const gray = y < ridge ? 190 - y * 0.28 : y < lower ? 93 : 55 + (y - lower) * 0.55;
    const sun = Math.hypot(x - 313, y - 59) < 26;
    const base = sun ? 230 : Math.round(gray);
    const random = nextRandom();
    const value = random < 0.075 ? 0 : random > 0.925 ? 255 : base;
    noisy.data.set([value, value, value, 255], i);
  }
}

const filtered = context.createImageData(width, height);
filtered.data.set(noisy.data);
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const samples = [];
    for (let ky = -1; ky <= 1; ky++) {
      for (let kx = -1; kx <= 1; kx++) samples.push(noisy.data[((y + ky) * width + x + kx) * 4]);
    }
    samples.sort((a, b) => a - b);
    const median = samples[4];
    filtered.data.set([median, median, median, 255], (y * width + x) * 4);
  }
}

function renderComparison() {
  const percent = Number(range.value);
  const split = Math.round(width * (100 - percent) / 100);
  context.putImageData(noisy, 0, 0);
  if (split < width) context.putImageData(filtered, 0, 0, split, 0, width - split, height);
  document.querySelector("#comparison-divider").style.left = (100 - percent) + "%";
  document.querySelector("#comparison-value").textContent = percent + "%";
}
range.addEventListener("input", renderComparison);

const comparisonImage = document.querySelector(".comparison-image");
function updateComparisonFromPointer(event) {
  const rect = comparisonImage.getBoundingClientRect();
  range.value = String(Math.round(100 * (1 - Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)))));
  renderComparison();
}
comparisonImage.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  comparisonImage.setPointerCapture(event.pointerId);
  updateComparisonFromPointer(event);
});
comparisonImage.addEventListener("pointermove", event => {
  if (comparisonImage.hasPointerCapture(event.pointerId)) updateComparisonFromPointer(event);
});
renderComparison();

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".section-heading,.project-card,.skill-card,.education-card,.certification,.contact-inner").forEach(element => {
    element.classList.add("reveal-ready");
    observer.observe(element);
  });
}
