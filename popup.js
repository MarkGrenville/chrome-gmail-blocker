const statusEl = document.getElementById("status");
const timerEl = document.getElementById("timer");
const btnEl = document.getElementById("action-btn");
const extendBtn = document.getElementById("extend-btn");
let countdownInterval = null;
let currentPausedUntil = null;

function render(blocked, pausedUntil) {
  clearInterval(countdownInterval);
  currentPausedUntil = pausedUntil;

  if (blocked) {
    statusEl.textContent = "Gmail is Blocked";
    statusEl.className = "status blocked";
    timerEl.textContent = "";
    btnEl.textContent = "Pause for 15 min";
    btnEl.className = "btn pause";
    btnEl.onclick = () => {
      chrome.runtime.sendMessage({ action: "pause" }, () => window.close());
    };
    extendBtn.style.display = "none";
  } else {
    statusEl.textContent = "Gmail is Unblocked";
    statusEl.className = "status unblocked";
    btnEl.textContent = "Block Now";
    btnEl.className = "btn resume";
    btnEl.onclick = () => {
      chrome.runtime.sendMessage({ action: "resume" });
    };
    extendBtn.style.display = "";
    extendBtn.onclick = () => {
      chrome.runtime.sendMessage({ action: "extend" });
    };
    if (pausedUntil) {
      updateCountdown();
      countdownInterval = setInterval(updateCountdown, 1000);
    }
  }
}

function updateCountdown() {
  if (!currentPausedUntil) return;
  const remaining = Math.max(0, currentPausedUntil - Date.now());
  if (remaining <= 0) {
    clearInterval(countdownInterval);
    refresh();
    return;
  }
  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  timerEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function refresh() {
  chrome.storage.local.get(["blocked", "pausedUntil"], ({ blocked, pausedUntil }) => {
    render(blocked, pausedUntil);
  });
}

chrome.storage.onChanged.addListener(() => {
  refresh();
});

refresh();
