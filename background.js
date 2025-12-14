function normalizeUrl(urlString) {
  try {
    const url = new URL(urlString);
    return `${url.origin}${url.pathname}`;
  } catch {
    return urlString;
  }
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function ensureContentScript(tabId) {
  // Try a ping first
  try {
    await chrome.tabs.sendMessage(tabId, { type: "__PING__" });
    return true;
  } catch (e) {
    console.warn("🧩 No content listener yet; injecting content.js...", e);
  }

  // Inject content.js
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"]
    });
    return true;
  } catch (e) {
    console.error("❌ Failed to inject content.js", e);
    return false;
  }
}

async function saveMarker() {
  const tab = await getActiveTab();
  if (!tab?.id || !tab.url) return;

  const pageKey = normalizeUrl(tab.url);

  const ok = await ensureContentScript(tab.id);
  if (!ok) return;

  let resp;
  try {
    resp = await chrome.tabs.sendMessage(tab.id, { type: "GET_SELECTION" });
  } catch (e) {
    console.error("❌ GET_SELECTION sendMessage failed", e);
    return;
  }

  const markerText = (resp?.text || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

  if (!markerText) {
    console.warn("⚠️ No selected text — nothing saved.");
    return;
  }

  await chrome.storage.local.set({
    [pageKey]: { markerText, updatedAt: Date.now() }
  });
}

async function jumpToMarker() {
  const tab = await getActiveTab();
  if (!tab?.id || !tab.url) return;

  const pageKey = normalizeUrl(tab.url);

  const stored = await chrome.storage.local.get(pageKey);

  const markerText = stored?.[pageKey]?.markerText;
  if (!markerText) {
    console.warn("⚠️ No marker saved for this page.");
    return;
  }

  const ok = await ensureContentScript(tab.id);
  if (!ok) return;

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "JUMP_TO_TEXT", text: markerText });
  } catch (e) {
    console.error("❌ JUMP_TO_TEXT sendMessage failed", e);
  }
}

chrome.commands.onCommand.addListener((command) => {
  if (command === "save_marker") saveMarker();
  if (command === "jump_to_marker") jumpToMarker();
});
