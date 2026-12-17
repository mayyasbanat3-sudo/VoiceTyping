// Voice Typing (إملاء صوتي) — https://github.com/mayyasbanat3-sudo/VoiceTyping
// Copyright (c) 2026 Mayyas Banat. All rights reserved. See LICENSE.

// يعمل داخل كل صفحة: يكتب النص في الحقل المحدد ويعرض علامة الميكروفون.
(() => {
  if (window.__voiceTypingLoaded) return;
  window.__voiceTypingLoaded = true;

  const IS_TOP = window.top === window;
  let lastEditable = null;

  // ---------- إيجاد الحقل النصي ----------
  function deepActive() {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    return el;
  }
  function isTextInput(el) {
    if (!el || el.disabled || el.readOnly) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName === 'INPUT') {
      const t = (el.type || 'text').toLowerCase();
      return ['text', 'search', 'url', 'email', 'tel', ''].includes(t);
    }
    return false;
  }
  function isEditable(el) {
    return !!el && (isTextInput(el) || el.isContentEditable);
  }

  document.addEventListener('focusin', (e) => {
    const el = e.composedPath ? e.composedPath()[0] : e.target;
    if (isEditable(el)) lastEditable = el;
  }, true);

  function findTarget() {
    const a = deepActive();
    if (isEditable(a)) return a;
    if (lastEditable && lastEditable.isConnected && document.hasFocus()) return lastEditable;
    return null;
  }

  // ---------- الكتابة ----------
  const NO_SPACE_BEFORE = /^[\s.,،؛;:!?؟)\]}»"'%]/;

  function needsSpace(prevChar, text) {
    if (!prevChar) return false;
    if (/\s/.test(prevChar)) return false;
    if (/[(\[{«"'\/]/.test(prevChar)) return false;
    return !NO_SPACE_BEFORE.test(text);
  }

  function insertText(text) {
    const el = findTarget();
    if (!el) return false;
    el.focus();

    let prev = '';
    if (isTextInput(el)) {
      const pos = el.selectionStart ?? el.value.length;
      prev = el.value.charAt(pos - 1);
    } else {
      const sel = window.getSelection();
      if (sel && sel.rangeCount) {
        const r = sel.getRangeAt(0).cloneRange();
        r.collapse(true);
        try {
          r.setStart(el, 0);
          const s = r.toString();
          prev = s.charAt(s.length - 1);
        } catch (_) {}
      }
    }
    const toInsert = (needsSpace(prev, text) ? ' ' : '') + text;

    // execCommand يحافظ على التراجع (Ctrl+Z) ويعمل مع React وأغلب المحررات
    let ok = false;
    try { ok = document.execCommand('insertText', false, toInsert); } catch (_) {}
    if (!ok && isTextInput(el)) {
      const s = el.selectionStart ?? el.value.length;
      const e = el.selectionEnd ?? el.value.length;
      el.setRangeText(toInsert, s, e, 'end');
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: toInsert }));
      ok = true;
    }
    return ok;
  }

  // ---------- الرسائل ----------
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    switch (msg.type) {
      case 'ping':
        sendResponse({ ok: true });
        return;
      case 'insert': {
        // تُرسَل لكل الإطارات؛ يكتب فقط الإطار الذي فيه التركيز
        if (isFrameFocused()) return;            // إطار داخلي سيتولى الكتابة
        if (!IS_TOP && !document.hasFocus()) return;
        const done = insertText(msg.text);
        if (IS_TOP) {
          ui.preview('');
          if (!done) {
            ui.flash('لا يوجد حقل نصي محدد — انقر داخل مربع الكتابة');
            ui.lastText(msg.text);
          }
        }
        return;
      }
      case 'ui':
        if (IS_TOP) ui.set(msg.state, msg.message);
        return;
      case 'webspeech-start':
        if (IS_TOP) webSpeech.start(msg.lang);
        return;
      case 'webspeech-stop':
        if (IS_TOP) webSpeech.stop();
        return;
    }
  });

  function isFrameFocused() {
    const a = document.activeElement;
    return !!a && (a.tagName === 'IFRAME' || a.tagName === 'FRAME');
  }

  if (!IS_TOP) return; // ما يلي خاص بالصفحة الرئيسية فقط

  // ---------- علامة الميكروفون ----------
  const ui = (() => {
    let host = null, root = null, els = {};
    let hideTimer = null;

    function build() {
      if (host) return;
      host = document.createElement('div');
      host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;left:50%;bottom:24px;transform:translateX(-50%);';
      root = host.attachShadow({ mode: 'closed' });
      root.innerHTML = `
        <style>
          .pill{display:flex;align-items:center;gap:10px;direction:rtl;
            font:500 14px/1.4 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;
            background:#16161a;color:#fff;border-radius:999px;padding:8px 10px 8px 16px;
            box-shadow:0 8px 30px rgba(0,0,0,.35);max-width:min(560px,90vw);user-select:none}
          .mic{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;
            background:#e53935;cursor:pointer;border:none;padding:0;position:relative}
          .mic svg{width:18px;height:18px;fill:#fff}
          .pill.listening .mic::after{content:"";position:absolute;inset:-4px;border-radius:50%;
            border:2px solid #e53935;animation:pulse 1.4s ease-out infinite}
          .pill.processing .mic{background:#f59e0b}
          .pill.error .mic{background:#6b7280}
          @keyframes pulse{0%{transform:scale(1);opacity:1}100%{transform:scale(1.5);opacity:0}}
          .txt{display:flex;flex-direction:column;min-width:0}
          .status{white-space:nowrap}
          .preview{opacity:.7;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:420px}
          .preview:empty{display:none}
          .close{background:transparent;border:none;color:#9ca3af;cursor:pointer;font-size:18px;padding:0 6px}
          .close:hover{color:#fff}
          .copy{background:#2d2d35;border:none;color:#fff;border-radius:999px;padding:4px 10px;cursor:pointer;font:inherit;font-size:12px;display:none}
        </style>
        <div class="pill" part="pill">
          <button class="mic" title="إيقاف (Alt+Shift+D)">
            <svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>
          </button>
          <div class="txt"><span class="status"></span><span class="preview"></span></div>
          <button class="copy">نسخ</button>
          <button class="close" title="إيقاف">✕</button>
        </div>`;
      els.pill = root.querySelector('.pill');
      els.status = root.querySelector('.status');
      els.preview = root.querySelector('.preview');
      els.copy = root.querySelector('.copy');
      // منع سرقة التركيز من الحقل النصي عند النقر على العلامة
      root.addEventListener('mousedown', (e) => e.preventDefault(), true);
      root.querySelector('.mic').addEventListener('click', toggleFromPage);
      root.querySelector('.close').addEventListener('click', toggleFromPage);
      els.copy.addEventListener('click', () => {
        navigator.clipboard.writeText(els.copy.dataset.text || '').then(() => flash('تم النسخ'));
      });
      document.documentElement.appendChild(host);
    }

    const LABELS = {
      listening: 'أستمع… تكلّم',
      processing: 'جاري الكتابة…',
      finishing: 'جاري إنهاء آخر جملة…',
      error: 'خطأ'
    };

    function set(state, message) {
      clearTimeout(hideTimer);
      if (state === 'off') {
        if (host) { host.remove(); host = null; root = null; els = {}; }
        return;
      }
      build();
      els.pill.className = 'pill ' + state;
      els.status.textContent = message || LABELS[state] || '';
      if (state === 'error' && !message) els.status.textContent = 'حدث خطأ';
    }
    function preview(t) { if (els.preview) els.preview.textContent = t || ''; }
    function flash(t) {
      if (!host) { build(); els.pill.className = 'pill error'; hideTimer = setTimeout(() => set('off'), 3500); }
      preview(t);
    }
    function lastText(t) {
      if (!els.copy) return;
      els.copy.dataset.text = t;
      els.copy.style.display = 'inline-block';
    }
    return { set, preview, flash, lastText };
  })();

  function toggleFromPage() {
    chrome.runtime.sendMessage({ type: 'toggle' }).catch(() => {});
  }

  // ---------- المحرك المجاني (المدمج في كروم) ----------
  const webSpeech = (() => {
    let rec = null, wanted = false;

    // أوامر صوتية للترقيم (المحرك المجاني لا يضع فواصل بنفسه)
    const COMMANDS = [
      [/\s*(فاصلة منقوطة)\s*/g, '؛ '],
      [/\s*(فاصلة|فاصله)\s*/g, '، '],
      [/\s*(علامة استفهام|علامه استفهام)\s*/g, '؟ '],
      [/\s*(علامة تعجب|علامه تعجب)\s*/g, '! '],
      [/\s*(نقطتين|نقطتان)\s*/g, ': '],
      [/\s*(نقطة|نقطه)\s*/g, '. '],
      [/\s*(سطر جديد)\s*/g, '\n'],
      [/\s*\bcomma\b\s*/gi, ', '],
      [/\s*\bperiod\b\s*/gi, '. '],
      [/\s*\bquestion mark\b\s*/gi, '? '],
      [/\s*\bnew line\b\s*/gi, '\n']
    ];
    function applyCommands(t) {
      for (const [re, rep] of COMMANDS) t = t.replace(re, rep);
      return t.replace(/[ ]{2,}/g, ' ').trim();
    }

    function start(lang) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        ui.set('error', 'المتصفح لا يدعم المحرك المجاني');
        chrome.runtime.sendMessage({ type: 'webspeech-ended' }).catch(() => {});
        return;
      }
      wanted = true;
      rec = new SR();
      rec.lang = lang || 'ar-SA';
      rec.continuous = true;
      rec.interimResults = true;

      rec.onstart = () => ui.set('listening');
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) {
            const t = applyCommands(r[0].transcript);
            if (t) chrome.runtime.sendMessage({ type: 'webspeech-text', text: t }).catch(() => {});
          } else {
            interim += r[0].transcript;
          }
        }
        ui.preview(interim);
      };
      rec.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          wanted = false;
          ui.set('error', 'اسمح بالميكروفون لهذا الموقع من أيقونة القفل بجانب العنوان');
          setTimeout(() => chrome.runtime.sendMessage({ type: 'webspeech-ended' }).catch(() => {}), 3500);
        } else if (e.error === 'network') {
          ui.set('error', 'المحرك المجاني يحتاج اتصال إنترنت');
        }
      };
      // كروم يوقف التعرّف بعد صمت طويل — نعيد تشغيله تلقائياً
      rec.onend = () => {
        if (wanted) { try { rec.start(); } catch (_) {} }
      };
      try { rec.start(); } catch (_) {}
    }

    function stop() {
      wanted = false;
      if (rec) { try { rec.stop(); } catch (_) {} rec = null; }
      ui.preview('');
    }
    return { start, stop };
  })();
})();
