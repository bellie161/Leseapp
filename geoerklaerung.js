/* =====================================================================
   Geo-Erklärungen für Parallel-Profi und Rechteck-Zeichner
   (Einführung wie bei einem neuen Thema; nutzt erklaerung.js)
   GeoErkl.zeige(app, ['grund','geo',…], force, fertig)
   ===================================================================== */
(function () {
  if (window.GeoErkl) return;
  var B = '#1D7FD8', R = '#E63946', G = '#2A9D4B', O = '#F08C00', L = '#8E44AD', INK = '#1F2A37';
  function svg(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:min(100%,' + (w * 1.15) + 'px);height:auto" role="img">' + inner + '</svg>'; }
  function line(x1, y1, x2, y2, c, w, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + (w || 5) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function txt(x, y, t, c, s, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + (s || 20) + '" font-weight="700" fill="' + (c || INK) + '" text-anchor="' + (a || 'middle') + '" font-family="system-ui,sans-serif">' + t + '</text>'; }
  function ecke(x, y, dx, dy, c) { var z = 18; return '<path d="M' + (x + dx * z) + ' ' + y + ' L' + (x + dx * z) + ' ' + (y + dy * z) + ' L' + x + ' ' + (y + dy * z) + '" fill="none" stroke="' + (c || G) + '" stroke-width="3"/><circle cx="' + (x + dx * z / 2) + '" cy="' + (y + dy * z / 2) + '" r="3" fill="' + (c || G) + '"/>'; }
  function abstand(x, y1, y2, lab, c) { return line(x, y1 + 4, x, y2 - 4, c || O, 3, '6 5') + txt(x + 8, (y1 + y2) / 2 + 7, lab, c || O, 18, 'start'); }
  function rect(x, y, w, h, c, corners, lab) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + (c || B) + '" stroke-width="5"/>';
    if (corners) s += ecke(x, y + h, 1, -1) + ecke(x + w, y + h, -1, -1) + ecke(x + w, y, -1, 1) + ecke(x, y, 1, 1);
    if (lab) s += txt(x - 12, y + h + 22, 'A') + txt(x + w + 12, y + h + 22, 'B') + txt(x + w + 12, y - 8, 'C') + txt(x - 12, y - 8, 'D');
    return s;
  }
  // Geodreieck: lange Kante unten (y), Mitte x, Zentimeter = cm Pixel
  function geo(x, y, cm, opts) {
    opts = opts || {}; var h = 6 * cm, s = '';
    s += '<path d="M' + (x - 6.6 * cm) + ' ' + y + ' L' + (x + 6.6 * cm) + ' ' + y + ' L' + x + ' ' + (y - h) + ' Z" fill="rgba(180,215,240,.55)" stroke="#5d7f99" stroke-width="2"/>';
    for (var k = -6; k <= 6; k++) { s += line(x + k * cm, y, x + k * cm, y - 9, '#5d7f99', 1.5); if (k !== 0 && Math.abs(k) % 2 === 0) s += txt(x + k * cm, y - 13, Math.abs(k), '#5d7f99', 11); }
    s += txt(x, y - 13, '0', R, 15);
    if (opts.mitte) s += line(x, y - 2, x, y - h + 6, opts.mitte === 'hl' ? R : '#5d7f99', opts.mitte === 'hl' ? 3 : 1.5, '5 4');
    if (opts.linien) for (var j = 1; j <= 3; j++) { var w = 6.6 * cm * (1 - j / 6); s += line(x - w + 4, y - j * cm, x + w - 4, y - j * cm, opts.hl === j ? O : '#7da1bb', opts.hl === j ? 3.5 : 1.5); s += txt(x - w + 14, y - j * cm - 3, j, opts.hl === j ? O : '#5d7f99', 12); }
    if (opts.kante) s += line(x - 6.6 * cm, y, x + 6.6 * cm, y, R, 4);
    return s;
  }
  var M = function (t) { return '<div class="erkl-merk">' + t + '</div>'; };
  var D = {
    grund: { titel: 'Was heißt parallel?', seiten: [
      { bild: svg(360, 150, line(20, 50, 340, 50, '#555', 6) + line(20, 100, 340, 100, '#555', 6) + [40, 90, 140, 190, 240, 290].map(function (x) { return line(x, 40, x + 10, 110, '#a0784a', 8); }).join('')), text: '<p>Schau dir Bahnschienen an. Die zwei Schienen laufen immer <b>nebeneinander</b> her. Sie treffen sich <b>nie</b>.</p><p>Solche Linien heißen <b>parallel</b>.</p>' },
      { bild: svg(360, 150, line(20, 40, 340, 40, B) + line(20, 110, 340, 110, B) + abstand(70, 40, 110, '3 cm') + abstand(180, 40, 110, '3 cm') + abstand(290, 40, 110, '3 cm')), text: '<p>Bei parallelen Linien ist der <b>Abstand überall gleich</b>. Hier sind es überall 3 cm.</p>' + M('Parallel: Abstand überall gleich. Die Linien treffen sich nie.') },
      { bild: svg(360, 150, line(20, 30, 340, 60, R) + line(20, 120, 340, 80, R) + abstand(70, 35, 113, '4 cm') + abstand(290, 55, 86, '1 cm')), text: '<p>Diese Linien kommen sich <b>immer näher</b>. Links ist der Abstand groß, rechts klein. Irgendwann treffen sie sich.</p><p>Sie sind <b>nicht parallel</b>.</p>' },
      { text: '<p>Mit den Augen kann man sich irren! Darum <b>misst</b> du den Abstand an mehreren Stellen. Sind alle Zahlen gleich? Dann sind die Linien parallel.</p>' }] },
    geo: { titel: 'Das Geodreieck', seiten: [
      { bild: svg(380, 190, geo(190, 175, 26, { kante: 1 })), text: '<p>Das ist ein <b>Geodreieck</b>. Unten ist die <b>lange Kante</b> (rot). Daran ist ein Lineal mit Zentimetern.</p><p>Die <b>0</b> ist genau in der <b>Mitte</b>.</p>' },
      { bild: svg(380, 190, geo(190, 175, 26, { mitte: 'hl' }) + ecke(190, 175, 1, -1, G)), text: '<p>Von der 0 geht eine Linie gerade nach oben: die <b>Mittellinie</b>. Sie steht im <b>rechten Winkel</b> auf der langen Kante.</p>' },
      { bild: svg(380, 190, geo(190, 175, 26, { linien: 1, hl: 2 })), text: '<p>Auf dem Geodreieck sind noch mehr Linien. Sie sind alle <b>parallel</b> zur langen Kante. Die kleine Zahl sagt: So viele <b>Zentimeter</b> ist die Linie von der langen Kante weg.</p><p>Die orange Linie ist 2 cm weg.</p>' },
      { bild: svg(380, 190, geo(190, 165, 26, { linien: 1, hl: 2 }) + line(10, 113, 370, 113, B, 4) + line(40, 165, 340, 165, L, 4, '8 6')), text: '<p>So zeichnest du eine <b>Parallele</b> mit 2 cm Abstand: Lege die Linie mit der <b>2</b> genau auf die blaue Linie. Dann zeichne an der <b>langen Kante</b> entlang.</p>' + M('Richtige Linie suchen → genau auflegen → an der langen Kante zeichnen.') }] },
    rechteck: { titel: 'Rechter Winkel, Rechteck und Quadrat', seiten: [
      { bild: svg(300, 170, '<rect x="70" y="20" width="160" height="130" fill="#fff" stroke="#999" stroke-width="2"/>' + ecke(70, 150, 1, -1, G) + line(70, 150, 230, 150, B, 4) + line(70, 150, 70, 20, B, 4)), text: '<p>Schau dir die Ecke von einem Blatt Papier an. So eine Ecke heißt <b>rechter Winkel</b>. Man zeichnet ein kleines Viereck mit Punkt hinein.</p>' },
      { bild: svg(340, 180, rect(50, 30, 240, 120, B, true)), text: '<p>Ein <b>Rechteck</b> hat <b>4 Ecken</b>. Alle 4 Ecken sind <b>rechte Winkel</b>.</p><p>Die Seiten gegenüber sind <b>gleich lang</b> und <b>parallel</b>.</p>' },
      { bild: svg(340, 180, rect(105, 25, 130, 130, B, true)), text: '<p>Ein <b>Quadrat</b> hat auch 4 rechte Winkel. Und alle <b>4 Seiten</b> sind <b>gleich lang</b>.</p>' + M('Jedes Quadrat ist auch ein Rechteck – ein ganz besonderes.') },
      { bild: svg(340, 180, '<path d="M70 150 L230 150 L290 40 L130 40 Z" fill="none" stroke="' + R + '" stroke-width="5"/>'), text: '<p>Dieses Viereck hat <b>schiefe Ecken</b>. Es hat keine rechten Winkel. Es ist <b>kein Rechteck</b>.</p><p>Prüfe die Ecken mit dem Geodreieck: Passt die Ecke genau an die Mittellinie?</p>' },
      { bild: svg(340, 180, rect(50, 30, 240, 120, B, true)) + svg(200, 180, rect(35, 25, 130, 130, G, true)), text: '<p>Dazu gibt es einen <b>Merkspruch</b>:</p>' + M('<b>„Vier rechte Ecken – Rechteck!<br>Vier gleiche Seiten dazu – Quadrat, juhu!“</b>') + '<p>Bei „Ecken“ tippst du auf die 4 Ecken. Bei „Seiten“ fährst du mit dem Finger um alle 4 Seiten. <b>Erst die Ecken, dann die Seiten.</b></p>' }] },
    m6: { titel: 'Geraden mit Namen', seiten: [
      { bild: svg(360, 160, line(20, 40, 340, 40, B) + txt(350, 46, 'g', B, 22, 'start') + line(20, 120, 340, 120, INK, 4) + txt(350, 126, 'h', INK, 22, 'start') + line(40, 150, 200, 10, INK, 4) + txt(205, 20, 'k', INK, 22, 'start')), text: '<p>Lange gerade Linien heißen <b>Geraden</b>. Jede Gerade hat einen kleinen Buchstaben als Namen: g, h, k …</p><p>Hier ist <b>h parallel zu g</b>. Die Gerade k schneidet g – sie ist nicht parallel.</p>' }] },
    zeichnen: { titel: 'Ein Rechteck zeichnen', seiten: [
      { bild: svg(340, 190, rect(60, 30, 220, 120, B, true, true)), text: '<p>Ein Rechteck hat 4 Ecken. Man nennt sie <b>A, B, C, D</b>. A ist unten links. Dann geht es <b>gegen den Uhrzeiger</b> weiter: B, C, D.</p>' },
      { bild: svg(380, 190, line(20, 172, 360, 172, B, 5) + geo(190, 172, 24, { mitte: 'hl' }) + '<circle cx="190" cy="172" r="6" fill="' + R + '"/>' + txt(190, 190, 'A', R, 16)), text: '<p>Für eine Ecke mit <b>rechtem Winkel</b>: Lege die <b>lange Kante</b> auf die Linie. Schiebe die <b>0 genau auf die Ecke</b>. Zeichne an der <b>Mittellinie</b> nach oben.</p>' + M('Lege die 0 genau auf die Ecke.') },
      { bild: svg(380, 120, '<rect x="20" y="40" width="340" height="44" fill="rgba(180,215,240,.55)" stroke="#5d7f99"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return line(40 + k * 38, 40, 40 + k * 38, 54, '#5d7f99', 2) + txt(40 + k * 38, 72, k, k === 0 ? R : (k === 5 ? G : '#5d7f99'), 15); }).join('') + line(40, 30, 230, 30, B, 5)), text: '<p>Genau messen: Fang bei der <b>0</b> an, nicht beim Rand des Lineals. Hör genau bei der Zahl auf. Hier: <b>5 cm</b>.</p>' + M('Die Kante ist 0. Bei der Zahl aufhören.') },
      { text: '<p>Zum Schluss <b>prüfst</b> du: Hat jede Ecke einen rechten Winkel? Sind die Seiten gegenüber gleich lang? Miss nach!</p>' }] }
  };
  function zeige(app, keys, force, fertig) {
    if (!window.Erklaerung) { if (fertig) fertig(); return; }
    var run = function (i) { if (i >= keys.length) { if (fertig) fertig(); return; } var o = {}; for (var k in D[keys[i]]) o[k] = D[keys[i]][k]; o.fertig = function () { run(i + 1); };
      if (force) Erklaerung.zeige(o); else Erklaerung.auto(app, keys[i], o); };
    run(0);
  }
  window.GeoErkl = { zeige: zeige, daten: D };
})();
