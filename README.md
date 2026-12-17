<div align="center">

<img src="docs/images/icon.png" width="112" alt="Voice Typing icon" />

# Voice Typing · إملاء صوتي

**Talk instead of typing, on any website. Arabic and English in the same sentence.**<br/>
A Chrome extension that turns your voice into clean, punctuated text, right where your cursor is.

[![Release](https://img.shields.io/github/v/release/mayyasbanat3-sudo/VoiceTyping?color=7A5CFF&label=release)](https://github.com/mayyasbanat3-sudo/VoiceTyping/releases/latest)
[![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](#requirements)
[![Languages](https://img.shields.io/badge/languages-Arabic%20%2B%20English-8B5CF6)](#features)
[![Price](https://img.shields.io/badge/price-free-22C55E)](#engines)
[![License: All rights reserved](https://img.shields.io/badge/license-All%20rights%20reserved-E53935)](LICENSE)

[![Instagram](https://img.shields.io/badge/Instagram-@mayyas.banat-E4405F?logo=instagram&logoColor=white)](https://instagram.com/mayyas.banat)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-+972%20594%20629%20259-25D366?logo=whatsapp&logoColor=white)](https://wa.me/972594629259)

<img src="docs/images/screenshot-hero.png" width="820" alt="Voice Typing writing a product description on a web page" />

[**Download**](https://github.com/mayyasbanat3-sudo/VoiceTyping/releases/latest) ·
[Install guide](#install) ·
[Changelog](CHANGELOG.md) ·
[بالعربي](#بالعربي)

</div>

---

## Why

I sell gaming accessories online, and every product needs a long description, every customer
needs a detailed answer. Typing all of that is slow. Recording voice notes isn't always an option.

Voice Typing lets you **speak and get written text**: press a shortcut, talk naturally, and each
sentence appears in the text box you're in. It understands Arabic mixed with English brand names
(*Logitech, Razer, RGB*), writes numbers as digits (*250*, *2–3*), and adds commas and question marks
by itself.

## Features

- 🎙️ **Works on any website**: social media posts, chats, email, store dashboards. Any regular text box or rich-text editor.
- 🌍 **Arabic + English in one sentence**: English words stay in English letters, Arabic stays Arabic.
- 🔢 **Numbers and punctuation** written automatically, no need to say "comma".
- ⌨️ **One shortcut**: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> to start and stop, or click the toolbar icon. Changeable.
- 🔴 **Clear microphone indicator** at the bottom of the page, click it to stop.
- 🏷️ **Learns your vocabulary**: add your product and brand names once, they're recognised better.
- ↩️ **Undo friendly**: inserted text behaves like typed text, <kbd>Ctrl</kbd>+<kbd>Z</kbd> works.
- 🔒 **Private**: no account, no tracking, no server of mine. Your API key stays on your computer.
- 💸 **Free**: both engines cost nothing.

<div align="center">
<img src="docs/images/screenshot-states.png" width="820" alt="Microphone indicator states" />
</div>

## Engines

| | **Groq** (recommended) | **Chrome built-in** |
|---|---|---|
| Arabic + English mixed | ✅ Excellent | ⚠️ English often written in Arabic letters |
| Automatic punctuation | ✅ Yes | ❌ Say «فاصلة», «نقطة», «علامة استفهام», «سطر جديد» |
| Numbers as digits | ✅ Yes | ✅ Mostly |
| Text appears | After each sentence (short pause) | Live, word by word |
| Needs | A free Groq API key, no credit card | Nothing |
| Microphone permission | Once, for all sites | Once per website |

Groq offers a free tier with hourly and daily limits, plenty for normal typing. If you hit the
limit, the indicator tells you; wait a little and carry on.

## Install

> The extension is installed in *developer mode*, it is not on the Chrome Web Store yet.

1. **Download** `VoiceTyping-vX.Y.Z.zip` from the [latest release](https://github.com/mayyasbanat3-sudo/VoiceTyping/releases/latest).
2. **Extract** it to a folder you'll keep, for example `Documents\VoiceTyping`. Don't delete this folder later, Chrome runs the extension from it.
3. Open **`chrome://extensions`** in Chrome.
4. Turn on **Developer mode** (top-right switch).
5. Click **Load unpacked** and select the extracted **`VoiceTyping`** folder (the one that contains `manifest.json`).
6. Pin it: click the 🧩 puzzle icon next to the address bar, then the 📌 pin next to *Voice Typing*.

The settings page opens automatically. Then:

7. Click **Allow microphone** and accept.
8. Create a free key at **[console.groq.com/keys](https://console.groq.com/keys)** → *Create API Key* → copy it (starts with `gsk_`).
9. Paste it in **API key** and click **Save**.

Works the same in other Chromium browsers: Microsoft Edge (`edge://extensions`), Brave, Opera, Arc.

<div align="center">
<img src="docs/images/screenshot-settings.png" width="520" alt="Settings page" />
</div>

## Usage

1. Click inside any text box.
2. Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> (or click the toolbar icon). A red microphone appears at the bottom.
3. Talk naturally. Pause briefly at the end of a sentence and it's written.
4. Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> again, or click the microphone, to stop.

| Indicator | Meaning |
|---|---|
| 🔴 Red, pulsing | Listening |
| 🟠 Amber | Writing the last sentence |
| ⚪ Grey | A hint or an error, read the message |

**Tips**

- Put the product names, brands and phrases you use most in **"Example of your writing style"**.
  The engine copies that style and recognises those words better.
- Think a lot while you speak? Set **"Silence before writing"** to 1.2 s or 1.8 s.
- To change the shortcut: settings → **Change shortcut**, or `chrome://extensions/shortcuts`.

## Requirements

- Google Chrome 116 or later (or another Chromium browser)
- A microphone
- Internet connection
- Windows, macOS, Linux or ChromeOS

## Privacy

- Audio is sent **only** to the engine you choose: Groq (`api.groq.com`) or Google's speech service built into Chrome.
- Only short segments that contain speech are sent; silence is dropped on your computer.
- Your API key is stored with `chrome.storage.local` on your computer and is never synced or shared.
- No analytics, no tracking, no accounts, no server operated by the author.

## Troubleshooting

**Nothing is written.** Click inside the text box first, then start. On pages that were open before
you installed the extension, refresh the page once (<kbd>F5</kbd>).

**"Invalid Groq key".** The key was mistyped, deleted, or expired. Create a new one and save it.

**"Free limit reached".** Wait a minute and continue, or switch to the Chrome engine for a while.

**Doesn't work on some pages.** Chrome blocks all extensions on `chrome://` pages and on the Chrome Web Store. That's by design.

**Chrome shows a "Developer mode extensions" warning.** Normal for extensions installed from a folder. Close it, don't disable the extension.

## How it works

```
 Microphone ─▶ offscreen recorder ─▶ silence detection splits sentences
                                            │
                                            ▼
                                Groq speech engine
                                            │  text, in order
                                            ▼
 Text box ◀── content script inserts at the cursor ◀── service worker
```

Recording happens in an extension *offscreen document*, so the microphone permission is granted once
to the extension instead of to each website. Each sentence is sent with a short style prompt and the
previous sentence as context, which keeps English terms, numbers and punctuation consistent.
Responses are re-ordered so text always appears in the order you spoke.

## Project structure

```
extension/
├── manifest.json     Manifest V3: permissions, shortcut, icons
├── background.js     Service worker: start/stop, routes messages between parts
├── offscreen.html/js Microphone recording, silence detection, Groq requests
├── content.js        Inserts text at the cursor, microphone indicator, Chrome engine
├── options.html/js/css Settings page
├── defaults.js       Default settings
└── icons/            16, 32, 48, 128 px
```

## Author

<table>
  <tr>
    <td><img src="docs/images/icon.png" width="64" alt="" /></td>
    <td>
      <b>Mayyas Banat</b><br/>
      Designed and built Voice Typing.<br/>
      <a href="https://instagram.com/mayyas.banat">Instagram @mayyas.banat</a> ·
      <a href="https://wa.me/972594629259">WhatsApp +972 594 629 259</a>
    </td>
  </tr>
</table>

Also by me: [Phone Audio Receiver](https://github.com/mayyasbanat3-sudo/PhoneAudioReceiver), hear your phone through your PC headphones over Bluetooth.

Questions, ideas or bug reports: open an [issue](https://github.com/mayyasbanat3-sudo/VoiceTyping/issues)
or reach me on Instagram.

## License

© 2026 **Mayyas Banat**. All rights reserved. See [LICENSE](LICENSE).

You may download and use Voice Typing for free, for personal or business use.
Copying, modifying, redistributing or republishing the code, the design or the images,
in whole or in part, requires written permission from the author.

---

<div dir="rtl">

## بالعربي

**إملاء صوتي** إضافة لمتصفح كروم بتحوّل كلامك لنص مكتوب في أي موقع، بدل ما تكتب بإيدك.
بتفهم العربي مع الكلمات الإنجليزية بنفس الجملة، بتكتب الأرقام كأرقام، وبتحط الفواصل وعلامات الاستفهام لحالها.

### ليش عملتها؟

عندي صفحة لبيع إكسسوارات الجيمنج، وكل منتج بدّه وصف طويل وكل زبون بدّه شرح مفصّل.
الكتابة بتاخد وقت كثير، والرسائل الصوتية مش دايماً مناسبة. هلّق بحكي، والكلام بيصير نص مرتّب.

### المميزات

- 🎙️ **بتشتغل بأي موقع:** منشورات، محادثات، إيميل، لوحة تحكم المتجر، وأي مربع كتابة.
- 🌍 **عربي وإنجليزي بنفس الجملة:** كلمات مثل Logitech و RGB بتنكتب بالإنجليزي.
- 🔢 **أرقام وفواصل تلقائياً** بدون ما تحكي «فاصلة».
- ⌨️ **اختصار واحد:** <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> للتشغيل والإيقاف.
- 🔒 **خصوصية:** بدون حساب وبدون تتبّع، والمفتاح بيضل على جهازك.
- 💸 **مجانية بالكامل.**

### طريقة التنزيل والتثبيت

1. **نزّل** ملف `VoiceTyping-vX.Y.Z.zip` من صفحة [الإصدارات](https://github.com/mayyasbanat3-sudo/VoiceTyping/releases/latest).
2. **فك الضغط** وحط المجلد بمكان ثابت مثل «المستندات». لا تحذفه بعدين، لأن كروم بيشغّل الإضافة منه.
3. افتح **`chrome://extensions`** بكروم.
4. فعّل **وضع المطوّر** (Developer mode) من فوق على اليمين.
5. اضغط **تحميل إضافة غير مُجمّعة** (Load unpacked)، واختر مجلد **VoiceTyping** (اللي فيه ملف `manifest.json`).
6. ثبّت الأيقونة: اضغط 🧩 جنب شريط العنوان، وبعدين 📌 جنب «إملاء صوتي».

بتفتح صفحة الإعدادات لحالها، وبعدها:

7. اضغط **السماح بالميكروفون** ووافق.
8. اعمل مفتاح مجاني من **[console.groq.com/keys](https://console.groq.com/keys)** ← *Create API Key* ← انسخه (بيبلش بـ `gsk_`).
9. الصقه بخانة **مفتاح API** واضغط **حفظ**.

### طريقة الاستخدام

1. اضغط جوّا أي مربع كتابة.
2. اضغط <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>، بتطلع علامة ميكروفون حمرا تحت.
3. احكي عادي، ووقّف شوي بآخر الجملة، بتنكتب لحالها.
4. اضغط نفس الاختصار أو علامة الميكروفون للإيقاف.

**نصيحة:** حط أسماء منتجاتك والماركات اللي بتحكيها كثير بخانة «مثال على أسلوب كتابتك»، فبيتعرّف عليها أحسن.

### مشاكل شائعة

- **ما انكتب إشي:** اضغط جوّا مربع الكتابة أول، وإذا الصفحة كانت مفتوحة قبل التثبيت حدّثها بـ <kbd>F5</kbd>.
- **«مفتاح Groq غير صحيح»:** اعمل مفتاح جديد والصقه بالإعدادات.
- **«تجاوزت الحد المجاني»:** استنى دقيقة وكمّل.
- **كروم بيطلّع تنبيه عن «وضع المطوّر»:** طبيعي، سكّره وما توقّف الإضافة.

تصميم وبرمجة **مياس بنات · Mayyas Banat**.
للتواصل: [انستغرام @mayyas.banat](https://instagram.com/mayyas.banat) ·
[واتساب ‎+972 594 629 259](https://wa.me/972594629259)

جميع الحقوق محفوظة © 2026 مياس بنات (Mayyas Banat).
بتقدر تنزّل الإضافة وتستخدمها مجاناً لإلك أو لشغلك. أما نسخ الكود أو التصميم أو الصور، أو تعديلها،
أو إعادة نشرها أو بيعها، كلياً أو جزئياً، فممنوع بدون إذن كتابي من المؤلف. التفاصيل بملف [LICENSE](LICENSE).

</div>
