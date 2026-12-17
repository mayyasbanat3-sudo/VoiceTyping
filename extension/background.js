// Voice Typing (إملاء صوتي) — https://github.com/mayyasbanat3-sudo/VoiceTyping
// Copyright (c) 2026 Mayyas Banat. All rights reserved. See LICENSE.

importScripts('defaults.js');

const OFFSCREEN_URL = 'offscreen.html';

// ---------- الحالة ----------
async function getState() {
  const { dict } = await chrome.storage.session.get('dict');
  return dict || { active: false, tabId: null, engine: null };
}
async function setState(s) {
  await chrome.storage.session.set({ dict: s });
  await chrome.action.setBadgeText({ text: s.active ? 'ON' : '' });
  await chrome.action.setBadgeBackgroundColor({ color: '#e53935' });
}
async function getSettings() {
  const sync = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  const local = await chrome.storage.local.get(DEFAULT_LOCAL);
  return { ...sync, ...local };
}

// ---------- مساعدات ----------
async function sendToTab(tabId, msg) {
  try { await chrome.tabs.sendMessage(tabId, msg); } catch (_) { /* التبويب أُغلق أو لا يقبل */ }
}

async function ensureContentScript(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'ping' }, { frameId: 0 });
    return true;
  } catch (_) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId, allFrames: true },
        files: ['content.js']
      });
      return true;
    } catch (e) {
      return false; // صفحات chrome:// ومتجر الإضافات لا تسمح
    }
  }
}

async function ensureOffscreen() {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_URL)]
  });
  if (contexts.length) return;
  await chrome.offscreen.createDocument({
    url: OFFSCREEN_URL,
    reasons: ['USER_MEDIA'],
    justification: 'تسجيل الصوت من الميكروفون لتحويله إلى نص'
  });
}

async function closeOffscreen() {
  try { await chrome.offscreen.closeDocument(); } catch (_) {}
}

// ---------- التشغيل والإيقاف ----------
async function start(tab) {
  if (!tab || tab.id == null) return;
  const ok = await ensureContentScript(tab.id);
  if (!ok) {
    chrome.action.setBadgeText({ text: '✕' });
    setTimeout(() => chrome.action.setBadgeText({ text: '' }), 2000);
    return;
  }

  const settings = await getSettings();

  if (settings.engine === 'groq' && !settings.apiKey) {
    await sendToTab(tab.id, { type: 'ui', state: 'error', message: 'أضف مفتاح Groq المجاني من صفحة الإعدادات أولاً' });
    chrome.runtime.openOptionsPage();
    return;
  }

  await setState({ active: true, tabId: tab.id, engine: settings.engine });

  if (settings.engine === 'chrome') {
    await sendToTab(tab.id, { type: 'webspeech-start', lang: settings.chromeLang });
  } else {
    await sendToTab(tab.id, { type: 'ui', state: 'listening' });
    await ensureOffscreen();
    chrome.runtime.sendMessage({ target: 'offscreen', type: 'start', settings });
  }
}

async function stop() {
  const st = await getState();
  if (!st.active) return;
  if (st.engine === 'chrome') {
    await sendToTab(st.tabId, { type: 'webspeech-stop' });
    await finish();
  } else {
    // نطلب من المسجّل إنهاء آخر جملة؛ سيرسل 'done' عند الانتهاء
    await sendToTab(st.tabId, { type: 'ui', state: 'finishing' });
    chrome.runtime.sendMessage({ target: 'offscreen', type: 'stop' }).catch(() => finish());
  }
}

async function finish() {
  const st = await getState();
  if (st.tabId != null) await sendToTab(st.tabId, { type: 'ui', state: 'off' });
  await setState({ active: false, tabId: null, engine: null });
  await closeOffscreen();
}

async function toggle(tab) {
  const st = await getState();
  if (st.active) await stop();
  else await start(tab);
}

// ---------- الأحداث ----------
chrome.action.onClicked.addListener((tab) => { toggle(tab); });

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const st = await getState();
  if (st.active && st.tabId === tabId) {
    chrome.runtime.sendMessage({ target: 'offscreen', type: 'abort' }).catch(() => {});
    await finish();
  }
});

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.target === 'offscreen') return; // ليست لنا
  (async () => {
    const st = await getState();
    switch (msg.type) {
      // من صفحة الويب
      case 'toggle':
        if (sender.tab) await toggle(sender.tab);
        break;
      case 'webspeech-text':
        if (st.tabId != null) await sendToTab(st.tabId, { type: 'insert', text: msg.text });
        break;
      case 'webspeech-ended':
        await finish();
        break;

      // من المسجّل (offscreen)
      case 'transcript':
        if (st.tabId != null) await sendToTab(st.tabId, { type: 'insert', text: msg.text });
        break;
      case 'status':
        if (st.tabId != null) await sendToTab(st.tabId, { type: 'ui', state: msg.state, message: msg.message });
        break;
      case 'mic-denied':
        await finish();
        chrome.tabs.create({ url: chrome.runtime.getURL('options.html#mic') });
        break;
      case 'error':
        if (st.tabId != null) await sendToTab(st.tabId, { type: 'ui', state: 'error', message: msg.message });
        if (msg.fatal) await finish();
        break;
      case 'done':
        await finish();
        break;
    }
  })();
});

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL('options.html#welcome') });
  }
});
