const ALARM_NAME = "gmail-blocker-reblock";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ blocked: true, pausedUntil: null });
});

chrome.runtime.onStartup.addListener(async () => {
  const { blocked, pausedUntil } = await chrome.storage.local.get([
    "blocked",
    "pausedUntil",
  ]);

  if (!blocked && pausedUntil) {
    if (Date.now() >= pausedUntil) {
      await reblock();
    }
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    await reblock();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "pause") {
    handlePause().then(sendResponse);
    return true;
  }
  if (message.action === "resume") {
    handleResume().then(sendResponse);
    return true;
  }
});

async function handlePause() {
  const pausedUntil = Date.now() + 15 * 60 * 1000;
  await chrome.storage.local.set({ blocked: false, pausedUntil });
  await chrome.alarms.create(ALARM_NAME, { delayInMinutes: 15 });
  await reloadGmailTabs();
  return { ok: true };
}

async function handleResume() {
  await reblock();
  return { ok: true };
}

async function reblock() {
  await chrome.alarms.clear(ALARM_NAME);
  await chrome.storage.local.set({ blocked: true, pausedUntil: null });
  await reloadGmailTabs();
}

async function reloadGmailTabs() {
  const tabs = await chrome.tabs.query({ url: "*://mail.google.com/*" });
  for (const tab of tabs) {
    chrome.tabs.reload(tab.id);
  }
}
