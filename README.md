# Gmail Blocker

A Chrome extension that blocks Gmail by default so you stop compulsively checking your inbox. When you actually need to read email, click the extension and pause for 15 minutes -- then it re-blocks automatically.

## Features

- **Blocked by default** -- Gmail is blocked the moment the extension is installed. No config needed.
- **Pause for 15 min** -- click the extension icon, hit pause, and Gmail unlocks for 15 minutes. The popup closes immediately so you can get to work.
- **Tab title forced to "Blocked"** -- Gmail tabs show "Blocked" as the page title so you can't see unread counts or subject lines peeking through.
- **Favicon locked** -- the tab icon is forced to the standard Gmail logo, preventing Chrome from showing the unread-count favicon that Gmail dynamically injects.
- **Block Now** -- done early? Re-block from the popup without waiting for the timer.
- **Survives restarts** -- uses `chrome.alarms` and persisted timestamps so the timer keeps working even if Chrome's service worker gets killed or the browser restarts.

## Install

### Quick start (macOS / Linux)

```bash
git clone https://github.com/<your-username>/chrome-gmail-blocker.git
cd chrome-gmail-blocker
./install.sh
```

This finds your Chrome binary and launches it with the extension loaded.

### Manual install

1. Clone or download this repo
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the repo folder
6. Pin the extension to your toolbar for easy access

## Usage

1. Open `mail.google.com` -- you'll see a full-screen "Gmail is Blocked" overlay
2. Click the **Gmail Blocker** icon in your Chrome toolbar
3. Click **Pause for 15 min** -- the popup closes and Gmail unlocks
4. A countdown timer in the popup shows remaining time if you reopen it
5. Click **Block Now** to re-block early, or let the timer expire

## How it works

```
popup.js  --"pause"--> background.js  --> chrome.storage.local { blocked, pausedUntil }
                             |                        |
                       chrome.alarms            onChanged event
                       (15 min timer)                 |
                             |                   content.js
                             v                   - overlay div
                        reblock()                - title = "Blocked"
                                                 - favicon = static Gmail SVG
```

- **background.js** -- service worker that manages state, handles pause/resume messages, sets a `chrome.alarms` timer, and reloads Gmail tabs on state changes.
- **content.js** -- injected at `document_start` on `mail.google.com`. Reads blocked state from storage, shows/hides a full-screen overlay, and uses `MutationObserver` to continuously force the tab title and favicon while blocked.
- **popup.html/js/css** -- minimal dark-themed popup with pause/block buttons and a live countdown.

## Project structure

```
chrome-gmail-blocker/
  manifest.json       Chrome extension manifest (Manifest V3)
  background.js       Service worker -- state, timers, tab management
  content.js          Content script -- overlay, title, favicon
  popup.html          Extension popup markup
  popup.js            Popup logic and countdown timer
  popup.css           Popup styles
  icons/              Extension icons (16, 48, 128px)
    gmail.svg         Standard Gmail logo used as forced favicon
  install.sh          Quick-install script for macOS/Linux
  README.md
```

## License

MIT
