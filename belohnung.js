/* belohnung.js – Auswahl des Belohnungsspiels für Jakobs Apps
   Jakob wählt zwischen der Gummi-Schleuder (in der jeweiligen App) und dem
   Feuerwehr-Spiel (feuerwehr.html, wird als Vollbild darüber geöffnet).
   Fehlt diese Datei, startet in den Apps wie bisher direkt die Gummi-Schleuder. */
(function () {
  'use strict';
  var me = document.currentScript;
  var BASE = me && me.src ? me.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  var FIRE_URL = BASE + 'feuerwehr.html?runden=3&v=20261204';
  var KEY = 'belohnung.letzteWahl';

  var css = '' +
    '#bwOv{position:fixed;inset:0;z-index:99990;display:none;align-items:center;justify-content:center;' +
    'background:rgba(15,30,55,.6);padding:16px;font-family:inherit}' +
    '#bwOv.on{display:flex}' +
    '#bwOv .bwCard{background:#fffdf5;border-radius:28px;padding:22px 22px 26px;max-width:700px;width:100%;' +
    'text-align:center;box-shadow:0 12px 36px rgba(0,0,0,.35)}' +
    '#bwOv h2{margin:4px 0 16px;font-size:34px;color:#1F2A37;line-height:1.15}' +
    '#bwOv .bwRow{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}' +
    '#bwOv .bwBtn{border:5px solid #1D7FD8;background:#E8F3FF;color:#0d3b66;border-radius:24px;padding:18px 10px;' +
    'font:inherit;font-size:28px;font-weight:bold;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.2);' +
    'display:flex;flex-direction:column;align-items:center;gap:6px;-webkit-tap-highlight-color:transparent}' +
    '#bwOv .bwBtn:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.2)}' +
    '#bwOv .bwBtn.fire{border-color:#C62828;background:#FFEBEE;color:#8e1515}' +
    '#bwOv .bwBtn span{font-size:72px;line-height:1}' +
    '#bwOv .bwBtn small{font-size:19px;font-weight:normal;color:#1F2A37}' +
    '#bwOv .bwSay{position:absolute;top:14px;right:14px;border:none;background:#fff;border-radius:16px;font-size:26px;' +
    'padding:8px 14px;box-shadow:0 4px 0 rgba(0,0,0,.2);cursor:pointer}' +
    '#bwFrame{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99995;background:#8fd3ff}';

  var ov = null, frame = null, onFireDone = null;

  function say(t) {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = .9;
      var v = speechSynthesis.getVoices().filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf('de') === 0; })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function build() {
    if (ov) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    ov = document.createElement('div'); ov.id = 'bwOv';
    ov.innerHTML =
      '<button class="bwSay" type="button" aria-label="Vorlesen">🔊</button>' +
      '<div class="bwCard"><h2>Welches Spiel möchtest du spielen?</h2><div class="bwRow">' +
      '<button class="bwBtn" type="button" data-w="sling"><span>🎯</span>Gummi-Schleuder<small>ziehen und schießen</small></button>' +
      '<button class="bwBtn fire" type="button" data-w="fire"><span>🚒</span>Feuerwehr<small>Feuer löschen</small></button>' +
      '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('.bwSay').onclick = function () {
      say('Welches Spiel möchtest du spielen? Gummi-Schleuder oder Feuerwehr?');
    };
  }

  /* Zeigt die Auswahl. sling() startet die Gummi-Schleuder der App, fire() das Feuerwehr-Spiel. */
  function waehle(sling, fire) {
    build();
    var btns = ov.querySelectorAll('.bwBtn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        var w = this.getAttribute('data-w');
        ov.classList.remove('on');
        try { localStorage.setItem(KEY, w); } catch (e) {}
        (w === 'fire' ? fire : sling)();
      };
    }
    ov.classList.add('on');
  }

  /* Öffnet das Feuerwehr-Spiel als Vollbild. onDone wird aufgerufen, wenn Jakob fertig ist. */
  function feuerwehr(onDone) {
    build();
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    closeFrame();
    onFireDone = onDone || null;
    frame = document.createElement('iframe');
    frame.id = 'bwFrame'; frame.src = FIRE_URL; frame.title = 'Feuerwehr-Einsatz';
    frame.setAttribute('allow', 'autoplay');
    document.body.appendChild(frame);
  }
  function closeFrame() { if (frame && frame.parentNode) frame.parentNode.removeChild(frame); frame = null; }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!frame || !d || typeof d !== 'object') return;
    if (e.source !== frame.contentWindow) return;
    if (d.type === 'belohnung-fertig' || d.type === 'belohnung-abbruch') {
      closeFrame();
      var cb = onFireDone; onFireDone = null;
      if (cb) { try { cb(d.type); } catch (err) { console.error(err); } }
    }
  });

  window.Belohnung = { waehle: waehle, feuerwehr: feuerwehr };
})();
