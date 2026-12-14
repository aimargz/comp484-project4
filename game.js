import { landmarks } from "./locations.js";
import { loadMap, contains, resetMap, reveal } from "./map.js";

const byId = id => document.getElementById(id);
const total = landmarks.length;
const results = [];
let state = "ready";
let started = 0;
let timer = 0;
let board = "sketch";
let best;

function clock(seconds) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function elapsed() {
  return Math.floor((performance.now() - started) / 1000);
}

function personalBest() {
  byId("best").textContent = best ? best.score + "/" + total + " · " + clock(best.seconds) : "No runs yet";
}

function loadBest() {
  try {
    const saved = JSON.parse(localStorage.getItem("matador-quiz-v1-" + board));
    best = saved && Number.isInteger(saved.score) && saved.score >= 0 && saved.score <= total &&
      Number.isInteger(saved.seconds) && saved.seconds >= 0 ? saved : null;
  } catch {
    best = null;
  }
  personalBest();
}

function updateLog() {
  const rows = landmarks.map((landmark, index) => {
    const row = document.createElement("li");
    const number = document.createElement("span");
    number.className = "number";
    number.textContent = String(index + 1).padStart(2, "0");
    const label = document.createElement("span");
    const mark = document.createElement("span");
    mark.className = "mark";
    const answered = index < results.length;
    const current = state === "guess" && index === results.length;
    row.className = answered ? (results[index] ? "hit" : "miss") : (current ? "current" : "pending");
    label.textContent = answered || current ? landmark.name : "Unexplored";
    if (answered) {
      mark.textContent = results[index] ? "✓" : "×";
      mark.setAttribute("aria-label", results[index] ? "Correct" : "Missed");
    }
    row.append(number, label, mark);
    return row;
  });
  byId("log").replaceChildren(...rows);
  byId("score").firstChild.textContent = results.filter(Boolean).length + " ";
}

function prompt(round, title, message, action = "") {
  byId("round").textContent = round;
  byId("target").textContent = title;
  byId("instruction").textContent = message;
  byId("action").hidden = !action;
  if (action) byId("action").firstChild.textContent = action + " ";
}

function nextLandmark() {
  state = "guess";
  document.body.classList.add("playing");
  const location = landmarks[results.length];
  prompt("Landmark " + (results.length + 1) + " of " + total, location.name,
    "Double-click its location. " + location.clue);
  updateLog();
  // Keep keyboard players on the board. Avoid shifting the mobile viewport.
  byId("map-frame").focus({ preventScroll: true });
}

function start() {
  resetMap();
  results.length = 0;
  started = performance.now();
  byId("time").textContent = "0:00";
  clearInterval(timer);
  timer = setInterval(() => { byId("time").textContent = clock(elapsed()); }, 250);
  nextLandmark();
}

function guess(point) {
  // Lock each round immediately, including when a touch generates a second native event.
  if (state !== "guess") return;
  state = "review";
  document.body.classList.remove("playing");
  const location = landmarks[results.length];
  const correct = contains(location, point);
  results.push(correct);
  reveal(location, correct);
  const feedback = correct ? "Correct! " : "Missed. ";
  if (results.length === total) {
    state = "done";
    clearInterval(timer);
    const seconds = elapsed();
    const score = results.filter(Boolean).length;
    byId("time").textContent = clock(seconds);
    if (!best || score > best.score || (score === best.score && seconds < best.seconds)) {
      best = { score, seconds };
      try { localStorage.setItem("matador-quiz-v1-" + board, JSON.stringify(best)); } catch { /* Private storage can be unavailable. */ }
      personalBest();
    }
    prompt("Quiz complete", score + " of " + total + " correct",
      feedback + location.name + " is outlined in " + (correct ? "green" : "red") +
      ". Your time was " + clock(seconds) + ".", "Play again");
  } else {
    prompt("Landmark " + results.length + " of " + total,
      correct ? "Right on the map!" : "Missed this one.",
      location.name + " is outlined in " + (correct ? "green." : "red."), "Next landmark");
  }
  updateLog();
  byId("action").focus({ preventScroll: true });
}

byId("action").addEventListener("click", () => {
  if (state === "review") nextLandmark();
  else if (state === "ready" || state === "done") start();
});
byId("help").addEventListener("click", () => byId("rules").showModal());
updateLog();
loadMap(guess, mode => {
  clearInterval(timer);
  board = mode;
  state = "ready";
  document.body.classList.remove("playing");
  results.length = 0;
  byId("time").textContent = "0:00";
  prompt("Before you begin", "Ready to explore?", "You get one guess per landmark. Start when you’re ready for the clock.", "Start quiz");
  byId("action").disabled = false;
  loadBest();
  updateLog();
});
