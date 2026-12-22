/* La Nonna — utilidades comunes (formato de dinero, escape de HTML, avisos, sonido, arte de respaldo). */
(function (w) {
  var clp = function (n) { return '$' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS_L = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  /* fecha 'YYYY-MM-DD' → partes sin depender de la zona horaria del dispositivo */
  function partes(f) { var p = String(f).split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); return { y: p[0], m: p[1], d: p[2], dow: d.getUTCDay() }; }
  function fechaLarga(f) { var p = partes(f); return DIAS_L[p.dow] + ' ' + p.d + ' de ' + MESES[p.m - 1]; }
  function fechaCorta(f) { var p = partes(f); return DIAS[p.dow] + ' ' + p.d + '/' + p.m; }
  function sumarDias(f, n) { var p = partes(f); return new Date(Date.UTC(p.y, p.m - 1, p.d + n)).toISOString().slice(0, 10); }
  function toast(txt) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = txt;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  function beep() {
    try { var A = w.AudioContext || w.webkitAudioContext, a = new A(), o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.25); } catch (e) { /* sin audio */ }
  }
  var TONOS = [['#8B5A2B', '#D9A441'], ['#B23A2B', '#E9A055'], ['#E8C77A', '#C9803A'], ['#B8662A', '#E3C089'], ['#C9793A', '#F2D27C'], ['#7A8F3A', '#D77B3A'], ['#5B8F3A', '#D9453A'], ['#E0802A', '#F5C04A']];
  /* Ilustración de respaldo para platos sin foto (no es el plato real: es solo un marcador). */
  function platoArte(id, tam) {
    var c = TONOS[Math.abs(id) % TONOS.length], g = 'g' + Math.abs(id);
    return '<svg viewBox="0 0 120 120" width="' + tam + '" height="' + tam + '" aria-hidden="true"><defs><radialGradient id="' + g + '" cx=".35" cy=".3"><stop offset="0" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[0] + '"/></radialGradient></defs>' +
      '<circle cx="60" cy="60" r="56" fill="#fff" stroke="#E3E7EF" stroke-width="2"/><circle cx="60" cy="60" r="44" fill="#F4F6FA"/>' +
      '<path d="M32 62c0-16 14-28 30-26 14 2 24 12 22 26-2 14-14 22-28 20-14-2-24-8-24-20z" fill="url(#' + g + ')"/>' +
      '<circle cx="82" cy="40" r="9" fill="' + c[1] + '" opacity=".9"/><circle cx="40" cy="84" r="6" fill="' + c[0] + '" opacity=".8"/></svg>';
  }
  function logo(alto, soloCirculos) {
    var f = soloCirculos ? 'logo-circulos.webp' : 'logo-la-nonna.webp', ratio = soloCirculos ? 848 / 304 : 848 / 529;
    return '<img src="' + (w.LN_RUTA_IMG || '../img/') + f + '" alt="La Nonna" height="' + alto + '" width="' + Math.round(alto * ratio) + '" style="display:block;height:' + alto + 'px;width:auto">';
  }
  function copiar(txt) {
    try { if (navigator.clipboard) return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return false; }); } catch (e) { /* sigue */ }
    return Promise.resolve(false);
  }
  /* Zonas posibles de un local; el dueño elige cuáles tiene (Admin ☰ → Mesas). */
  var ZONAS = ['comedor', 'patio', 'piso1', 'piso2'], ZONA_NOM = { comedor: 'Comedor', patio: 'Patio', piso1: 'Primer piso', piso2: 'Segundo piso' };
  function zonaNombre(z) { return ZONA_NOM[z] || 'Comedor'; }
  /* Íconos de trazo (un solo estilo, hereda el color del texto). Reemplazan a los emojis. */
  var IC = {
    sonido: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    silencio: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    usuario: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/>',
    camara: '<path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>',
    mesa: '<path d="M3.5 9h17M6 9v10M18 9v10M5 5.5h14l1.5 3.5h-17z"/>',
    moto: '<circle cx="6" cy="16.5" r="3"/><circle cx="18" cy="16.5" r="3"/><path d="M6 16.5l3.5-7h4l2.5 7M9.5 9.5L8 7H5.5M13.5 9.5l1-3H17"/>',
    bolsa: '<path d="M5 8h14l-1.4 11a1.8 1.8 0 0 1-1.8 1.6H8.2A1.8 1.8 0 0 1 6.4 19L5 8zM9 8a3 3 0 0 1 6 0"/>',
    personas: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.2 3-4.8 6-4.8s5.4 1.6 6 4.8M16 5.6a3.2 3.2 0 0 1 0 5.8M18 14.9c1.6.6 2.7 2 3 4.6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alerta: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    campana: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>'
  };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  /* Duraciones siempre en minutos y horas: 45 min · 2 h · 6 h 30 min (nunca "390 min"). */
  function duracion(min) {
    var v = Number(min) || 0; if (v < 60) return (Math.round(v) === v ? v : String(Math.round(v * 10) / 10).replace('.', ',')) + ' min';
    var m = Math.round(v), h = Math.floor(m / 60), r = m % 60; if (h >= 48) { var d = Math.floor(h / 24); return d + ' d' + (h % 24 ? ' ' + (h % 24) + ' h' : ''); } return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  /* Elecciones de un plato (las define el dueño): una línea por grupo, "Entrada: Ensalada, Consomé". Se elige una por unidad pedida. */
  function parseVar(t) {
    return String(t || '').split('\n').map(function (l) { var i = l.indexOf(':'); if (i < 1) return null; var o = l.slice(i + 1).split(',').map(function (x) { return x.trim(); }).filter(Boolean); return o.length ? { n: l.slice(0, i).trim(), o: o } : null; }).filter(Boolean);
  }
  function varHtml(p, c, vars) {
    var g = parseVar(p.variantes); if (!g.length || !c) return '';
    var s = '<div class="vars">';
    for (var u = 0; u < c; u++) {
      s += '<div class="vu">' + (c > 1 ? '<b>Menú ' + (u + 1) + '</b>' : '') + g.map(function (gr, gi) {
        var sel = ((vars || [])[u] || [])[gi] || 0;
        return '<label>' + esc(gr.n) + '<select data-var="' + p.id + '|' + u + '|' + gi + '">' + gr.o.map(function (o, oi) { return '<option value="' + oi + '"' + (oi === sel ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></label>';
      }).join('') + '</div>';
    }
    return s + '</div>';
  }
  function varNota(p, c, vars) {
    var g = parseVar(p.variantes); if (!g.length) return '';
    var out = [];
    for (var u = 0; u < c; u++) out.push((c > 1 ? (u + 1) + ') ' : '') + g.map(function (gr, gi) { return gr.n + ': ' + gr.o[((vars || [])[u] || [])[gi] || 0]; }).join(' · '));
    return out.join(' | ');
  }
  /* Guarda una elección en el mapa vars[platoId][unidad][grupo] a partir del valor "plato|unidad|grupo". */
  function varSet(mapa, clave, valor) { var k = clave.split('|'); var a = (mapa[k[0]] = mapa[k[0]] || []); a[+k[1]] = a[+k[1]] || []; a[+k[1]][+k[2]] = +valor; }
  w.U = { ic: ic, parseVar: parseVar, varHtml: varHtml, varNota: varNota, varSet: varSet, duracion: duracion, ZONAS: ZONAS, zonaNombre: zonaNombre, clp: clp, esc: esc, fechaLarga: fechaLarga, fechaCorta: fechaCorta, sumarDias: sumarDias, partes: partes, toast: toast, beep: beep, platoArte: platoArte, logo: logo, copiar: copiar, MESES: MESES };
})(window);
