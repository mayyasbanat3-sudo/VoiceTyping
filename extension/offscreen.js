// Voice Typing (إملاء صوتي) — https://github.com/mayyasbanat3-sudo/VoiceTyping
// Copyright (c) 2026 Mayyas Banat. All rights reserved. See LICENSE.

// مسجّل الصوت: يسجّل من الميكروفون، يقسّم الكلام عند كل وقفة،
// ويرسل كل جملة إلى محرك Groq ثم يعيد النص بالترتيب.

const GROQ_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const TICK_MS = 50;
const MAX_SEGMENT_MS = 28000;   // أقصى طول للمقطع الواحد
const MIN_SPEECH_MS = 250;      // أقل مدة كلام فعلي لإرسال المقطع

// عبارات وهمية يكتبها المحرك أحياناً عند الصمت أو الضجيج
const HALLUCINATIONS = [
  /اشترك(وا)? في القناة/, /ترجمة\s*نانسي/, /شكرا(ً)? لكم على المشاهدة/,
  /^شكرا(ً)?[.!]?$/, /subtitles? by/i, /thanks? for watching/i, /^you$/i,
  /amara\.org/i, /^\.+$/, /^[\s.،,!?؟-]*$/
];

let settings = null;
let stream = null, audioCtx = null, analyser = null, buf = null, timer = null;
let running = false, stopping = false;

// حالة المقطع الحالي
let recorder = null, segStart = 0, speechMs = 0, silenceStart = 0;
let noiseFloor = 0.008;

// ترتيب النتائج
let seq = 0, nextToEmit = 0, inflight = 0;
const results = new Map();
let lastText = '';

function send(msg) { chrome.runtime.sendMessage(msg).catch(() => {}); }

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.target !== 'offscreen') return;
  if (msg.type === 'start') start(msg.settings);
  else if (msg.type === 'stop') stop();
  else if (msg.type === 'abort') cleanup();
});

async function start(s) {
  if (running) return;
  settings = s;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
  } catch (e) {
    send({ type: 'mic-denied', message: e.name });
    return;
  }
  audioCtx = new AudioContext();
  const src = audioCtx.createMediaStreamSource(stream);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 2048;
  buf = new Float32Array(analyser.fftSize);
  src.connect(analyser);

  running = true; stopping = false;
  seq = 0; nextToEmit = 0; inflight = 0; results.clear(); lastText = '';
  startSegment();
  timer = setInterval(tick, TICK_MS);
  send({ type: 'status', state: 'listening' });
}

function startSegment() {
  const chunks = [];
  const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime });
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  rec._chunks = chunks;
  rec.start();
  recorder = rec;
  segStart = performance.now();
  speechMs = 0;
  silenceStart = 0;
}

function rms() {
  analyser.getFloatTimeDomainData(buf);
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  return Math.sqrt(sum / buf.length);
}

function tick() {
  if (!running || !recorder) return;
  const now = performance.now();
  const level = rms();
  const threshold = Math.max(0.012, noiseFloor * 3);
  const isSpeech = level > threshold;

  // تتبّع مستوى الضجيج في الخلفية أثناء الصمت
  if (!isSpeech) noiseFloor = noiseFloor * 0.98 + level * 0.02;

  if (isSpeech) {
    speechMs += TICK_MS;
    silenceStart = 0;
  } else if (speechMs > 0 && !silenceStart) {
    silenceStart = now;
  }

  const segLen = now - segStart;
  const pausedLongEnough = silenceStart && (now - silenceStart) >= (settings.silenceMs || 800);

  if (speechMs >= MIN_SPEECH_MS && pausedLongEnough) {
    cutSegment(true);
  } else if (segLen >= MAX_SEGMENT_MS) {
    // مقطع طويل: نرسله إن كان فيه كلام، وإلا نتخلص منه
    cutSegment(speechMs >= MIN_SPEECH_MS);
  } else if (speechMs > 0 && speechMs < MIN_SPEECH_MS && pausedLongEnough) {
    // صوت قصير جداً (نقرة، سعال) — نتجاهله
    cutSegment(false);
  }
}

function cutSegment(shouldSend, restart = true) {
  const rec = recorder;
  recorder = null;
  if (!rec) return;
  if (shouldSend) {
    const id = seq++;
    inflight++;
    send({ type: 'status', state: 'processing' });
    rec.onstop = () => {
      const blob = new Blob(rec._chunks, { type: rec.mimeType });
      transcribe(blob, id);
    };
  }
  try { rec.stop(); } catch (_) {}
  if (restart && running) startSegment();
}

async function transcribe(blob, id) {
  let text = '';
  try {
    const fd = new FormData();
    fd.append('file', blob, 'speech.webm');
    fd.append('model', settings.model || 'whisper-large-v3');
    fd.append('response_format', 'json');
    fd.append('temperature', '0');
    if (settings.language && settings.language !== 'auto') fd.append('language', settings.language);
    // نعطي المحرك مثالاً للأسلوب + آخر ما كُتب ليحافظ على السياق
    const prompt = (settings.stylePrompt || '') + ' ' + lastText.slice(-200);
    if (prompt.trim()) fd.append('prompt', prompt.trim().slice(-800));

    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + settings.apiKey },
      body: fd
    });
    if (!res.ok) {
      let message = 'خطأ من الخادم (' + res.status + ')';
      if (res.status === 401) message = 'مفتاح Groq غير صحيح — راجع صفحة الإعدادات';
      else if (res.status === 429) message = 'تجاوزت الحد المجاني المؤقت — انتظر قليلاً ثم أعد المحاولة';
      else if (res.status === 413) message = 'المقطع الصوتي أكبر من المسموح';
      send({ type: 'error', message, fatal: res.status === 401 });
      if (res.status === 401) { running = false; cleanup(); }
    } else {
      const data = await res.json();
      text = (data.text || '').trim();
      if (HALLUCINATIONS.some((re) => re.test(text))) text = '';
    }
  } catch (e) {
    send({ type: 'error', message: 'تعذّر الاتصال بالإنترنت' });
  }
  results.set(id, text);
  inflight--;
  flush();
}

// إخراج النصوص بنفس ترتيب الكلام حتى لو وصلت الردود بترتيب مختلف
function flush() {
  while (results.has(nextToEmit)) {
    const t = results.get(nextToEmit);
    results.delete(nextToEmit);
    nextToEmit++;
    if (t) {
      lastText = (lastText + ' ' + t).slice(-400);
      send({ type: 'transcript', text: t });
    }
  }
  if (inflight === 0) {
    if (stopping) finishStop();
    else if (running) send({ type: 'status', state: 'listening' });
  }
}

function stop() {
  if (!running) { send({ type: 'done' }); return; }
  running = false;
  stopping = true;
  clearInterval(timer);
  cutSegment(speechMs >= MIN_SPEECH_MS, false);
  releaseMic();
  if (inflight === 0) finishStop();
}

function finishStop() {
  stopping = false;
  send({ type: 'done' });
}

function releaseMic() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  if (audioCtx) audioCtx.close().catch(() => {});
  audioCtx = null;
}

function cleanup() {
  running = false; stopping = false;
  clearInterval(timer);
  if (recorder) { try { recorder.stop(); } catch (_) {} recorder = null; }
  releaseMic();
}
