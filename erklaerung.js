/* =====================================================================
   Erklärung – Einführung in ein neues Thema, Seite für Seite.
   Jede Seite: ein Bild (HTML) und ein kurzer Text. Der Text wird vorgelesen.
   „Weiter“ geht erst nach einer kurzen Lesezeit (gegen Durchklicken).

   Benutzen:
     Erklaerung.zeige({titel:'…', seiten:[{bild:'<html>', text:'<html>'}], fertig:()=>{}});
     Erklaerung.auto('App', 'schluessel', opts)  // nur beim ersten Mal
                                                 // (oder immer, wenn in der Übungswahl
                                                 //  „Erklärung vor jeder Übung“ an ist)
   Gespeichert: localStorage 'erklaerung.gesehen' (pro App und Schlüssel).
   ===================================================================== */
(function () {
  if (window.Erklaerung) return;
  var KEY = 'erklaerung.gesehen', WAIT = 3, timer = null;
  var css = '.erkl-ov{position:fixed;inset:0;z-index:9000;background:rgba(10,30,40,.55);display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto}' +
    '.erkl-box{background:#fff;border-radius:22px;max-width:760px;width:100%;padding:18px 20px 16px;box-shadow:0 10px 40px rgba(0,0,0,.25);font-family:inherit;color:#1c2733}' +
    '.erkl-h{display:flex;align-items:center;gap:10px;margin-bottom:6px}.erkl-h h2{flex:1;margin:0;font-size:24px;color:#0f5e7a}' +
    '.erkl-h .erkl-badge{background:#fff2c4;color:#6a5200;border-radius:20px;padding:2px 10px;font-size:14px;font-weight:700}' +
    '.erkl-bild{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;min-height:120px;padding:12px;background:#f4f8fa;border-radius:16px;margin:8px 0 12px}' +
    '.erkl-text{font-size:23px;line-height:1.45}.erkl-text p{margin:0 0 8px}' +
    '.erkl-dots{display:flex;gap:6px;justify-content:center;margin:10px 0}.erkl-dots i{width:12px;height:12px;border-radius:50%;background:#d3dde3}.erkl-dots i.on{background:#0f5e7a}' +
    '.erkl-btns{display:flex;gap:10px;align-items:center}.erkl-btns .sp{flex:1}' +
    '.erkl-btns button{font:inherit;font-size:19px;border:0;border-radius:16px;min-height:50px;padding:8px 18px;cursor:pointer;background:#eef3f6;color:#0f5e7a;box-shadow:0 3px 0 #ccd8de}' +
    '.erkl-btns button.go{background:#0f5e7a;color:#fff;box-shadow:0 3px 0 #0a3f52}.erkl-btns button[disabled]{opacity:.6;cursor:default}' +
    '.erkl-eq{font-size:30px;font-weight:700;white-space:nowrap}.erkl-pfeil{font-size:34px;color:#0f5e7a;font-weight:700}' +
    '.erkl-merk{background:#fff6d6;border-left:5px solid #f2a900;border-radius:10px;padding:6px 12px;margin-top:6px}';
  function addCss() { if (document.getElementById('erkl-css')) return; var s = document.createElement('style'); s.id = 'erkl-css'; s.textContent = css; document.head.appendChild(s); }
  function all() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function merke(app, k) { var a = all(); (a[app] = a[app] || {})[k] = 1; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function gesehen(app, k) { var a = all(); return !!(a[app] && a[app][k]); }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function sag(t) {
    t = plain(t).replace(/(\d+),(\d)(\d) ?€/g, function (m, e, z, o) { return e + ' Euro ' + (z === '0' ? o : z + o) + ' Cent'; })
      .replace(/€/g, ' Euro ').replace(/\bct\b/g, ' Cent ').replace(/ · /g, ' mal ').replace(/(\d) : (\d)/g, '$1 geteilt durch $2').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' gleich ').replace(/→/g, ', ');
    if (typeof window.say === 'function') { try { window.say(t); return; } catch (e) {} }
    try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = .85;
      var v = speechSynthesis.getVoices().filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf('de') === 0; })[0]; if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
  }
  function stumm() { try { speechSynthesis.cancel(); } catch (e) {} }
  function zeige(o) {
    addCss();
    var ov = document.createElement('div'); ov.className = 'erkl-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    document.body.appendChild(ov);
    var i = 0, n = o.seiten.length, gelesen = {};
    function draw() {
      var s = o.seiten[i];
      ov.innerHTML = '<div class="erkl-box"><div class="erkl-h"><span class="erkl-badge">Neu: So geht es</span><h2>' + o.titel + '</h2></div>' +
        (s.bild ? '<div class="erkl-bild">' + s.bild + '</div>' : '') + '<div class="erkl-text">' + s.text + '</div>' +
        '<div class="erkl-dots">' + o.seiten.map(function (x, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="erkl-btns"><button data-a="sag" aria-label="Vorlesen">🔊</button>' + (i > 0 ? '<button data-a="zur">← Zurück</button>' : '') +
        '<span class="sp"></span><button class="go" data-a="vor"></button></div></div>';
      var vor = ov.querySelector('[data-a=vor]'), last = i === n - 1;
      var lbl = last ? "Los geht's!" : 'Weiter →';
      clearInterval(timer);
      if (gelesen[i]) { vor.textContent = lbl; }
      else { var k = WAIT; vor.disabled = true; vor.textContent = '📖 Erst lesen … ' + k;
        timer = setInterval(function () { k--; if (k <= 0) { clearInterval(timer); vor.disabled = false; vor.textContent = lbl; gelesen[i] = 1; } else vor.textContent = '📖 Erst lesen … ' + k; }, 1000); }
      ov.querySelector('[data-a=sag]').onclick = function () { sag(s.text); };
      var z = ov.querySelector('[data-a=zur]'); if (z) z.onclick = function () { i--; draw(); };
      vor.onclick = function () { if (vor.disabled) return; if (last) { clearInterval(timer); stumm(); ov.remove(); if (o.fertig) o.fertig(); } else { i++; draw(); } };
      ov.scrollTop = 0;
      sag(s.text);
    }
    draw();
  }
  function auto(app, k, o) {
    var immer = false; try { immer = !!(window.Uebungswahl && Uebungswahl.erklaerImmer && Uebungswahl.erklaerImmer()); } catch (e) {}
    if (gesehen(app, k) && !immer) { if (o.fertig) o.fertig(); return false; }
    merke(app, k); zeige(o); return true;
  }
  window.Erklaerung = { zeige: zeige, auto: auto, gesehen: gesehen, merke: merke };
})();
