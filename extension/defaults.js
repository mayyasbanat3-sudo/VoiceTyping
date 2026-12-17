// Voice Typing (إملاء صوتي) — https://github.com/mayyasbanat3-sudo/VoiceTyping
// Copyright (c) 2026 Mayyas Banat. All rights reserved. See LICENSE.

// إعدادات افتراضية مشتركة بين الخلفية وصفحة الإعدادات
const DEFAULT_SETTINGS = {
  engine: 'groq',              // 'groq' | 'chrome'
  model: 'whisper-large-v3',   // دقة عالية؛ أو 'whisper-large-v3-turbo' للسرعة
  language: 'ar',              // 'ar' | 'en' | 'auto'
  chromeLang: 'ar-SA',         // لهجة محرك كروم المجاني
  silenceMs: 800,              // مدة الصمت قبل كتابة الجملة
  // نص إرشادي يوجّه المحرك لأسلوب الكتابة: إنجليزي بحروف إنجليزية، أرقام، فواصل.
  stylePrompt:
    'مرحباً بكم في متجرنا لإكسسوارات الـ Gaming. اليوم عندنا ماوس Logitech G502 HERO، ' +
    'وكيبورد Razer BlackWidow V4 بإضاءة RGB، وسماعة HyperX Cloud II. ' +
    'السعر 250 ريال، والشحن خلال 3 أيام. هل عندك أي سؤال؟'
};

// المفتاح يُحفظ محلياً فقط (لا يُزامَن مع حساب جوجل)
const DEFAULT_LOCAL = { apiKey: '' };
