/* Quiz Quarters shared read-aloud voice. One voice choice for every game on this device. */
(function () {
  var can = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  var KEY = 'qqVoice';
  var P = { voice: '', rate: 1 };
  try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s && typeof s === 'object') { P.voice = s.voice || ''; P.rate = +s.rate || 1; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }

  // Mac novelty voices and old robotic ones that are hard for kids to understand
  var NOVELTY = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley|eSpeak/i;
  function score(v) {
    var n = v.name, s = 0;
    if (/Rishi/i.test(n)) s += 100;                                  // Krystin's pick
    if (/natural|neural|online|premium|enhanced/i.test(n)) s += 50;  // high-quality voices
    if (/Google US English/i.test(n)) s += 40;
    if (/Ava|Samantha|Allison|Susan|Zoe|Evan|Nathan|Jenny|Aria|Guy|Joanna|Matthew/i.test(n)) s += 20;
    if (/^en[-_]US/i.test(v.lang)) s += 10;
    if (v.localService === false) s += 5;
    return s;
  }
  function list() {
    if (!can) return [];
    return speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang) && !NOVELTY.test(v.name); })
      .sort(function (a, b) { return score(b) - score(a); });
  }
  var voice = null;
  function choose() { var vs = list(); voice = vs.filter(function (v) { return v.name === P.voice; })[0] || vs[0] || null; fill(); }

  var timer = null;
  function speak(text, rate) {
    if (!can || !text) return;
    speechSynthesis.cancel(); clearTimeout(timer);
    // a short pause after cancel stops the stutter some browsers have
    timer = setTimeout(function () {
      var u = new SpeechSynthesisUtterance(String(text));
      u.rate = Math.max(0.5, (rate || 1) * (P.rate || 1));
      u.lang = voice ? voice.lang : 'en-US';
      if (voice) u.voice = voice;
      speechSynthesis.speak(u);
    }, 120);
  }
  function stop() { if (can) { clearTimeout(timer); speechSynthesis.cancel(); } }

  /* ---- the Voice button and panel ---- */
  var css = '.qqv-btn{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:90;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #fff;background:#2b2f4a;color:#fff;font:800 15px "Atkinson Hyperlegible Next",Verdana,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.3);cursor:pointer}' +
    '.qqv-btn svg{width:20px;height:20px}' +
    '.qqv-btn:focus-visible,.qqv-p button:focus-visible,.qqv-p select:focus-visible{outline:3px solid #ffc53d;outline-offset:2px}' +
    '.qqv-p{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:91;width:min(340px,calc(100vw - 24px));background:#fff;color:#2b2f4a;border:3px solid #2b2f4a;border-radius:18px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:16px "Atkinson Hyperlegible Next",Verdana,sans-serif}' +
    '.qqv-p h2{margin:0 0 8px;font:800 18px "Atkinson Hyperlegible Next",Verdana,sans-serif;color:#2b2f4a}' +
    '.qqv-p select{width:100%;min-height:44px;border-radius:10px;border:2px solid #c9cde0;background:#fff;color:#2b2f4a;font:700 16px "Atkinson Hyperlegible Next",Verdana,sans-serif;padding:0 8px}' +
    '.qqv-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
    '.qqv-p .c{min-height:40px;padding:0 14px;border-radius:999px;border:2px solid #c9cde0;background:#fff;color:#2b2f4a;font:800 14px "Atkinson Hyperlegible Next",Verdana,sans-serif;cursor:pointer}' +
    '.qqv-p .c[aria-pressed="true"]{background:#2b2f4a;color:#fff;border-color:#2b2f4a}' +
    '.qqv-p .t{background:#2f7cf6;color:#fff;border-color:#2f7cf6}' +
    '.qqv-p .x{margin-left:auto}' +
    '.qqv-p p{margin:8px 0 0;font-size:13px;color:#5b6180}';
  var btn, panel;
  function mount() {
    if (!can || btn) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'qqv-btn'; btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>Voice';
    panel = document.createElement('div');
    panel.className = 'qqv-p'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Read-aloud voice');
    panel.innerHTML = '<h2>Read-aloud voice</h2><select id="qqvSel" aria-label="Voice"></select>' +
      '<div class="qqv-row"><button type="button" class="c" data-r="1">Normal speed</button><button type="button" class="c" data-r="0.85">A little slower</button></div>' +
      '<div class="qqv-row"><button type="button" class="c t" id="qqvTest">Test it</button><button type="button" class="c x" id="qqvX">Done</button></div>' +
      '<p>Your choice is saved for every Quiz Quarters game on this device.</p>';
    document.body.appendChild(panel); document.body.appendChild(btn);
    btn.onclick = function () { panel.hidden ? open() : close(); };
    panel.querySelector('#qqvX').onclick = close;
    panel.querySelector('#qqvTest').onclick = function () { speak('Hi! This is how I sound when I read your questions.'); };
    panel.querySelector('#qqvSel').onchange = function (e) { P.voice = e.target.value; save(); choose(); speak('Hi! This is my voice.'); };
    Array.prototype.forEach.call(panel.querySelectorAll('[data-r]'), function (b) {
      b.onclick = function () { P.rate = +b.dataset.r; save(); marks(); speak('This is my speed.'); };
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, true);
    fill(); marks();
  }
  function marks() { if (!panel) return; Array.prototype.forEach.call(panel.querySelectorAll('[data-r]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.r === (P.rate || 1))); }); }
  function fill() {
    var sel = document.getElementById('qqvSel'); if (!sel) return;
    var vs = list();
    sel.innerHTML = vs.length ? vs.map(function (v) {
      var nm = v.name.replace(/Microsoft |Google |\(.*?\)/g, '').trim() || v.name;
      return '<option value="' + v.name.replace(/"/g, '&quot;') + '"' + (voice && v.name === voice.name ? ' selected' : '') + '>' + nm.replace(/</g, '&lt;') + '</option>';
    }).join('') : '<option>Default voice</option>';
  }
  function open() { if (!panel) mount(); if (!panel) return; fill(); marks(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); panel.querySelector('#qqvSel').focus(); }
  function close() { if (!panel) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }

  window.QQVoice = { speak: speak, stop: stop, open: open, available: can };
  if (can) { choose(); speechSynthesis.onvoiceschanged = choose; }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
