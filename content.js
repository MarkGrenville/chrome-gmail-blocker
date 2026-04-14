const OVERLAY_ID = "gmail-blocker-overlay";
const WARNING_BAR_ID = "gmail-blocker-warning";
const FAVICON_LINK_ID = "gmail-blocker-favicon";
const GMAIL_ICON_SVG = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="52 42 88 66"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/><path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/></svg>')}`;
let titleObserver = null;
let faviconObserver = null;
let warningInterval = null;

function createOverlay() {
  if (document.getElementById(OVERLAY_ID)) return;

  const overlay = document.createElement("div");
  overlay.id = OVERLAY_ID;
  Object.assign(overlay.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100vw",
    height: "100vh",
    zIndex: "2147483647",
    background: "#1a1a2e",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    color: "#e0e0e0",
  });

  overlay.innerHTML = `
    <div style="text-align:center">
      <div style="font-size:72px;margin-bottom:24px">&#128683;</div>
      <h1 style="font-size:32px;font-weight:700;margin:0 0 12px;color:#ff6b6b">Gmail is Blocked</h1>
      <p style="font-size:16px;color:#888;margin:0">Click the Gmail Blocker extension icon and pause to access your inbox.</p>
    </div>
  `;

  (document.documentElement || document.body || document).appendChild(overlay);
}

function removeOverlay() {
  const overlay = document.getElementById(OVERLAY_ID);
  if (overlay) overlay.remove();
}

function forceTitle() {
  if (document.title !== "Blocked") {
    document.title = "Blocked";
  }
}

function forceFavicon() {
  if (!document.head) return;

  // Remove all existing icon links that aren't ours
  document.querySelectorAll('link[rel*="icon"]').forEach((link) => {
    if (link.id !== FAVICON_LINK_ID) link.remove();
  });

  let link = document.getElementById(FAVICON_LINK_ID);
  if (!link) {
    link = document.createElement("link");
    link.id = FAVICON_LINK_ID;
    link.rel = "icon";
    link.type = "image/svg+xml";
    document.head.appendChild(link);
  }
  if (link.href !== GMAIL_ICON_SVG) {
    link.href = GMAIL_ICON_SVG;
  }
}

function startHeadObserver() {
  forceTitle();
  forceFavicon();
  if (titleObserver) return;

  const titleEl =
    document.querySelector("title") ||
    (() => {
      const t = document.createElement("title");
      document.head.appendChild(t);
      return t;
    })();

  titleObserver = new MutationObserver(forceTitle);
  titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });

  // Gmail replaces <title> and <link rel="icon"> elements, so watch <head> for both
  if (document.head) {
    faviconObserver = new MutationObserver(() => {
      forceTitle();
      forceFavicon();
    });
    faviconObserver.observe(document.head, { childList: true, subtree: true });
  }
}

function stopHeadObserver() {
  if (titleObserver) {
    titleObserver.disconnect();
    titleObserver = null;
  }
  if (faviconObserver) {
    faviconObserver.disconnect();
    faviconObserver = null;
  }
  // Restore Gmail's ability to set its own favicon
  const blockerFavicon = document.getElementById(FAVICON_LINK_ID);
  if (blockerFavicon) blockerFavicon.remove();
}

function createWarningBar(seconds) {
  let bar = document.getElementById(WARNING_BAR_ID);
  if (!bar) {
    bar = document.createElement("div");
    bar.id = WARNING_BAR_ID;
    Object.assign(bar.style, {
      position: "fixed",
      bottom: "0",
      left: "0",
      width: "100vw",
      zIndex: "2147483647",
      background: "#d32f2f",
      color: "#fff",
      textAlign: "center",
      padding: "10px 0",
      fontSize: "14px",
      fontWeight: "600",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      boxShadow: "0 -2px 8px rgba(0,0,0,0.3)",
    });
    document.documentElement.appendChild(bar);
  }
  bar.textContent = `Gmail will be blocked in ${seconds} second${seconds !== 1 ? "s" : ""}`;
}

function removeWarningBar() {
  const bar = document.getElementById(WARNING_BAR_ID);
  if (bar) bar.remove();
}

function startWarningTimer(pausedUntil) {
  stopWarningTimer();
  function tick() {
    const remaining = Math.ceil((pausedUntil - Date.now()) / 1000);
    if (remaining <= 0) {
      removeWarningBar();
      stopWarningTimer();
      return;
    }
    if (remaining <= 60) {
      createWarningBar(remaining);
    }
  }
  tick();
  warningInterval = setInterval(tick, 1000);
}

function stopWarningTimer() {
  if (warningInterval) {
    clearInterval(warningInterval);
    warningInterval = null;
  }
  removeWarningBar();
}

function applyState(blocked, pausedUntil) {
  if (blocked) {
    stopWarningTimer();
    createOverlay();
    startHeadObserver();
  } else {
    removeOverlay();
    stopHeadObserver();
    if (pausedUntil) {
      startWarningTimer(pausedUntil);
    }
  }
}

function loadAndApply() {
  chrome.storage.local.get(["blocked", "pausedUntil"], ({ blocked, pausedUntil }) => {
    applyState(blocked !== false, pausedUntil);
  });
}

loadAndApply();

chrome.storage.onChanged.addListener(() => {
  loadAndApply();
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadAndApply);
}
