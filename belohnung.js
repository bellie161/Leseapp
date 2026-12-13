/* belohnung.js – Auswahl des Belohnungsspiels für Jakobs Apps
   Jakob wählt zwischen der Gummi-Schleuder (in der jeweiligen App) und dem
   Feuerwehr-Spiel (feuerwehr.html, wird als Vollbild darüber geöffnet).
   Fehlt diese Datei, startet in den Apps wie bisher direkt die Gummi-Schleuder. */
(function () {
  'use strict';
  var me = document.currentScript;
  var BASE = me && me.src ? me.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  var FIRE_URL = BASE + 'feuerwehr.html?runden=3&v=20261204';
  var SLING_URL = BASE + 'schleuder.html?v=20261204';
  var AUTO = me ? parseInt(me.getAttribute('data-auto') || '0', 10) : 0;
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
  // Feuerwehr-Bonus (Belohnung von der Ich-kann-Karte): doppelt so viele Einsätze, solange der Bonus läuft.
  // Aktivieren: Startseite mit ?feuerwehrbonus=7 öffnen (7 Tage), beenden mit ?feuerwehrbonus=0.
  function bonusAktiv() { try { return Date.now() < (+localStorage.getItem('belohnung.feuerwehrBonusBis') || 0); } catch (e) { return false; } }
  function feuerwehr(onDone) {
    var url = bonusAktiv() ? FIRE_URL.replace('runden=3', 'runden=6') : FIRE_URL;
    openFrame(url, bonusAktiv() ? 'Feuerwehr-Einsatz – Bonus: 6 Einsätze!' : 'Feuerwehr-Einsatz', onDone);
  }
  function schleuder(onDone) { openFrame(SLING_URL, 'Gummi-Schleuder', onDone); }
  /* Für Apps ohne eigenes Spiel: Auswahl, dann Gummi-Schleuder oder Feuerwehr als Vollbild. */
  function spiel(onDone) { waehle(function () { schleuder(onDone); }, function () { feuerwehr(onDone); }); }
  function openFrame(url, title, onDone) {
    build();
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    closeFrame();
    onFireDone = onDone || null;
    frame = document.createElement('iframe');
    frame.id = 'bwFrame'; frame.src = url; frame.title = title;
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

  /* ---- Automatik (data-auto="10"): nach N gelösten Aufgaben (LernLog.fertig) gibt es ein Spiel ---- */
  var KEYA = 'belohnung.zaehler.' + (location.pathname.split('/').pop() || 'app');
  var chip = null, cardOv = null;
  function getN() { try { return parseInt(localStorage.getItem(KEYA) || '0', 10) || 0; } catch (e) { return 0; } }
  function setN(n) { try { localStorage.setItem(KEYA, String(n)); } catch (e) {} drawChip(); }
  function drawChip() {
    if (!AUTO) return;
    if (!chip) {
      chip = document.createElement('div'); chip.id = 'bwChip';
      chip.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99980;background:#fffdf5;border:3px solid #F2B200;border-radius:18px;' +
        'padding:3px 10px;font:bold 15px/1.3 system-ui,sans-serif;color:#1F2A37;box-shadow:0 3px 0 rgba(0,0,0,.15);pointer-events:none';
      document.body.appendChild(chip);
    }
    chip.textContent = '⭐ ' + getN() + ' / ' + AUTO + ' bis zum Spiel';
  }
  function zeigeBelohnung() {
    build();
    if (!cardOv) {
      cardOv = document.createElement('div'); cardOv.id = 'bwOv2';
      cardOv.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(15,30,55,.6);padding:16px';
      cardOv.innerHTML = '<div class="bwCard" style="background:#fffdf5;border-radius:28px;padding:26px;max-width:560px;width:100%;text-align:center;font-family:inherit">' +
        '<div style="font-size:72px;line-height:1">🎉</div><h2 style="font-size:32px;margin:8px 0 18px;color:#1F2A37">Super! ' + AUTO + ' Aufgaben geschafft!</h2>' +
        '<button type="button" style="border:none;border-radius:22px;background:#2A9D4B;color:#fff;font:inherit;font-size:28px;font-weight:bold;padding:16px 28px;box-shadow:0 5px 0 rgba(0,0,0,.2);cursor:pointer">🎮 Zum Spiel</button></div>';
      document.body.appendChild(cardOv);
    }
    cardOv.style.display = 'flex';
    say('Super gemacht! Jetzt darfst du spielen.');
    cardOv.querySelector('button').onclick = function () { cardOv.style.display = 'none'; spiel(function () { setN(0); }); };
  }
  function hook() {
    var L = window.LernLog;
    if (!AUTO || !L || L.__bw) return !!(L && L.__bw);
    var orig = L.fertig;
    L.fertig = function (geloest) {
      var aktiv = L.aktiv ? L.aktiv() : true;
      var r = orig.apply(this, arguments);
      if (aktiv && geloest !== false) {
        var n = getN() + 1; setN(Math.min(n, AUTO));
        if (n >= AUTO) setTimeout(zeigeBelohnung, 1200);
      }
      return r;
    };
    L.__bw = true; drawChip(); return true;
  }
  if (AUTO) {
    var tries = 0;
    var t = setInterval(function () { if (hook() || ++tries > 40) clearInterval(t); }, 250);
    if (document.readyState !== 'loading') drawChip(); else document.addEventListener('DOMContentLoaded', drawChip);
  }

  window.Belohnung = { bonusAktiv: bonusAktiv, waehle: waehle, feuerwehr: feuerwehr, schleuder: schleuder, spiel: spiel };
})();
