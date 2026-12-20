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
  // The Voice button sits in the page's own top line, next to "Quiz Quarters", so it never floats over questions or controls.
  var css = '.qqv-btn{position:static;display:inline-flex;align-items:center;gap:6px;vertical-align:middle;min-height:40px;margin:0 0 0 10px;padding:0 14px;border-radius:999px;border:2px solid #2b2f4a;background:#2b2f4a;color:#fff;font:800 14px "Atkinson Hyperlegible Next",Verdana,sans-serif;box-shadow:none;cursor:pointer;flex:none}' +
    '.qqv-btn.qqv-solo{display:flex;margin:24px auto calc(24px + env(safe-area-inset-bottom,0px))}' +
    '.qqv-btn svg{width:20px;height:20px}' +
    '.qqv-under{position:relative;z-index:5;display:flex;justify-content:flex-end;padding:8px max(16px,env(safe-area-inset-right,0px)) 0 16px}' +
    '@media (max-width:560px){.qqv-btn:not(.qqv-solo){padding:0;width:40px;justify-content:center;margin-left:6px}.qqv-btn:not(.qqv-solo) .qqv-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}' +
    '.qqv-btn:focus-visible,.qqv-p button:focus-visible,.qqv-p select:focus-visible{outline:3px solid #ffc53d;outline-offset:2px}' +
    '.qqv-p{position:fixed;left:12px;top:60px;z-index:1000;width:min(340px,calc(100vw - 24px));background:#fff;color:#2b2f4a;border:3px solid #2b2f4a;border-radius:18px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:16px "Atkinson Hyperlegible Next",Verdana,sans-serif}' +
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
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg><span class="qqv-t">Voice</span>';
    btn.title = 'Read-aloud voice'; btn.setAttribute('aria-label', 'Read-aloud voice');
    panel = document.createElement('div');
    panel.className = 'qqv-p'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Read-aloud voice');
    panel.innerHTML = '<h2>Read-aloud voice</h2><select id="qqvSel" aria-label="Voice"></select>' +
      '<div class="qqv-row"><button type="button" class="c" data-r="1">Normal speed</button><button type="button" class="c" data-r="0.85">A little slower</button></div>' +
      '<div class="qqv-row"><button type="button" class="c t" id="qqvTest">Test it</button><button type="button" class="c x" id="qqvX">Done</button></div>' +
      '<p>Your choice is saved for every Quiz Quarters game on this device.</p>';
    document.body.appendChild(panel);
    seat();
    window.addEventListener('resize', function () { clearTimeout(seatT); seatT = setTimeout(seat, 150); });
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
  // Put the button beside the "Quiz Quarters" link. If that makes a sticky top bar wrap onto a
  // second line (small phones), give it its own little row just under the bar instead.
  var seatT = null, row = null;
  function stickyAncestor(el) { for (var e = el; e && e !== document.body; e = e.parentElement) { var p = getComputedStyle(e).position; if (p === 'sticky' || p === 'fixed') return e; } return null; }
  function seat() {
    var home = document.querySelector('a.home[href^="quiz-quarters"], a[href^="quiz-quarters/"]');
    if (!home || !home.parentNode) { btn.classList.add('qqv-solo'); if (btn.parentNode !== document.body) document.body.appendChild(btn); return; }
    var bar = stickyAncestor(home);
    home.parentNode.insertBefore(btn, home.nextSibling);
    if (bar) {
      var withBtn = bar.offsetHeight;
      btn.parentNode.removeChild(btn); var without = bar.offsetHeight;
      if (withBtn > without + 12) {
        if (!row) { row = document.createElement('div'); row.className = 'qqv-under'; }
        bar.parentNode.insertBefore(row, bar.nextSibling); row.appendChild(btn); return;
      }
      home.parentNode.insertBefore(btn, home.nextSibling);
    }
    if (row && row.parentNode) row.parentNode.removeChild(row);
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
  function place() {
    var r = btn.getBoundingClientRect(), w = panel.offsetWidth || 340, h = panel.offsetHeight || 230;
    var left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
    var top = r.bottom + 8; if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 8);
    panel.style.left = left + 'px'; panel.style.top = top + 'px';
  }
  function open() { if (!panel) mount(); if (!panel) return; fill(); marks(); panel.hidden = false; place(); btn.setAttribute('aria-expanded', 'true'); panel.querySelector('#qqvSel').focus(); }
  function close() { if (!panel) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }

  window.addEventListener('resize', function () { if (panel && !panel.hidden) place(); });
  window.addEventListener('scroll', function () { if (panel && !panel.hidden) place(); }, { passive: true });

  /* ---- keep sticky top bars from covering what we scroll to ---- */
  function topBars() {
    var vh = window.innerHeight, max = 0;
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (e) {
      var cs = getComputedStyle(e);
      if (cs.position !== 'sticky' && cs.position !== 'fixed') return;
      if (cs.display === 'none' || cs.visibility === 'hidden' || e.hidden) return;
      var t = parseFloat(cs.top); if (isNaN(t) || t > 12) return;
      var h = e.offsetHeight; if (!h || h > vh * 0.4) return;
      if (cs.position === 'fixed') { var r = e.getBoundingClientRect(); if (r.top > 12 || r.bottom <= 0) return; }
      max = Math.max(max, t + h);
    });
    var pad = max ? Math.round(max + 12) : 0;
    document.documentElement.style.scrollPaddingTop = pad ? pad + 'px' : '';
  }
  var tbT = null; function tb() { clearTimeout(tbT); tbT = setTimeout(topBars, 120); }
  window.addEventListener('resize', tb); window.addEventListener('load', topBars); window.addEventListener('hashchange', tb);
  document.addEventListener('click', tb, true);
  setTimeout(topBars, 300);

  window.QQVoice = { speak: speak, stop: stop, open: open, available: can };
  if (can) { choose(); speechSynthesis.onvoiceschanged = choose; }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
