// Voice Typing (إملاء صوتي) — https://github.com/mayyasbanat3-sudo/VoiceTyping
// Copyright (c) 2026 Mayyas Banat. All rights reserved. See LICENSE.

const $ = (id) => document.getElementById(id);

async function load() {
  const s = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  const l = await chrome.storage.local.get(DEFAULT_LOCAL);
  document.querySelector(`input[name=engine][value="${s.engine}"]`).checked = true;
  $('model').value = s.model;
  $('language').value = s.language;
  $('silenceMs').value = String(s.silenceMs);
  $('chromeLang').value = s.chromeLang;
  $('stylePrompt').value = s.stylePrompt;
  $('apiKey').value = l.apiKey;
  updateBoxes();
  checkMic();

  if (location.hash === '#welcome') $('welcome').hidden = false;
  if (location.hash === '#mic') {
    $('micStatus').textContent = 'الإضافة تحتاج إذن الميكروفون — اضغط الزر';
    $('micStatus').className = 'status bad';
  }
}

function updateBoxes() {
  const engine = document.querySelector('input[name=engine]:checked').value;
  $('groqBox').style.display = engine === 'groq' ? '' : 'none';
  $('chromeBox').style.display = engine === 'chrome' ? '' : 'none';
}

async function checkMic() {
  try {
    const p = await navigator.permissions.query({ name: 'microphone' });
    showMic(p.state);
    p.onchange = () => showMic(p.state);
  } catch (_) {}
}
function showMic(state) {
  if (state === 'granted') {
    $('micStatus').textContent = '✓ الميكروفون مسموح';
    $('micStatus').className = 'status ok';
  } else if (state === 'denied') {
    $('micStatus').textContent = 'محظور — اضغط أيقونة القفل/الإعدادات بجانب العنوان واسمح بالميكروفون';
    $('micStatus').className = 'status bad';
  }
}

$('micBtn').addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    showMic('granted');
  } catch (e) {
    showMic('denied');
  }
});

document.querySelectorAll('input[name=engine]').forEach((r) => r.addEventListener('change', updateBoxes));

$('shortcutBtn').addEventListener('click', () => {
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});

$('saveBtn').addEventListener('click', async () => {
  const engine = document.querySelector('input[name=engine]:checked').value;
  const apiKey = $('apiKey').value.trim();
  if (engine === 'groq' && apiKey && !apiKey.startsWith('gsk_')) {
    $('saveStatus').textContent = 'مفتاح Groq يبدأ عادةً بـ gsk_ — تأكد أنك نسخته كاملاً';
    $('saveStatus').className = 'status bad';
    return;
  }
  await chrome.storage.sync.set({
    engine,
    model: $('model').value,
    language: $('language').value,
    silenceMs: Number($('silenceMs').value),
    chromeLang: $('chromeLang').value,
    stylePrompt: $('stylePrompt').value.trim()
  });
  await chrome.storage.local.set({ apiKey });
  $('saveStatus').textContent = '✓ تم الحفظ';
  $('saveStatus').className = 'status ok';
  setTimeout(() => { $('saveStatus').textContent = ''; }, 2500);
});

load();
