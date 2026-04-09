# Gmail Blocker

A Chrome extension that blocks Gmail by default. Temporarily unblock for 30 minutes when you actually need to check your inbox.

## What it does

- **Blocks Gmail on install** -- any `mail.google.com` tab shows a "Blocked" overlay and the tab title changes to "Blocked".
- **Pause for 30 min** -- click the extension icon and hit "Pause for 30 min" to unblock Gmail. A countdown timer shows the remaining time.
- **Block Now** -- re-block Gmail early from the popup if you're done before the 30 minutes are up.
- **Auto-reblocks** after the 30-minute window expires.

## Install

### Quick install (macOS/Linux)

```bash
./install.sh
```

This launches Chrome with the extension loaded automatically.

### Manual install

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select this project folder
5. Pin the extension to your toolbar for easy access

## Usage

1. Visit `mail.google.com` -- you'll see the blocked screen
2. Click the Gmail Blocker icon in the Chrome toolbar
3. Click **Pause for 30 min** to temporarily access Gmail
4. The popup shows a countdown timer for your remaining time
5. Click **Block Now** to re-block early, or wait for the timer to expire
