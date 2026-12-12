// ===== Montajes para Instagram: los resultados del día (qualy y carrera de cada manga) como rótulo sobre una foto =====
// La foto se elige en el propio móvil u ordenador y NO sale de él: el montaje se dibuja aquí mismo, en un lienzo.
// 22 diseños (12 grandes y 10 finos, de franja arriba y abajo). Cada uno es una función que dibuja sobre un lienzo de 1080 de ancho (historia, publicación o cuadrado).
// Sin foto, se puede guardar solo el rótulo con fondo transparente para ponerlo encima de lo que se quiera.
(function (root) {
  const W = 1080;
  const FORMATS = { story: { h: 1920, name: 'Historia 9:16', top: 250, bot: 330 }, post: { h: 1350, name: 'Publicación 4:5', top: 70, bot: 70 }, square: { h: 1080, name: 'Cuadrado 1:1', top: 60, bot: 60 } };
  const ACCS = [['#e8ff00', 'Amarillo flúor'], ['#ffffff', 'Blanco'], ['#ff2d3d', 'Rojo'], ['#00e5ff', 'Cian'], ['#ff7a1a', 'Naranja'], ['#39ff14', 'Verde flúor'], ['#ff2fb0', 'Rosa'], ['#5b9bff', 'Azul']];
  const GOLD = '#ffd23f', SILVER = '#dfe5ee', BRONZE = '#e59a5c', PURPLE = '#c98bff';
  const FB = '"Barlow Condensed","Arial Narrow",Arial,sans-serif', FTK = '"Tektur Condensed","Tektur","Barlow Condensed",sans-serif', FT = '"Tektur","Barlow Condensed",sans-serif',
    FZ = '"Zen Dots","Michroma",sans-serif', FO = '"Oxanium","Barlow Condensed",sans-serif', FE = '"Exo 2","Barlow Condensed",sans-serif', FA = '"Audiowide","Oxanium",sans-serif',
    FC = '"Chakra Petch","Barlow Condensed",sans-serif', FR = '"Rajdhani","Barlow Condensed",sans-serif', FM = '"Michroma","Oxanium",sans-serif', FOR = '"Orbitron","Oxanium",sans-serif';
  const FONTLOAD = ['700 40px "Barlow Condensed"', '700 40px "Tektur Condensed"', '700 40px "Tektur"', '400 40px "Zen Dots"', '700 40px "Oxanium"', '800 40px "Exo 2"', 'italic 800 40px "Exo 2"', '400 40px "Audiowide"',
    '700 40px "Chakra Petch"', '500 40px "Chakra Petch"', '700 40px "Rajdhani"', '500 40px "Rajdhani"', '400 40px "Michroma"', '800 40px "Orbitron"'];

  // ---------- utilidades de dibujo ----------
  const font = (x, w, px, fam) => { x.font = `${w} ${Math.round(px)}px ${fam}`; };
  function rr(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function fit(x, text, w, fam, max, min, maxW) { let px = max; for (;;) { font(x, w, px, fam); if (x.measureText(text).width <= maxW || px <= min) break; px -= 2; } return px; }
  // texto con separación entre letras (devuelve el ancho); al: 'l' izquierda, 'c' centro, 'r' derecha
  function trk(x, text, a, b, sp, al) { text = String(text); let w = 0; for (const ch of text) w += x.measureText(ch).width + sp; w -= sp; let p = al === 'c' ? a - w / 2 : al === 'r' ? a - w : a; const ta = x.textAlign; x.textAlign = 'left'; for (const ch of text) { x.fillText(ch, p, b); p += x.measureText(ch).width + sp; } x.textAlign = ta; return w; }
  // lo mismo, pero encogiendo la letra hasta que quepa en maxW (para textos escritos a mano, que pueden ser largos)
  function trkFit(x, text, a, b, sp, al, w, fam, px, maxW) { text = String(text || ''); if (!text) return 0; const n = [...text].length; if (n > 16) sp = Math.min(sp, 3); for (;;) { font(x, w, px, fam); if (x.measureText(text).width + sp * n <= maxW || px <= 12) break; px -= 1; } return trk(x, text, a, b, sp, al); }
  function scrim(g, y0, y1, a0, a1) { const x = g.x, gr = x.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(4,6,12,${a0})`); gr.addColorStop(1, `rgba(4,6,12,${a1})`); x.fillStyle = gr; x.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }
  const lum = c => { const n = parseInt(c.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const inkOn = c => lum(c) > 0.55 ? '#0a0c10' : '#ffffff';
  const pcol = p => p === 1 ? GOLD : p === 2 ? SILVER : p === 3 ? BRONZE : '#ffffff';
  const P = p => p == null ? '–' : 'P' + p;
  const sh = (x, blur, col, oy) => { x.shadowColor = col || 'rgba(0,0,0,.65)'; x.shadowBlur = blur; x.shadowOffsetY = oy || 0; };
  const nosh = x => { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; };
  const fmtLap = t => { if (t == null) return ''; const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(3); };

  const parseLap = v => { const m = String(v || '').trim().replace(',', '.').match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/); return m ? (+(m[1] || 0)) * 60 + +m[2] : null; };
  // vuelta rápida de una manga: «VR 48.161». Si además fue la vuelta rápida de toda la carrera, va en morado y con un rayo.
  // al: 'l' | 'c' | 'r'. Devuelve el ancho (0 si no hay VR o están apagadas)
  function vrT(g, r, a, b, px, fam, w, al, col, flCol) { if (!g.vr || r.best == null) return 0; const x = g.x, t = fmtLap(r.best), c = r.fl ? (flCol || PURPLE) : (col || 'rgba(255,255,255,.85)'); x.save(); x.font = `${w} ${Math.round(px)}px ${fam}`; const sp = px * 0.28, wl = x.measureText('VR').width, wt = x.measureText(t).width, is = r.fl ? px * 0.95 : 0, tot = (is ? is + sp * 0.6 : 0) + wl + sp + wt; let x0 = al === 'c' ? a - tot / 2 : al === 'r' ? a - tot : a; const cy = x.textBaseline === 'middle' ? b : b - px * 0.34; x.textAlign = 'left'; if (is) { ico(x, 'bolt', x0 + is / 2, cy, is, c); x0 += is + sp * 0.6; } x.globalAlpha = r.fl ? 1 : 0.7; x.fillStyle = c; x.fillText('VR', x0, b); x.globalAlpha = 1; x.fillText(t, x0 + wl + sp, b); x.restore(); return tot; }
  const hasVR = (g, r) => g.vr && r.best != null;
  // une solo lo que hay (los datos desmarcados llegan vacíos)
  const J = (sep, ...a) => a.filter(Boolean).join(sep);
  const NM = D => J('  ·  ', D.name.toUpperCase(), D.at);

  // ---------- iconos (dibujados a mano en una rejilla de 24) ----------
  const IC = {
    trophy: 'M7 2.5h10v2h3.5v3.2a4.3 4.3 0 0 1-4.3 4.3h-.3a5.2 5.2 0 0 1-2.9 2.6V18H16v3.5H8V18h3v-3.4A5.2 5.2 0 0 1 8.1 12h-.3A4.3 4.3 0 0 1 3.5 7.7V4.5H7zM5.5 6.5v1.2c0 .9.6 1.7 1.5 2.1V6.5zm11.5 0v3.3c.9-.4 1.5-1.2 1.5-2.1V6.5z',
    watch: 'M9.5 1h5v2.2h-5zM12 4.6a8.7 8.7 0 1 0 0 17.4 8.7 8.7 0 0 0 0-17.4zm0 2.4a6.3 6.3 0 1 1 0 12.6A6.3 6.3 0 0 1 12 7zm-1.1 1.8h2.2v4l2.6 2.6-1.5 1.5-3.3-3.2zM18.3 4.2l2 2-1.5 1.5-2-2z',
    helmet: 'M12.4 3C7 3 2.8 7 2.8 12.2v4.3c0 1.4 1.1 2.5 2.5 2.5h8.4l7.5-2.6v-4.2C21.2 7 17.6 3 12.4 3zm.9 8h7.4c.2.5.3 1 .3 1.6v2.2l-5.6 2h-2.1z',
    bolt: 'M13.5 1.5 4 13.5h6.2L8.8 22.5 20 9.8h-6.6z',
    crown: 'M2.5 7.5l5 4.2L12 4l4.5 7.7 5-4.2-2.2 11H4.7zM5 19.8h14V22H5z',
    medal: 'M6.5 1.5h4.2L12 5l1.3-3.5h4.2l-3 7.4a6.6 6.6 0 1 1-5 0zM12 10.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8zm0 1.9 1 1.9 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 14.7l2-.3z',
    up: 'M12 3l9 10h-5.5v8h-7v-8H3z',
    pin: 'M12 1.8a7.4 7.4 0 0 0-7.4 7.4c0 5.4 7.4 13 7.4 13s7.4-7.6 7.4-13A7.4 7.4 0 0 0 12 1.8zm0 4.4a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
    cal: 'M6.5 1.5h2.2v2.2h6.6V1.5h2.2v2.2H21v17.8H3V3.7h3.5zM5.2 9v10.3h13.6V9z',
    wheel: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.4a7.6 7.6 0 0 1 7.3 5.6H4.7A7.6 7.6 0 0 1 12 4.4zm0 6.9a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM4.4 12.4l4.6.2c.3 1.2 1 2.2 2 2.8l-.5 4.1a7.6 7.6 0 0 1-6.1-7.1zm15.2 0a7.6 7.6 0 0 1-6.1 7.1l-.5-4.1c1-.6 1.7-1.6 2-2.8z'
  };
  const pathCache = {};
  function ico(x, name, cx, cy, size, color) { const p = pathCache[name] || (pathCache[name] = new Path2D(IC[name])); x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(size / 24, size / 24); x.fillStyle = color; x.fill(p, 'evenodd'); x.restore(); }
  // bandera a cuadros con mástil
  function flag(x, cx, cy, size, c1, c2) { x.save(); x.translate(cx - size / 2, cy - size / 2); const s = size / 24; x.scale(s, s); x.fillStyle = c1; x.fillRect(3, 2, 2, 20); const cols = 4, rows = 3, cw = 4, chh = 3.6; x.transform(1, 0.12, 0, 1, 0, 0); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { x.fillStyle = (r + c) % 2 ? c2 : c1; x.fillRect(5 + c * cw, 2.4 + r * chh, cw + 0.05, chh + 0.05); } x.strokeStyle = c1; x.lineWidth = 0.7; x.strokeRect(5, 2.4, cols * cw, rows * chh); x.restore(); }
  // franja de cuadros (meta)
  function checks(x, a, b, w, h, rows, c1, c2) { const s = h / rows, n = Math.ceil(w / s); x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) { x.fillStyle = (r + c) % 2 ? c2 : c1; x.fillRect(a + c * s, b + r * s, s + 0.5, s + 0.5); } x.restore(); }
  // corona de laurel alrededor de un punto
  function laurel(x, cx, cy, R, color, leaves) { leaves = leaves || 9; x.save(); x.fillStyle = color; [-1, 1].forEach(sd => { for (let i = 0; i < leaves; i++) { const t = i / (leaves - 1), ang = (Math.PI / 2) * 0.86 + t * Math.PI * 0.9, px = cx + sd * Math.cos(ang - Math.PI / 2 + Math.PI / 2) * 0, a = Math.PI / 2 + sd * (0.28 + t * 2.3); const lx = cx + Math.cos(a) * R, ly = cy + Math.sin(a) * R, sz = R * (0.2 + 0.06 * Math.sin(t * Math.PI)); x.save(); x.translate(lx, ly); x.rotate(a + sd * 1.05); x.beginPath(); x.ellipse(0, 0, sz, sz * 0.4, 0, 0, Math.PI * 2); x.fill(); x.restore(); } }); x.lineWidth = R * 0.035; x.strokeStyle = color; x.beginPath(); x.arc(cx, cy, R * 0.93, Math.PI / 2 + 0.3, Math.PI / 2 + 2.5); x.stroke(); x.beginPath(); x.arc(cx, cy, R * 0.93, Math.PI / 2 - 2.5, Math.PI / 2 - 0.3); x.stroke(); x.restore(); }

  // ---------- los datos del día ----------
  const isPrac = s => /ENTREN|ENRTREN|PRACT|LIBRE|FREE|WARM|TEST/i.test(s.title || '');
  const isQ = s => s.type === 'Cronos' || /CRONO|QUAL|CLASIF|(^|\s)Q\s?\d|PREVIA|POLE/i.test((s.title || '') + ' ' + (s.group || ''));
  function labelOf(s, i) { const t = String(s.title || s.type || '').trim(), t2 = t.replace(/\s*[-–·:]\s*(carrera|race|final|corrida)\s*$/i, ''); if (t2 && t2 !== t) return t2.toUpperCase(); const m = t.match(/^(?:R|RACE|CARRERA)\s*(\d+)$/i); if (m) return 'CARRERA ' + m[1]; return (t || 'CARRERA ' + (i + 1)).toUpperCase(); }
  // rondas automáticas: cada carrera con la clasificación que tiene justo antes
  function autoRounds(ses, who, canon) {
    const mine = []; ses.slice().sort((a, b) => (a.time || '').localeCompare(b.time || '')).forEach(s => { const t = (s.stints || []).find(t => canon(t.driver || '') === who); if (t && !isPrac(s)) mine.push({ s, t }); });
    const out = []; let q = null;
    mine.forEach(({ s, t }) => { const ok = l => (l || []).filter(v => v > 0), best = ok(t.laps).length ? Math.min(...ok(t.laps)) : null, sb = Math.min(...(s.stints || []).flatMap(z => ok(z.laps))), fl = best != null && best <= sb + 1e-6; if (isQ(s)) { q = { pos: t.pos ?? null, best, s }; return; } out.push({ label: labelOf(s, out.length), q: q ? q.pos : null, r: t.pos ?? null, n: (s.stints || []).length, kart: t.kart ?? null, best, fl, qbest: q ? q.best : null, time: s.time, on: true }); q = null; });
    if (!out.length && q) out.push({ label: labelOf(q.s, 0), q: q.pos, r: null, n: (q.s.stints || []).length, kart: null, best: q.best, time: q.s.time, on: true });
    return out;
  }
  function statsOf(rs) { const R = rs.map(r => r.r).filter(v => v != null), Q = rs.map(r => r.q).filter(v => v != null); const gained = rs.reduce((a, r) => a + (r.q != null && r.r != null ? r.q - r.r : 0), 0); const bests = rs.map(r => r.best).filter(v => v != null);
    return { wins: R.filter(v => v === 1).length, pods: R.filter(v => v <= 3).length, poles: Q.filter(v => v === 1).length, gained, bestR: R.length ? Math.min(...R) : null, bestQ: Q.length ? Math.min(...Q) : null, races: R.length, bestLap: bests.length ? Math.min(...bests) : null }; }
  // frases cortas con lo mejor del día (siempre en positivo)
  function heads(st) { const o = []; if (st.wins) o.push(st.wins + (st.wins > 1 ? ' VICTORIAS' : ' VICTORIA')); if (st.pods && st.pods > st.wins) o.push(st.pods + (st.pods > 1 ? ' PODIOS' : ' PODIO')); if (st.poles) o.push(st.poles + (st.poles > 1 ? ' POLES' : ' POLE')); if (st.gained > 0) o.push('+' + st.gained + (st.gained > 1 ? ' POSICIONES' : ' POSICIÓN')); if (!o.length && st.bestR != null) o.push('MEJOR RESULTADO P' + st.bestR); if (!o.length) o.push('DÍA DE CARRERAS'); return o; }
  const shortL = (r, i) => { const m = String(r.label).match(/(\d+)\s*$/); return (/SPRINT/i.test(r.label) ? 'S' : /MANGA/i.test(r.label) ? 'M' : 'R') + (m ? m[1] : i + 1); };

  // ---------- fondo: la foto (o un fondo de muestra) ----------
  function drawBase(g, o) {
    const x = g.x, H = g.H;
    if (o.photo) { const im = o.photo, sc = Math.max(W / im.width, H / im.height) * (o.zoom || 1), w = im.width * sc, h = im.height * sc; const mx = (w - W) / 2, my = (h - H) / 2; x.drawImage(im, -mx + mx * (o.px || 0), -my + my * (o.py || 0), w, h); if (o.dark) { x.fillStyle = `rgba(4,6,12,${o.dark})`; x.fillRect(0, 0, W, H); } }
    else if (!o.transparent) { const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#27405f'); gr.addColorStop(0.5, '#47566b'); gr.addColorStop(1, '#1b2334'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.save(); x.globalAlpha = 0.07; x.strokeStyle = '#fff'; x.lineWidth = 60; for (let i = -H; i < W + H; i += 220) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); } x.restore();
      x.fillStyle = 'rgba(255,255,255,.28)'; font(x, 700, 54, FB); x.textAlign = 'center'; trk(x, 'AQUÍ VA TU FOTO', W / 2, g.T + (g.B - g.T) * 0.2, 8, 'c'); x.textAlign = 'left'; }
  }
  // firma opcional (@ de Instagram)
  function sign(g, a, b, al, col, fam, px) { if (!g.D.at) return; const x = g.x; font(x, 600, px || 30, fam || FB); x.fillStyle = col || 'rgba(255,255,255,.85)'; x.textAlign = al === 'r' ? 'right' : al === 'c' ? 'center' : 'left'; x.fillText(g.D.at, a, b); x.textAlign = 'left'; }

  // ================= LOS 12 DISEÑOS =================
  // 1 · Parrilla: marcador en el tercio de abajo
  function dParrilla(g) {
    const { x, H, D, acc } = g, rs = D.rounds, n = rs.length, rh = Math.min(116, 620 / Math.max(n, 1)), head = 178, bh = head + n * rh + 20, y0 = g.B - bh;
    scrim(g, y0 - 280, y0 + 60, 0, 0.82); x.fillStyle = 'rgba(4,6,12,.82)'; x.fillRect(0, y0 + 60, W, H - y0 - 60);
    x.fillStyle = acc; x.fillRect(60, y0, 10, 132);
    font(x, 700, 32, FB); x.fillStyle = acc; trkFit(x, J('  ·  ', D.title, D.date), 92, y0 + 28, 5, 'l', 700, FB, 32, W - 160);
    const cn = D.circuit.toUpperCase(); font(x, 700, fit(x, cn, 700, FB, 96, 50, W - 160), FB); x.fillStyle = '#fff'; x.fillText(cn, 90, y0 + 112);
    font(x, 600, 34, FB); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(NM(D), 92, y0 + 156);
    rs.forEach((r, i) => { const y = y0 + head + i * rh, cy = y + rh / 2; x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(60, y, W - 120, 2);
      font(x, 700, Math.min(50, rh * 0.46), FB); x.fillStyle = '#fff'; x.textBaseline = 'middle'; const lb = r.label, hv = hasVR(g, r); font(x, 700, fit(x, lb, 700, FB, Math.min(hv ? 44 : 50, rh * (hv ? 0.4 : 0.46)), 24, 330), FB); x.fillText(lb, 60, hv ? cy - rh * 0.15 : cy + 2); if (hv) vrT(g, r, 60, cy + rh * 0.24, Math.min(30, rh * 0.27), FB, 600, 'l');
      const is = Math.min(44, rh * 0.42); if (r.q != null) { ico(x, 'watch', 440, cy, is, 'rgba(255,255,255,.6)'); font(x, 600, 26, FB); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText('QUALY', 472, cy - rh * 0.16); font(x, 700, Math.min(52, rh * 0.5), FB); x.fillStyle = r.q <= 3 ? pcol(r.q) : '#fff'; x.fillText(P(r.q), 472, cy + rh * 0.14);
      font(x, 700, 44, FB); x.fillStyle = acc; x.fillText('›', 640, cy); }
      const pw = 250, ph = Math.min(84, rh * 0.76), pxx = W - 60 - pw, pod = r.r != null && r.r <= 3; rr(x, pxx, cy - ph / 2, pw, ph, 14); x.fillStyle = pod ? pcol(r.r) : 'rgba(255,255,255,.14)'; x.fill();
      const ink = pod ? '#0a0c10' : '#fff'; flag(x, pxx + 48, cy, Math.min(50, ph * 0.62), ink, pod ? pcol(r.r) : 'rgba(10,12,16,.9)'); font(x, 700, Math.min(66, ph * 0.8), FB); x.fillStyle = ink; x.textAlign = 'right'; x.fillText(P(r.r), pxx + pw - 26, cy + 3); x.textAlign = 'left';
      if (r.r === 1) ico(x, 'trophy', pxx - 44, cy, Math.min(46, rh * 0.42), GOLD);
      x.textBaseline = 'alphabetic'; });
  }
  // 2 · Torre: torre de tiempos de retransmisión, a la izquierda
  function dTorre(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, ink = inkOn(acc), tw = 470, rh = Math.min(124, 760 / Math.max(n, 1)), hh = 146, fh = D.name ? 84 : 0, th = hh + n * rh + fh, a = 48, y0 = Math.max(g.T, g.B - th - 10);
    sh(x, 40, 'rgba(0,0,0,.55)', 10); rr(x, a, y0, tw, th, 18); x.fillStyle = 'rgba(8,10,16,.86)'; x.fill(); nosh(x);
    x.save(); rr(x, a, y0, tw, th, 18); x.clip(); x.fillStyle = acc; x.fillRect(a, y0, tw, hh);
    flag(x, a + 56, y0 + 54, 66, ink, acc); font(x, 700, fit(x, D.title, 700, FTK, 52, 24, tw - 236), FTK); x.fillStyle = ink; x.fillText(D.title, a + 104, y0 + 68);
    const cn = D.circuit.toUpperCase(); font(x, 600, fit(x, cn, 600, FTK, 34, 20, tw - 48), FTK); x.fillText(cn, a + 24, y0 + 118); font(x, 600, 28, FTK); x.textAlign = 'right'; x.fillText(D.dateShort, a + tw - 22, y0 + 68); x.textAlign = 'left';
    rs.forEach((r, i) => { const y = y0 + hh + i * rh, cy = y + rh / 2; if (i % 2) { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(a, y, tw, rh); }
      const bw = Math.min(92, rh * 0.86), pod = r.r != null && r.r <= 3; x.fillStyle = pod ? pcol(r.r) : 'rgba(255,255,255,.14)'; x.fillRect(a, y + 3, bw + 8, rh - 6);
      x.textBaseline = 'middle'; x.textAlign = 'center'; font(x, 700, Math.min(60, rh * 0.6), FTK); x.fillStyle = pod ? '#0a0c10' : '#fff'; x.fillText(r.r == null ? '–' : r.r, a + bw / 2 + 4, cy + 3); x.textAlign = 'left';
      const lb = r.label; const vw = vrT(g, r, a + tw - 18, cy - rh * 0.17, Math.min(28, rh * 0.25), FTK, 600, 'r'); font(x, 700, fit(x, lb, 700, FTK, Math.min(42, rh * 0.36), 18, tw - bw - 44 - (vw ? vw + 10 : 0)), FTK); x.fillStyle = '#fff'; x.fillText(lb, a + bw + 26, cy - rh * 0.17);
      if (r.q != null) { ico(x, 'watch', a + bw + 40, cy + rh * 0.2, Math.min(32, rh * 0.28), acc); font(x, 600, Math.min(32, rh * 0.28), FTK); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText('QUALY ' + P(r.q), a + bw + 66, cy + rh * 0.21); }
      if (r.q != null && r.r != null && r.q !== r.r) { const up = r.r < r.q, c = up ? '#3ddc84' : 'rgba(255,255,255,.45)'; x.save(); x.translate(a + tw - 62, cy + rh * 0.2); if (!up) x.rotate(Math.PI); ico(x, 'up', 0, 0, 22, c); x.restore(); font(x, 700, 26, FTK); x.fillStyle = c; x.fillText(Math.abs(r.q - r.r), a + tw - 44, cy + rh * 0.21); }
      x.textBaseline = 'alphabetic'; });
    const fy = y0 + hh + n * rh; if (fh) { x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(a, fy, tw, 2); ico(x, 'helmet', a + 44, fy + fh / 2 + 2, 38, acc); const nm = D.name.toUpperCase(); font(x, 700, fit(x, nm, 700, FTK, 36, 22, tw - 100), FTK); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(nm, a + 76, fy + fh / 2 + 3); x.textBaseline = 'alphabetic'; } x.restore();
    sign(g, a + 6, y0 + th + 44, 'l', '#fff', FTK, 30);
  }
  // 3 · Laurel: el mejor resultado del día, en grande y coronado
  function dLaurel(g) {
    const { x, H, D, acc } = g, rs = D.rounds, st = D.st, n = rs.length, cx = W / 2, R = 190, per = Math.min(n, 4), rowsN = Math.ceil(n / 4), chipH = g.vr && rs.some(r => r.best != null) ? 130 : 96, bh = 2 * R + 230 + rowsN * (chipH + 14), y0 = g.B - bh, cy = y0 + R + 30;
    scrim(g, y0 - 300, y0 + 80, 0, 0.78); x.fillStyle = 'rgba(4,6,12,.78)'; x.fillRect(0, y0 + 80, W, H - y0 - 80);
    sh(x, 30, 'rgba(0,0,0,.5)'); laurel(x, cx, cy, R, acc); nosh(x);
    const big = st.bestR != null ? st.bestR : st.bestQ; x.textAlign = 'center'; const bt = big == null ? '–' : String(big), ns = big > 9 ? 140 : 190; font(x, 400, ns, FZ); const wN = x.measureText(bt).width; font(x, 400, 60, FZ); const wP = x.measureText('P').width, x0 = cx - (wP + 10 + wN) / 2; x.textAlign = 'left'; x.fillStyle = acc; x.fillText('P', x0, cy + 66); font(x, 400, ns, FZ); x.fillStyle = '#fff'; x.fillText(bt, x0 + wP + 10, cy + 66); x.textAlign = 'center';
    ico(x, 'crown', cx, cy - R + 26, 54, acc);
    font(x, 400, 30, FZ); x.fillStyle = '#fff'; const hd = D.heads.slice(0, 2).join('  ·  '); font(x, 400, fit(x, hd, 400, FZ, 34, 20, W - 140), FZ); x.fillText(hd, cx, cy + R + 62);
    font(x, 500, 26, FC); x.fillStyle = 'rgba(255,255,255,.7)'; trk(x, J('  ·  ', D.circuit, D.date).toUpperCase(), cx, cy + R + 106, 3, 'c');
    const gy = cy + R + 140, gap = 14, cw = Math.min(250, (W - 120 - (per - 1) * gap) / per); rs.forEach((r, i) => { const row = Math.floor(i / 4), inRow = row === rowsN - 1 ? n - row * 4 : 4, offs = (W - (inRow * cw + (inRow - 1) * gap)) / 2, a = offs + (i % 4) * (cw + gap), b = gy + row * (chipH + gap);
      rr(x, a, b, cw, chipH, 16); x.fillStyle = 'rgba(255,255,255,.1)'; x.fill(); x.strokeStyle = r.r != null && r.r <= 3 ? pcol(r.r) : 'rgba(255,255,255,.25)'; x.lineWidth = 2.5; x.stroke();
      font(x, 500, 22, FC); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(shortL(r, i) + (r.q != null ? '  ·  Q ' + P(r.q) : ''), a + cw / 2, b + 30); font(x, 400, 40, FZ); x.fillStyle = r.r != null && r.r <= 3 ? pcol(r.r) : '#fff'; x.fillText(P(r.r), a + cw / 2, b + 78); vrT(g, r, a + cw / 2, b + 112, 21, FC, 500, 'c'); });
    x.textAlign = 'left'; sign(g, cx, y0 - 10, 'c', '#fff', FC, 30);
  }
  // 4 · Tarjetas: una tarjeta de cristal por carrera
  function dTarjetas(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, per = n <= 4 ? Math.max(n, 2) : Math.ceil(n / 2), rowsN = Math.ceil(n / per), gap = 18, cw = (W - 100 - (per - 1) * gap) / per, chh = Math.min(330, cw * 1.36), bh = 150 + rowsN * (chh + gap), y0 = g.B - bh;
    scrim(g, y0 - 240, g.H, 0, 0.72);
    font(x, 700, 30, FO); x.fillStyle = acc; const tw0 = trkFit(x, D.title, 54, y0 + 30, D.title.length > 12 ? 4 : 10, 'l', 700, FO, 30, 430); flag(x, 54 + (tw0 ? tw0 + 36 : 18), y0 + 20, 36, '#fff', 'rgba(0,0,0,.6)');
    const cn = D.circuit.toUpperCase(); font(x, 800, fit(x, cn, 800, FO, 70, 40, W - 110), FO); x.fillStyle = '#fff'; sh(x, 18); x.fillText(cn, 52, y0 + 104); nosh(x);
    font(x, 600, 28, FO); x.fillStyle = 'rgba(255,255,255,.75)'; x.textAlign = 'right'; { const rt = J('  ·  ', D.date, NM(D)); font(x, 600, fit(x, rt, 600, FO, 28, 16, W - 150 - tw0), FO); x.fillText(rt, W - 52, y0 + 30); }; x.textAlign = 'left';
    rs.forEach((r, i) => { const row = Math.floor(i / per), inRow = row === rowsN - 1 ? n - row * per : per, a = (W - (inRow * cw + (inRow - 1) * gap)) / 2 + (i % per) * (cw + gap), b = y0 + 136 + row * (chh + gap), pod = r.r != null && r.r <= 3, c = pod ? pcol(r.r) : '#fff';
      rr(x, a, b, cw, chh, 22); x.fillStyle = 'rgba(14,18,28,.62)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2; x.stroke(); x.save(); rr(x, a, b, cw, chh, 22); x.clip(); x.fillStyle = c; x.fillRect(a, b, cw, 8);
      x.fillStyle = pod ? c : 'rgba(255,255,255,.1)'; x.globalAlpha = pod ? 0.16 : 1; x.fillRect(a, b + chh - chh * 0.26, cw, chh * 0.26); x.globalAlpha = 1; x.restore();
      x.textAlign = 'center'; const lb = r.label; font(x, 700, fit(x, lb, 700, FO, 30, 16, cw - (r.r === 1 ? 96 : 24)), FO); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(lb, a + cw / 2, b + 50);
      const hv = hasVR(g, r), ns = Math.min(150, chh * (hv ? 0.4 : 0.46), cw * 0.62); font(x, 800, ns, FO); x.fillStyle = c; x.fillText(P(r.r), a + cw / 2, b + chh * (hv ? 0.2 : 0.26) + ns * 0.72); if (hv) vrT(g, r, a + cw / 2, b + chh * 0.69, Math.min(26, cw * 0.115), FO, 700, 'c');
      if (r.r === 1) ico(x, 'trophy', a + cw - 34, b + 40, 34, GOLD);
      const qy = b + chh - chh * 0.13; font(x, 700, Math.min(30, cw * 0.14), FO); const qt = r.q != null ? 'QUALY ' + P(r.q) : '', qw = x.measureText(qt).width; if (qt) ico(x, 'watch', a + cw / 2 - qw / 2 - 20, qy - 1, Math.min(30, cw * 0.14), acc); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(qt, a + cw / 2 + 16, qy + 1); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; });
  }
  // 5 · Dorsal: placas de número, como las del kart
  function dDorsal(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, ink = inkOn(acc), per = n <= 4 ? Math.max(n, 2) : Math.ceil(n / 2), rowsN = Math.ceil(n / per), gap = 22, cw = Math.min(250, (W - 110 - (per - 1) * gap) / per), chh = cw * 1.02, vx = g.vr && rs.some(r => r.best != null) ? 44 : 0, tab = 50 + vx, bh = 190 + rowsN * (chh + tab + 34), y0 = g.B - bh;
    scrim(g, y0 - 260, g.H, 0, 0.74);
    x.save(); x.transform(1, 0, -0.14, 1, 0, 0); const sx = v => v + 0.14 * (y0 + 80); const nm = D.name.toUpperCase(); font(x, 700, fit(x, nm, 700, FB, 100, 56, W - 220), FB); x.fillStyle = '#fff'; sh(x, 16); x.fillText(nm, sx(56), y0 + 86); nosh(x);
    const sub = J(' · ', D.circuit, D.date).toUpperCase(); font(x, 700, fit(x, sub, 700, FB, 36, 22, W - 220), FB); const sw = x.measureText(sub).width; x.fillStyle = acc; if (sub) x.fillRect(sx(56) - 6, y0 + 104, sw + 40, 50); x.fillStyle = ink; x.fillText(sub, sx(56) + 14, y0 + 142); x.restore();
    const tw = per * cw + (per - 1) * gap, ox = (W - tw) / 2;
    rs.forEach((r, i) => { const row = Math.floor(i / per), inRow = row === rowsN - 1 ? n - row * per : per, oxx = (W - (inRow * cw + (inRow - 1) * gap)) / 2, a = oxx + (i % per) * (cw + gap), b = y0 + 196 + row * (chh + tab + 34) + tab - vx - 14, pod = r.r != null && r.r <= 3;
      x.save(); x.translate(a + cw / 2, b + chh / 2); x.rotate((i % 2 ? 1 : -1) * 0.025); x.translate(-cw / 2, -chh / 2);
      x.textBaseline = 'middle'; if (r.q != null) { rr(x, 14, -36, cw * 0.62, 60, 10); x.fillStyle = '#0a0c10'; x.fill(); font(x, 700, 28, FB); x.fillStyle = '#fff'; ico(x, 'watch', 36, -13, 24, acc); x.fillText('Q ' + P(r.q), 54, -11); } if (hasVR(g, r)) { rr(x, cw * 0.1, chh - 14, cw * 0.8, 58, 10); x.fillStyle = '#0a0c10'; x.fill(); vrT(g, r, cw / 2, chh + 24, Math.min(28, cw * 0.12), FB, 700, 'c', '#fff'); }
      sh(x, 22, 'rgba(0,0,0,.5)', 8); rr(x, 0, 0, cw, chh, 20); x.fillStyle = pod ? pcol(r.r) : acc; x.fill(); nosh(x); rr(x, 8, 8, cw - 16, chh - 16, 14); x.strokeStyle = 'rgba(10,12,16,.85)'; x.lineWidth = 4; x.stroke();
      x.textAlign = 'center'; x.fillStyle = '#0a0c10'; const t = r.r == null ? '–' : String(r.r); font(x, 700, chh * (t.length > 1 ? 0.62 : 0.76), FB); x.fillText(t, cw / 2, chh * 0.47); const lb = r.label; font(x, 700, fit(x, lb, 700, FB, 28, 16, cw - 36), FB); x.fillText(lb, cw / 2, chh - 30);
      if (r.r === 1) ico(x, 'crown', cw - 34, 32, 34, '#0a0c10'); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.restore(); });
    sign(g, W - 56, y0 + 40, 'r', '#fff', FB, 32);
  }
  // 6 · Cintas: bandas en diagonal
  function dCintas(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, ink = inkOn(acc), bhh = Math.min(92, 640 / (n + 2)), gap = 12, tot = (n + 1) * (bhh + gap) + 60, ang = -0.07, y0 = g.B - tot - 70;
    scrim(g, y0 - 220, g.H, 0, 0.6);
    x.save(); x.translate(W / 2, y0 + tot / 2); x.rotate(ang); x.translate(-W / 2, -tot / 2);
    // cabecera
    x.fillStyle = '#0a0c10'; x.fillRect(-80, 0, W + 160, bhh + 30); checks(x, -80, bhh + 30, W + 160, 16, 2, '#fff', '#0a0c10');
    font(x, 'italic 800', 1, FE); const hd = D.title; x.font = `italic 800 ${fit(x, hd, 'italic 800', FE, Math.round(bhh * 0.86), 26, W * 0.5)}px ${FE}`; x.fillStyle = acc; x.textBaseline = 'middle'; x.fillText(hd, 50, (bhh + 30) / 2 + 3); const hw = x.measureText(hd).width;
    const sub = J(' · ', D.circuit, D.dateShort).toUpperCase(); x.font = `italic 800 ${fit(x, sub, 'italic 800', FE, 36, 20, W - hw - 140)}px ${FE}`; x.fillStyle = '#fff'; x.fillText(sub, 50 + (hw ? hw + 30 : 0), (bhh + 30) / 2 + 3);
    rs.forEach((r, i) => { const y = bhh + 60 + i * (bhh + gap), inset = 30 + (i % 2) * 50, on = i % 2 === 0, bg = on ? acc : 'rgba(10,12,16,.9)', fg = on ? ink : '#fff';
      sh(x, 16, 'rgba(0,0,0,.4)', 6); x.beginPath(); x.moveTo(inset + 26, y); x.lineTo(W + 80, y); x.lineTo(W + 80, y + bhh); x.lineTo(inset, y + bhh); x.closePath(); x.fillStyle = bg; x.fill(); nosh(x);
      const cy = y + bhh / 2 + 3, fs = bhh * 0.5, hv = hasVR(g, r), qx = hv ? 410 : 500, fx = hv ? 640 : 790; const lb = r.label; x.font = `italic 800 ${fit(x, lb, 'italic 800', FE, fs, 20, hv ? 250 : 330)}px ${FE}`; x.fillStyle = fg; x.fillText(lb, inset + 50, cy);
      x.font = `italic 600 ${Math.round(fs * 0.62)}px ${FE}`; if (r.q != null) { ico(x, 'watch', qx, cy - 2, fs * 0.72, fg); x.fillText(hv ? 'Q' : 'QUALY', qx + 26, cy); x.font = `italic 800 ${Math.round(fs * 1.05)}px ${FE}`; x.fillText(P(r.q), qx + 26 + fs * (hv ? 0.75 : 2.25), cy); }
      flag(x, fx, cy - 2, fs * 0.95, fg, bg === acc ? acc : '#0a0c10'); x.font = `italic 800 ${Math.round(fs * 1.5)}px ${FE}`; x.fillStyle = on ? ink : (r.r != null && r.r <= 3 ? pcol(r.r) : '#fff'); x.fillText(P(r.r), fx + 36, cy);
      if (hv) vrT(g, r, W - 30, cy, fs * 0.72, FE, 'italic 800', 'r', fg, on ? ink : PURPLE); else if (r.r === 1) ico(x, 'trophy', 1010, cy - 2, fs * 0.95, on ? ink : GOLD); });
    x.textBaseline = 'alphabetic'; x.restore();
    const nm = NM(D); x.font = `italic 800 34px ${FE}`; x.fillStyle = '#fff'; x.textAlign = 'right'; sh(x, 12); x.fillText(nm, W - 54, g.B - 10); nosh(x); x.textAlign = 'left';
  }
  // 7 · Neón: números de tubo de neón
  function dNeon(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, per = n <= 4 ? Math.max(n, 2) : Math.ceil(n / 2), rowsN = Math.ceil(n / per), cw = (W - 100) / per, chh = Math.min(300, cw * 1.05) + (g.vr && rs.some(r => r.best != null) ? 40 : 0), bh = 190 + rowsN * chh, y0 = g.B - bh;
    scrim(g, y0 - 260, y0 + 100, 0, 0.84); x.fillStyle = 'rgba(4,6,12,.84)'; x.fillRect(0, y0 + 100, W, g.H - y0 - 100);
    const glow = (fn, col, lw) => { x.save(); x.lineJoin = 'round'; x.strokeStyle = col; x.shadowColor = col; x.lineWidth = lw; x.shadowBlur = 34; fn(); x.shadowBlur = 12; fn(); x.strokeStyle = '#fff'; x.shadowBlur = 0; x.lineWidth = Math.max(1.2, lw * 0.3); x.globalAlpha = 0.9; fn(); x.restore(); };
    x.textAlign = 'center'; font(x, 400, fit(x, D.title, 400, FA, 76, 32, W - 120), FA); if (D.title) glow(() => x.strokeText(D.title, W / 2, y0 + 76), acc, 4);
    font(x, 400, 26, FA); x.fillStyle = '#fff'; const sub = J('  ·  ', D.circuit, D.date).toUpperCase(); font(x, 400, fit(x, sub, 400, FA, 28, 18, W - 120), FA); x.fillText(sub, W / 2, y0 + 128);
    glow(() => { x.beginPath(); x.moveTo(120, y0 + 156); x.lineTo(W - 120, y0 + 156); x.stroke(); }, acc, 3);
    rs.forEach((r, i) => { const row = Math.floor(i / per), inRow = row === rowsN - 1 ? n - row * per : per, ox = (W - inRow * cw) / 2, cx = ox + (i % per) * cw + cw / 2, b = y0 + 170 + row * chh, pod = r.r != null && r.r <= 3, col = pod ? pcol(r.r) : acc;
      font(x, 400, 24, FA); x.fillStyle = 'rgba(255,255,255,.8)'; const lb = r.label; font(x, 400, fit(x, lb, 400, FA, 24, 14, cw - 20), FA); x.fillText(lb, cx, b + 40);
      const ns = Math.min(150, Math.min(300, cw * 1.05) * 0.5, cw * 0.5); font(x, 400, ns, FA); glow(() => x.strokeText(P(r.r), cx, b + 50 + ns * 0.95), col, 5);
      font(x, 400, Math.min(26, cw * 0.11), FA); x.fillStyle = '#fff'; const qt = r.q != null ? 'QUALY ' + P(r.q) : '', qw = x.measureText(qt).width, qy = b + 50 + ns * 0.95 + 54; if (qt) ico(x, 'watch', cx - qw / 2 - 18, qy - 9, 26, col); x.fillText(qt, cx + 14, qy); vrT(g, r, cx, qy + 42, Math.min(24, cw * 0.1), FA, 400, 'c'); });
    font(x, 400, 26, FA); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(NM(D), W / 2, y0 - 6); x.textAlign = 'left';
  }
  // 8 · Pase: acreditación de paddock, girada
  function dPase(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, ink = inkOn(acc), cw = 600, rh = Math.min(82, 560 / Math.max(n, 1)), hh = 250, fh = 110, chh = hh + 54 + n * rh + fh, a = 60, b = g.B - chh - 40;
    scrim(g, b - 160, g.H, 0, 0.45);
    x.save(); x.translate(a + cw / 2, b + chh / 2); x.rotate(-0.045); x.translate(-cw / 2, -chh / 2);
    // cinta
    x.fillStyle = acc; x.beginPath(); x.moveTo(cw / 2 - 150, -360); x.lineTo(cw / 2 - 110, -360); x.lineTo(cw / 2 + 14, 40); x.lineTo(cw / 2 - 26, 40); x.closePath(); x.fill(); x.beginPath(); x.moveTo(cw / 2 + 150, -360); x.lineTo(cw / 2 + 110, -360); x.lineTo(cw / 2 - 14, 40); x.lineTo(cw / 2 + 26, 40); x.closePath(); x.fillStyle = acc; x.globalAlpha = 0.8; x.fill(); x.globalAlpha = 1;
    sh(x, 44, 'rgba(0,0,0,.55)', 16); rr(x, 0, 0, cw, chh, 30); x.fillStyle = '#f4f2ec'; x.fill(); nosh(x);
    x.save(); rr(x, 0, 0, cw, chh, 30); x.clip(); x.fillStyle = '#0c0e13'; x.fillRect(0, 0, cw, hh); x.fillStyle = acc; x.fillRect(0, hh - 12, cw, 12);
    rr(x, cw / 2 - 46, 22, 92, 22, 11); x.fillStyle = 'rgba(255,255,255,.22)'; x.fill();
    font(x, 700, 24, FC); x.fillStyle = acc; trkFit(x, J(' ', D.title, 'PASS'), 36, 96, 8, 'l', 700, FC, 24, cw - 150); flag(x, cw - 70, 86, 56, '#fff', '#0c0e13');
    const nm = D.name.toUpperCase(); font(x, 700, fit(x, nm, 700, FC, 64, 34, cw - 72), FC); x.fillStyle = '#fff'; x.fillText(nm, 34, 164); const sub = J(' · ', D.circuit, D.date).toUpperCase(); font(x, 500, fit(x, sub, 500, FC, 26, 16, cw - 72), FC); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(sub, 36, 208);
    font(x, 700, 20, FC); x.fillStyle = '#7b7f88'; const pv = g.vr && rs.some(r => r.best != null), qx = pv ? 262 : 372, rx = pv ? 372 : 500; trk(x, 'MANGA', 36, hh + 38, 3); x.textAlign = 'center'; if (rs.some(r => r.q != null)) trk(x, 'QUALY', qx, hh + 38, 3, 'c'); trk(x, 'CARRERA', rx, hh + 38, 3, 'c'); if (pv) trk(x, 'VR', 510, hh + 38, 3, 'c'); x.textAlign = 'left';
    rs.forEach((r, i) => { const y = hh + 54 + i * rh, cy = y + rh / 2; x.fillStyle = '#d9d6cd'; x.fillRect(34, y, cw - 68, 2); x.textBaseline = 'middle'; const lb = r.label; font(x, 700, fit(x, lb, 700, FC, Math.min(36, rh * 0.46), 16, pv ? 176 : 270), FC); x.fillStyle = '#0c0e13'; x.fillText(lb, 36, cy + 2);
      x.textAlign = 'center'; font(x, 700, Math.min(40, rh * 0.5), FC); x.fillStyle = '#3d4149'; if (r.q != null) x.fillText(P(r.q), qx, cy + 2);
      const pod = r.r != null && r.r <= 3, pw = 118, ph = Math.min(62, rh * 0.78); rr(x, rx - pw / 2, cy - ph / 2, pw, ph, 12); x.fillStyle = pod ? '#0c0e13' : '#e4e1d9'; x.fill(); font(x, 700, Math.min(46, rh * 0.56), FC); x.fillStyle = pod ? pcol(r.r) : '#0c0e13'; x.fillText(P(r.r), rx, cy + 3); x.textAlign = 'left';
      if (r.best != null && pv) { font(x, 700, Math.min(30, rh * 0.38), FC); x.textAlign = 'center'; x.fillStyle = r.fl ? '#7a2fd0' : '#3d4149'; x.fillText(fmtLap(r.best), 510, cy + 2); x.textAlign = 'left'; } else if (r.r === 1) ico(x, 'trophy', 430, cy, 26, '#b98a00'); x.textBaseline = 'alphabetic'; });
    // pie con código de barras de adorno y resumen
    const fy = chh - fh; x.fillStyle = '#0c0e13'; let bx = 36; const seed = (D.date + D.name).split('').reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7); let sd = seed; for (let i = 0; i < 38 && bx < 250; i++) { sd = (sd * 73 + 11) % 9973; const w = 2 + sd % 6; x.fillRect(bx, fy + 26, w, 56); bx += w + 2 + (sd % 4); }
    const hd = D.heads.slice(0, 2); x.textAlign = 'right'; font(x, 700, 30, FC); x.fillStyle = '#0c0e13'; hd.forEach((t, i) => x.fillText(t, cw - 36, fy + 48 + i * 36)); x.textAlign = 'left';
    x.restore(); x.restore();
    sign(g, W - 56, g.B - 20, 'r', '#fff', FC, 32);
  }
  // 9 · Mínimo: casi todo foto, una sola línea fina abajo
  function dMinimo(g) {
    const { x, D, acc } = g, rs = D.rounds, n = rs.length, per = Math.min(n, 4), rowsN = Math.ceil(n / 4), vx = g.vr && rs.some(r => r.best != null) ? 36 : 0, rh = 88 + vx, bh = 96 + rowsN * rh, y0 = g.B - bh;
    scrim(g, y0 - 200, g.H, 0, 0.7);
    x.fillStyle = acc; x.fillRect(60, y0, 64, 6); font(x, 700, 30, FR); x.fillStyle = '#fff'; const t = J('   ·   ', D.circuit, D.date, D.name).toUpperCase(); font(x, 700, fit(x, t, 700, FR, 30, 20, W - 130), FR); sh(x, 8); trk(x, t, 60, y0 + 50, 2); nosh(x);
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(60, y0 + 72, W - 120, 1.5);
    const cw = (W - 120) / per; rs.forEach((r, i) => { const row = Math.floor(i / 4), a = 60 + (i % 4) * cw, cy = y0 + 96 + row * rh + (rh - vx) / 2 - 6; x.textBaseline = 'middle'; vrT(g, r, a, cy + 56, 24, FR, 600, 'l');
      font(x, 500, 22, FR); x.fillStyle = 'rgba(255,255,255,.7)'; trk(x, shortL(r, i), a, cy - 26, 2); let w1 = -66; if (r.q != null) { ico(x, 'watch', a + 12, cy + 12, 24, 'rgba(255,255,255,.7)'); font(x, 600, 34, FR); x.fillStyle = '#fff'; x.fillText(r.q, a + 32, cy + 13); w1 = x.measureText(String(r.q)).width;
      font(x, 500, 28, FR); x.fillStyle = acc; x.fillText('›', a + 42 + w1, cy + 11); } flag(x, a + 82 + w1, cy + 10, 30, '#fff', 'rgba(0,0,0,.55)'); font(x, 700, 54, FR); x.fillStyle = r.r != null && r.r <= 3 ? pcol(r.r) : '#fff'; x.fillText(P(r.r), a + 104 + w1, cy + 12);
      if (i % 4) { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(a - 16, cy - 30, 1.5, 62); } x.textBaseline = 'alphabetic'; });
    sign(g, W - 60, y0 - 16, 'r', '#fff', FR, 30);
  }
  // 10 · Portada: titular de revista arriba, tabla abajo
  function dPortada(g) {
    const { x, D, acc } = g, rs = D.rounds, st = D.st, n = rs.length, ink = inkOn(acc), top = g.T;
    scrim(g, 0, top + 620, 0.72, 0); const rh = Math.min(74, 520 / Math.max(n, 1)), bh = n * rh + 70, y0 = g.B - bh; scrim(g, y0 - 220, g.H, 0, 0.8);
    // titular
    const big = st.bestR != null ? st.bestR : st.bestQ, bt = 'P' + (big == null ? '–' : big); font(x, 700, 400, FTK); const bw = x.measureText(bt).width; sh(x, 30, 'rgba(0,0,0,.45)'); x.fillStyle = acc; x.fillText(bt, 44, top + 330); nosh(x);
    const hx = 44 + bw + 34, hd = D.heads.slice(0, 3); font(x, 700, 30, FTK); x.fillStyle = '#fff'; trkFit(x, D.title, hx, top + 76, 8, 'l', 700, FTK, 30, W - hx - 50); x.fillStyle = '#fff'; x.fillRect(hx, top + 94, W - hx - 50, 5);
    hd.forEach((t, i) => { font(x, 700, fit(x, t, 700, FTK, 84, 36, W - hx - 50), FTK); x.fillStyle = '#fff'; sh(x, 14); x.fillText(t, hx, top + 176 + i * 82); nosh(x); });
    const sub = J(' · ', D.circuit, D.date).toUpperCase(); font(x, 700, fit(x, sub, 700, FTK, 34, 20, W - 150), FTK); const sw = x.measureText(sub).width; x.fillStyle = '#0a0c10'; if (sub) x.fillRect(44, top + 370, sw + 44, 54); x.fillStyle = '#fff'; x.fillText(sub, 66, top + 409);
    font(x, 600, 30, FTK); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(NM(D), 46, top + 470);
    // tabla
    const pv = g.vr && rs.some(r => r.best != null), qx = W - (pv ? 480 : 290), rx = W - (pv ? 270 : 68); x.fillStyle = acc; x.fillRect(50, y0, W - 100, 46); font(x, 700, 26, FTK); x.fillStyle = ink; x.textBaseline = 'middle'; trk(x, 'RESULTADOS', 68, y0 + 25, 5); x.textAlign = 'right'; if (rs.some(r => r.q != null)) { ico(x, 'watch', qx - 102, y0 + 23, 26, ink); x.fillText('QUALY', qx, y0 + 25); } flag(x, rx - 148, y0 + 23, 28, ink, acc); x.fillText('CARRERA', rx, y0 + 25); if (pv) x.fillText('VR', W - 68, y0 + 25); x.textAlign = 'left';
    rs.forEach((r, i) => { const y = y0 + 46 + i * rh, cy = y + rh / 2 + 2; x.fillStyle = i % 2 ? 'rgba(10,12,16,.62)' : 'rgba(10,12,16,.78)'; x.fillRect(50, y, W - 100, rh); const lb = r.label; font(x, 700, fit(x, lb, 700, FTK, Math.min(40, rh * 0.56), 20, pv ? 360 : 520), FTK); x.fillStyle = '#fff'; x.fillText(lb, 68, cy);
      x.textAlign = 'right'; font(x, 700, Math.min(44, rh * 0.6), FTK); x.fillStyle = 'rgba(255,255,255,.8)'; if (r.q != null) x.fillText(P(r.q), qx, cy); font(x, 700, Math.min(56, rh * 0.76), FTK); x.fillStyle = r.r != null && r.r <= 3 ? pcol(r.r) : '#fff'; x.fillText(P(r.r), rx, cy); if (pv && r.best != null) { font(x, 700, Math.min(40, rh * 0.54), FTK); x.fillStyle = r.fl ? PURPLE : 'rgba(255,255,255,.85)'; x.fillText(fmtLap(r.best), W - 68, cy); } x.textAlign = 'left'; if (r.r === 1) ico(x, 'trophy', rx - 122, cy - 2, Math.min(36, rh * 0.5), GOLD); });
    x.textBaseline = 'alphabetic';
  }
  // 11 · Meta: franjas de cuadros arriba y abajo
  function dMeta(g) {
    const { x, H, D, acc } = g, rs = D.rounds, n = rs.length, per = n <= 4 ? Math.max(n, 2) : Math.ceil(n / 2), rowsN = Math.ceil(n / per), chk = 44, rowH = 150 + (g.vr && rs.some(r => r.best != null) ? 34 : 0), bh = rowsN * rowH + 118, y0 = g.B - bh, top = g.T;
    // arriba
    x.fillStyle = 'rgba(8,10,16,.9)'; x.fillRect(0, 0, W, top + 130); checks(x, 0, top + 130, W, chk, 2, '#fff', '#0a0c10');
    x.textAlign = 'center'; const cn = D.circuit.toUpperCase(); font(x, 400, fit(x, cn, 400, FM, 50, 26, W - 110), FM); x.fillStyle = '#fff'; x.fillText(cn, W / 2, top + 62); font(x, 400, 24, FM); x.fillStyle = acc; trkFit(x, J('  ·  ', D.title, D.date), W / 2, top + 106, 4, 'c', 400, FM, 24, W - 90);
    // abajo
    checks(x, 0, y0 - chk, W, chk, 2, '#0a0c10', '#fff'); x.fillStyle = 'rgba(8,10,16,.9)'; x.fillRect(0, y0, W, H - y0);
    const cw = (W - 80) / per; rs.forEach((r, i) => { const row = Math.floor(i / per), inRow = row === rowsN - 1 ? n - row * per : per, ox = (W - inRow * cw) / 2, a = ox + (i % per) * cw, cx = a + cw / 2, b = y0 + 20 + row * rowH;
      if (i % per) { x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(a, b + 12, 2, rowH - 34); }
      const lb = r.label; font(x, 400, fit(x, lb, 400, FM, 20, 12, cw - 24), FM); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(lb, cx, b + 30);
      font(x, 400, Math.min(72, cw * 0.3), FM); x.fillStyle = r.r != null && r.r <= 3 ? pcol(r.r) : '#fff'; x.fillText(P(r.r), cx, b + 100);
      font(x, 400, Math.min(20, cw * 0.085), FM); x.fillStyle = acc; if (r.q != null) x.fillText('QUALY ' + P(r.q), cx, b + 134); vrT(g, r, cx, b + 166, Math.min(20, cw * 0.085), FM, 400, 'c'); });
    const ny = y0 + 20 + rowsN * rowH + 40; font(x, 400, 24, FM); x.fillStyle = '#fff'; const nm = NM(D); x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(60, ny - 34, W - 120, 2); x.fillStyle = '#fff'; trk(x, nm, W / 2, ny + 8, 3, 'c'); x.textAlign = 'left';
  }
  // 12 · Remontada: gráfica de dónde salió y dónde acabó en cada carrera
  function dRemontada(g) {
    const { x, D, acc } = g, rs = D.rounds, st = D.st, n = rs.length, vx = g.vr && rs.some(r => r.best != null) ? 36 : 0, ph = 620 + vx, a = 50, pw = W - 100, y0 = g.B - ph - 10;
    scrim(g, y0 - 200, g.H, 0, 0.6); sh(x, 40, 'rgba(0,0,0,.5)', 12); rr(x, a, y0, pw, ph, 28); x.fillStyle = 'rgba(10,13,22,.8)'; x.fill(); nosh(x); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; x.stroke();
    font(x, 700, 28, FO); x.fillStyle = acc; trkFit(x, D.title, a + 34, y0 + 52, 8, 'l', 700, FO, 28, pw - 270); const cn = D.circuit.toUpperCase(); font(x, 800, fit(x, cn, 800, FO, 50, 28, pw - 330), FO); x.fillStyle = '#fff'; x.fillText(cn, a + 32, y0 + 104);
    x.textAlign = 'right'; font(x, 600, 26, FO); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(D.date, a + pw - 34, y0 + 52); const hd = (D.heads[0] || ''); font(x, 800, fit(x, hd, 800, FO, 36, 22, 300), FO); x.fillStyle = acc; x.fillText(hd, a + pw - 34, y0 + 100); x.textAlign = 'left';
    // gráfica
    const all = rs.flatMap(r => [r.q, r.r]).filter(v => v != null), maxP = Math.max(4, ...all), gx = a + 96, gw = pw - 150, gy = y0 + 176, gh = ph - 384 - vx, yOf = p => gy + (p - 1) / (maxP - 1) * gh, cwd = gw / Math.max(n, 1);
    const step = maxP > 12 ? 4 : maxP > 6 ? 2 : 1; for (let p = 1; p <= maxP; p += step) { const y = yOf(p); x.fillStyle = p === 1 ? 'rgba(255,210,63,.5)' : 'rgba(255,255,255,.12)'; x.fillRect(gx - 30, y - 1, gw + 50, 2); font(x, 700, 24, FO); x.fillStyle = p <= 3 ? pcol(p) : 'rgba(255,255,255,.55)'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText('P' + p, gx - 42, y + 1); x.textAlign = 'left'; }
    rs.forEach((r, i) => { const cx = gx + i * cwd + cwd / 2, x1 = cx - cwd * 0.24, x2 = cx + cwd * 0.24, pod = r.r != null && r.r <= 3, col = pod ? pcol(r.r) : '#fff';
      if (r.q != null && r.r != null) { x.strokeStyle = r.r < r.q ? '#3ddc84' : r.r === r.q ? acc : 'rgba(255,255,255,.5)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, yOf(r.q)); x.lineTo(x2, yOf(r.r)); x.stroke(); }
      if (r.q != null) { x.beginPath(); x.arc(x1, yOf(r.q), 15, 0, 7); x.fillStyle = '#0a0d16'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke(); }
      if (r.r != null) { x.beginPath(); x.arc(x2, yOf(r.r), 27, 0, 7); x.fillStyle = col; x.fill(); x.textAlign = 'center'; font(x, 800, 28, FO); x.fillStyle = '#0a0c10'; x.fillText(r.r, x2, yOf(r.r) + 2); if (r.r === 1) ico(x, 'crown', x2, yOf(r.r) - 46, 34, GOLD); }
      const ly = gy + gh + 64; x.textAlign = 'center'; const lb = n > 4 ? shortL(r, i) : r.label; font(x, 700, fit(x, lb, 700, FO, 28, 16, cwd - 14), FO); x.fillStyle = '#fff'; x.fillText(lb, cx, ly); font(x, 600, Math.min(24, cwd * 0.13), FO); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText((r.q != null ? 'Q ' + P(r.q) + ' › ' : '') + P(r.r), cx, ly + 36); vrT(g, r, cx, ly + 70, Math.min(22, cwd * 0.115), FO, 600, 'c'); x.textAlign = 'left'; });
    x.textBaseline = 'alphabetic'; const fy = y0 + ph - 30; x.beginPath(); x.arc(a + 44, fy - 9, 9, 0, 7); x.fillStyle = '#0a0d16'; x.fill(); x.lineWidth = 3.5; x.strokeStyle = '#fff'; x.stroke(); font(x, 600, 22, FO); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('qualy', a + 62, fy - 2); x.beginPath(); x.arc(a + 152, fy - 9, 11, 0, 7); x.fillStyle = '#fff'; x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('carrera', a + 172, fy - 2);
    x.textAlign = 'right'; font(x, 700, 26, FO); x.fillStyle = '#fff'; x.fillText(NM(D), a + pw - 34, fy - 2); x.textAlign = 'left';
  }

  // ================= VERSIONES FINAS: una franja baja pegada arriba y otra pegada abajo =================
  // Dejan casi toda la foto libre. Arriba: circuito, fecha y piloto. Abajo: una casilla por manga (qualy › carrera y VR).
  // Van pegadas al borde. En historia, con «dejar libre la zona de Instagram», la franja sigue hasta el borde pero lo escrito baja a la zona que no tapan sus botones.
  const ST = (fam, w, o) => Object.assign({ fam, w, ink: '#fff', dim: 'rgba(255,255,255,.74)', acc: '#fff', flag2: 'rgba(8,10,16,.9)', medal: true, k: 1 }, o);
  function slimLayout(g, rh0, rh1) { const rs = g.D.rounds, n = rs.length, per = n <= 5 ? n : Math.ceil(n / 2), rows = Math.ceil(n / per), hv = g.vr && rs.some(r => r.best != null), rh = hv ? (rh1 || 146) : (rh0 || 112); return { n, per, rows, rh, hB: rows * rh, hv }; }
  function slimEach(g, L, a, w, y, fn) { g.D.rounds.forEach((r, i) => { const row = Math.floor(i / L.per), inRow = row === L.rows - 1 ? L.n - row * L.per : L.per, cw = Math.min(w / L.per, L.maxCw || 1e9), ox = a + (w - inRow * cw) / 2; fn(r, i, ox + (i % L.per) * cw, y + row * L.rh, cw, L.rh, i % L.per); }); }
  // cabecera: bandera + circuito · fecha a la izquierda, piloto (y @) a la derecha
  function slimHead(g, a, w, cy, st) { const x = g.x, D = g.D; x.save(); x.textBaseline = 'middle'; const right = NM(D), full = J('  ·  ', D.circuit.toUpperCase(), D.dateShort), px = 34 * st.k;
    x.font = `${st.w} ${fit(x, right, st.w, st.fam, px * 0.84, 15, w * 0.4)}px ${st.fam}`; const rw = x.measureText(right).width; x.textAlign = 'right'; x.fillStyle = st.dim; x.fillText(right, a + w, cy + 1);
    flag(x, a + px * 0.55, cy, px * 1.05, st.ink, st.flag2); x.font = `${st.w} ${fit(x, full, st.w, st.fam, px, 16, w - rw - px - 60)}px ${st.fam}`; x.textAlign = 'left'; x.fillStyle = st.ink; if (st.glow) sh(x, 16, st.glow); x.fillText(full, a + px * 1.2 + 10, cy + 1); x.restore(); }
  // casilla normal: nombre corto arriba, «⏱ qualy › 🏁 carrera» en grande y la VR debajo
  function slimCell(g, r, i, a, y, cw, h, st) { const x = g.x, cx = a + cw / 2, hv = hasVR(g, r), any = g.vr && g.D.rounds.some(z => z.best != null), pod = r.r != null && r.r <= 3; x.save(); x.textBaseline = 'middle'; x.textAlign = 'center';
    let lb = r.label; x.font = `${st.w} ${Math.round(Math.min(23, h * 0.17) * st.k)}px ${st.fam}`; if (x.measureText(lb).width > cw - 24) lb = shortL(r, i); x.fillStyle = st.dim; x.fillText(lb, cx, y + h * (any ? 0.17 : 0.22));
    const big = Math.min(h * (any ? 0.37 : 0.46), cw * 0.25, 64) * st.k, sm = big * 0.62, my = y + h * (any ? 0.5 : 0.63), hq = r.q != null, qt = hq ? String(r.q) : '', pt = P(r.r), fB = `${st.w} ${Math.round(big)}px ${st.fam}`, fS = `${st.w} ${Math.round(sm)}px ${st.fam}`;
    x.font = fS; const wq = x.measureText(qt).width, wa = sm * 0.95; x.font = fB; const wp = x.measureText(pt).width, is = sm * 0.82, fs = big * 0.72, tot = (hq ? is + 6 + wq + wa : 0) + fs + 8 + wp; let px = cx - tot / 2; x.textAlign = 'left';
    if (hq) { ico(x, 'watch', px + is / 2, my, is, st.dim); px += is + 6; x.font = fS; x.fillStyle = st.ink; x.fillText(qt, px, my + 1); px += wq; x.fillStyle = st.acc; x.fillText('›', px + wa * 0.3, my); px += wa; } flag(x, px + fs / 2, my, fs, st.ink, st.flag2); px += fs + 8;
    x.font = fB; const col = st.medal && pod ? pcol(r.r) : st.ink; x.fillStyle = col; if (st.glow) sh(x, 18, st.medal && pod ? col : st.glow); x.fillText(pt, px, my + 2); nosh(x);
    if (hv) vrT(g, r, cx, y + h * 0.84, Math.min(23, h * 0.165) * st.k, st.fam, st.w, 'c', st.ink, st.fl);
    x.restore(); }
  // casilla de marcador: cuadro con la posición de carrera y, al lado, nombre, qualy y VR
  function slimBox(g, r, i, a, y, cw, h, st) { const x = g.x, hv = hasVR(g, r), pod = r.r != null && r.r <= 3, bx = Math.min(h, cw * 0.4), tx = a + bx + 14, tw = cw - bx - 24; x.save(); x.textBaseline = 'middle';
    rr(x, a, y, cw, h, 12); x.fillStyle = 'rgba(8,10,16,.84)'; x.fill(); x.save(); rr(x, a, y, cw, h, 12); x.clip(); x.fillStyle = pod ? pcol(r.r) : 'rgba(255,255,255,.16)'; x.fillRect(a, y, bx, h); x.restore();
    const t = r.r == null ? '–' : String(r.r); x.textAlign = 'center'; x.font = `${st.w} ${Math.round(bx * (t.length > 1 ? 0.56 : 0.74))}px ${st.fam}`; x.fillStyle = pod ? '#0a0c10' : '#fff'; x.fillText(t, a + bx / 2, y + h / 2 + 3); x.textAlign = 'left';
    let lb = r.label; const lp = Math.min(26, h * 0.24); x.font = `${st.w} ${Math.round(lp)}px ${st.fam}`; if (x.measureText(lb).width > tw) lb = shortL(r, i); x.fillStyle = '#fff'; x.fillText(lb, tx, y + h * (hv ? 0.22 : 0.32));
    const qp = Math.min(24, h * 0.22), qt = (tw > 150 ? 'QUALY ' : 'Q ') + P(r.q); x.font = `${st.w} ${Math.round(qp)}px ${st.fam}`; if (r.q != null) { ico(x, 'watch', tx + qp * 0.45, y + h * (hv ? 0.5 : 0.68), qp * 0.9, st.acc); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(qt, tx + qp * 1.1, y + h * (hv ? 0.5 : 0.68) + 1); }
    if (hv) vrT(g, r, tx, y + h * 0.79, Math.min(qp, tw * 0.15), st.fam, st.w, 'l');
    x.restore(); }

  // F1 · Franja: dos franjas oscuras con un filo de color
  function sFranja(g) { const { x, H, acc } = g, L = slimLayout(g), hT = 78, st = ST(FB, 700, { acc }), yb = g.B - L.hB;
    x.fillStyle = 'rgba(8,10,16,.88)'; x.fillRect(0, 0, W, g.T + hT); x.fillRect(0, yb, W, H - yb); x.fillStyle = acc; x.fillRect(0, g.T + hT, W, 5); x.fillRect(0, yb - 5, W, 5);
    slimHead(g, 36, W - 72, g.T + hT / 2, st);
    slimEach(g, L, 24, W - 48, yb, (r, i, a, y, cw, h, c) => { if (c) { x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(a, y + 20, 2, h - 40); } slimCell(g, r, i, a, y, cw, h, st); }); }
  // F2 · Franja de color: las franjas, del color elegido
  function sColor(g) { const { x, H, acc } = g, ink = inkOn(acc), L = slimLayout(g), hT = 78, dimc = ink === '#ffffff' ? 'rgba(255,255,255,.8)' : 'rgba(10,12,16,.72)', st = ST(FTK, 700, { ink, dim: dimc, acc: ink, flag2: acc, medal: false, fl: ink }), yb = g.B - L.hB;
    x.fillStyle = acc; x.fillRect(0, 0, W, g.T + hT); x.fillRect(0, yb, W, H - yb); x.fillStyle = ink; x.fillRect(0, g.T + hT - 5, W, 5); x.fillRect(0, yb, W, 5);
    slimHead(g, 36, W - 72, g.T + hT / 2 - 3, st);
    slimEach(g, L, 24, W - 48, yb + 4, (r, i, a, y, cw, h, c) => { if (c) { x.fillStyle = dimc; x.fillRect(a, y + 20, 2, h - 40); } if (r.r === 1) ico(x, 'crown', a + cw - 30, y + 26, 28, ink); slimCell(g, r, i, a, y, cw, h, st); }); }
  // F3 · Cristal: dos píldoras de cristal flotando
  function sCristal(g) { const { x, acc } = g, L = slimLayout(g), hT = 72, st = ST(FO, 700, { acc }), yt = g.T + 14, yb = g.B - L.hB - 18;
    const glass = (a, b, w, h, r) => { sh(x, 30, 'rgba(0,0,0,.4)', 8); rr(x, a, b, w, h, r); x.fillStyle = 'rgba(14,18,28,.66)'; x.fill(); nosh(x); x.strokeStyle = 'rgba(255,255,255,.26)'; x.lineWidth = 2; x.stroke(); };
    glass(24, yt, W - 48, hT, 36); slimHead(g, 50, W - 100, yt + hT / 2, st); glass(24, yb, W - 48, L.hB, 30);
    slimEach(g, L, 34, W - 68, yb, (r, i, a, y, cw, h, c) => { if (c) { x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(a, y + 22, 2, h - 44); } slimCell(g, r, i, a, y, cw, h, st); }); }
  // F4 · Ticker: barra de noticias de la tele
  function sTicker(g) { const { x, H, D, acc } = g, ink = inkOn(acc), L = slimLayout(g, 104, 132), st = ST(FC, 700, { acc }), yb = g.B - L.hB, tagW = 150, yt = g.T + 16;
    // arriba: etiquetas (cada una, solo si tiene dato)
    x.textBaseline = 'middle'; const full = D.circuit.toUpperCase(), dW = D.dateShort ? 120 : 0; let fw = 0; if (dW) { font(x, 700, fit(x, D.dateShort, 700, FC, 26, 14, 104), FC); x.fillStyle = acc; x.fillRect(0, yt, dW, 56); x.fillStyle = ink; x.textAlign = 'center'; x.fillText(D.dateShort, 60, yt + 30); x.textAlign = 'left'; }
    if (full) { font(x, 700, fit(x, full, 700, FC, 30, 16, 560), FC); fw = x.measureText(full).width; x.fillStyle = 'rgba(8,10,16,.88)'; x.fillRect(dW, yt, fw + 40, 56); x.fillStyle = '#fff'; x.fillText(full, dW + 20, yt + 30); }
    const nm = NM(D); if (nm) { font(x, 700, fit(x, nm, 700, FC, 26, 15, W - fw - dW - 100), FC); const nw = x.measureText(nm).width; x.fillStyle = 'rgba(8,10,16,.88)'; x.fillRect(W - nw - 36, yt, nw + 36, 56); x.fillStyle = '#fff'; x.fillText(nm, W - nw - 18, yt + 30); }
    // abajo: barra con etiqueta
    x.fillStyle = 'rgba(8,10,16,.9)'; x.fillRect(0, yb, W, H - yb); x.fillStyle = acc; x.fillRect(0, yb, tagW, L.hB); x.fillRect(tagW, yb, W - tagW, 4); const tk = L.hB < 125 ? 0.8 : 1, wd = D.title.split(' '), tl = wd.length > 1 ? [wd.slice(0, Math.ceil(wd.length / 2)).join(' '), wd.slice(Math.ceil(wd.length / 2)).join(' ')] : D.title ? [D.title] : []; flag(x, tagW / 2, yb + L.hB / 2 - (tl.length ? 30 * tk : 0), (tl.length ? 40 : 56) * tk, ink, acc); x.fillStyle = ink; x.textAlign = 'center'; tl.forEach((t, i) => { font(x, 700, fit(x, t, 700, FC, 28 * tk, 13, tagW - 16), FC); x.fillText(t, tagW / 2, yb + L.hB / 2 + (tl.length > 1 ? 8 + i * 28 : 22) * tk); }); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    slimEach(g, L, tagW + 6, W - tagW - 12, yb + 2, (r, i, a, y, cw, h, c) => { if (c) { x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(a, y + 18, 2, h - 36); } slimCell(g, r, i, a, y, cw, h, st); }); }
  // F5 · Cuadros: franjas con el filo a cuadros
  function sCuadros(g) { const { x, H, acc } = g, L = slimLayout(g), hT = 74, st = ST(FM, 400, { acc, k: 0.8 }), yb = g.B - L.hB;
    x.fillStyle = 'rgba(8,10,16,.9)'; x.fillRect(0, 0, W, g.T + hT); x.fillRect(0, yb, W, H - yb); checks(x, 0, g.T + hT, W, 22, 2, '#fff', '#0a0c10'); checks(x, 0, yb - 22, W, 22, 2, '#0a0c10', '#fff');
    slimHead(g, 36, W - 72, g.T + hT / 2, st);
    slimEach(g, L, 24, W - 48, yb, (r, i, a, y, cw, h) => slimCell(g, r, i, a, y, cw, h, st)); }
  // F6 · Esquinas: sin franjas; textos en las esquinas y una ficha por manga
  function sEsquinas(g) { const { x, H, D, acc } = g, L = slimLayout(g), st = ST(FR, 700, { acc, k: 1.06 }), yb = g.B - L.hB - 16, yt = g.T + 22; L.maxCw = 460;
    scrim(g, 0, g.T + 200, 0.6, 0); scrim(g, yb - 150, H, 0, 0.62);
    x.fillStyle = acc; x.fillRect(36, yt, 8, 70); const cn = D.circuit.toUpperCase(); font(x, 700, fit(x, cn, 700, FR, 42, 22, 620), FR); x.fillStyle = '#fff'; sh(x, 12); x.fillText(cn, 60, yt + 32); font(x, 600, 28, FR); x.fillStyle = 'rgba(255,255,255,.85)'; trkFit(x, J('  ·  ', D.title, D.date), 60, yt + 68, 2, 'l', 600, FR, 28, 640);
    x.textAlign = 'right'; const nm = D.name.toUpperCase(); font(x, 700, fit(x, nm, 700, FR, 34, 18, 330), FR); x.fillStyle = '#fff'; x.fillText(nm, W - 36, yt + 32); if (D.at) { font(x, 600, 26, FR); x.fillStyle = acc; x.fillText(D.at, W - 36, yt + 66); } x.textAlign = 'left'; nosh(x);
    slimEach(g, L, 24, W - 48, yb, (r, i, a, y, cw, h) => { const pod = r.r != null && r.r <= 3; rr(x, a + 7, y + 6, cw - 14, h - 12, 16); x.fillStyle = 'rgba(10,13,22,.74)'; x.fill(); x.save(); rr(x, a + 7, y + 6, cw - 14, h - 12, 16); x.clip(); x.fillStyle = pod ? pcol(r.r) : 'rgba(255,255,255,.35)'; x.fillRect(a, y + 6, cw, 6); x.restore(); slimCell(g, r, i, a, y + 6, cw, h - 8, st); }); }
  // F7 · Diagonal: franjas inclinadas, con velocidad
  function sDiagonal(g) { const { x, H, D, acc } = g, ink = inkOn(acc), L = slimLayout(g), st = ST(FE, 'italic 800', { acc, k: 0.94 }), yb = g.B - L.hB, yt = g.T + 14, hT = 62, sk = 26;
    const para = (a, b, w, h, col) => { x.beginPath(); x.moveTo(a + sk, b); x.lineTo(a + w + sk, b); x.lineTo(a + w, b + h); x.lineTo(a, b + h); x.closePath(); x.fillStyle = col; x.fill(); };
    x.textBaseline = 'middle'; const cn = D.circuit.toUpperCase(); let cw0 = -78, dw = 0; if (cn) { x.font = `italic 800 ${fit(x, cn, 'italic 800', FE, 34, 18, 520)}px ${FE}`; cw0 = x.measureText(cn).width; para(-40, yt, cw0 + 110, hT, acc); x.fillStyle = ink; x.fillText(cn, 36, yt + hT / 2 + 2); }
    if (D.dateShort) { x.font = `italic 800 ${fit(x, D.dateShort, 'italic 800', FE, 28, 15, 260)}px ${FE}`; dw = x.measureText(D.dateShort).width; para(cw0 + 78, yt, dw + 50, hT, 'rgba(8,10,16,.9)'); x.fillStyle = '#fff'; x.fillText(D.dateShort, cw0 + 78 + 36, yt + hT / 2 + 2); }
    const nm = NM(D); if (nm) { x.font = `italic 800 ${fit(x, nm, 'italic 800', FE, 28, 15, W - cw0 - dw - 260)}px ${FE}`; const nw = x.measureText(nm).width; para(W - nw - 70, yt, nw + 120, hT, 'rgba(8,10,16,.9)'); x.fillStyle = '#fff'; x.fillText(nm, W - nw - 30, yt + hT / 2 + 2); } x.textBaseline = 'alphabetic';
    x.fillStyle = 'rgba(8,10,16,.9)'; x.fillRect(0, g.B, W, H - g.B);
    slimEach(g, L, 0, W, yb, (r, i, a, y, cw, h) => { const win = r.r === 1; para(a - sk / 2 + 3, y + 3, cw - 6, h - 6, i % 2 ? 'rgba(8,10,16,.9)' : 'rgba(26,30,42,.9)'); x.save(); x.beginPath(); x.moveTo(a - sk / 2 + 3 + sk, y + 3); x.lineTo(a - sk / 2 + cw - 3 + sk, y + 3); x.lineTo(a - sk / 2 + cw - 3 + sk - 2, y + 10); x.lineTo(a - sk / 2 + 3 + sk - 2, y + 10); x.closePath(); x.fillStyle = win ? GOLD : acc; x.globalAlpha = win ? 1 : 0.9; x.fill(); x.restore(); slimCell(g, r, i, a, y + 6, cw, h - 8, st); }); }
  // F8 · Neón fino: franjas oscuras con líneas de neón
  function sNeonF(g) { const { x, H, acc } = g, L = slimLayout(g), hT = 76, st = ST(FA, 400, { acc, k: 0.8, glow: acc }), yb = g.B - L.hB;
    x.fillStyle = 'rgba(5,7,13,.8)'; x.fillRect(0, 0, W, g.T + hT); x.fillRect(0, yb, W, H - yb);
    const line = y => { x.save(); x.strokeStyle = acc; x.shadowColor = acc; x.lineWidth = 4; x.shadowBlur = 26; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); x.shadowBlur = 10; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 1.4; x.shadowBlur = 0; x.stroke(); x.restore(); };
    line(g.T + hT); line(yb); slimHead(g, 36, W - 72, g.T + hT / 2, st);
    slimEach(g, L, 24, W - 48, yb + 4, (r, i, a, y, cw, h) => slimCell(g, r, i, a, y, cw, h - 4, st)); }
  // F9 · Marcador: marcador de la tele, con la posición en un cuadro
  function sMarcador(g) { const { x, D, acc } = g, ink = inkOn(acc), n = D.rounds.length, hv = g.vr && D.rounds.some(r => r.best != null), per = n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / per), rh = hv ? 118 : 100, L = { n, per, rows, rh, hB: rows * rh, maxCw: 460 }, st = ST(FTK, 700, { acc }), yb = g.B - L.hB - 14, yt = g.T + 16, hT = 64;
    x.textBaseline = 'middle'; const cn = J('  ·  ', D.circuit.toUpperCase(), D.dateShort); font(x, 700, fit(x, cn, 700, FTK, 32, 16, 520), FTK); const cw0 = x.measureText(cn).width, bw0 = hT + (cn ? cw0 + 36 : 0); sh(x, 20, 'rgba(0,0,0,.4)', 6); rr(x, 24, yt, bw0, hT, 12); x.fillStyle = 'rgba(8,10,16,.86)'; x.fill(); nosh(x); x.save(); rr(x, 24, yt, bw0, hT, 12); x.clip(); x.fillStyle = acc; x.fillRect(24, yt, hT, hT); x.restore(); flag(x, 24 + hT / 2, yt + hT / 2, 40, ink, acc); x.fillStyle = '#fff'; x.fillText(cn, 24 + hT + 18, yt + hT / 2 + 2);
    const nm = NM(D); if (nm) { font(x, 700, fit(x, nm, 700, FTK, 28, 15, W - cw0 - 250), FTK); const nw = x.measureText(nm).width; rr(x, W - 24 - nw - 78, yt, nw + 78, hT, 12); x.fillStyle = 'rgba(8,10,16,.86)'; x.fill(); ico(x, 'helmet', W - 24 - nw - 50, yt + hT / 2, 32, acc); x.fillStyle = '#fff'; x.fillText(nm, W - 24 - nw - 18, yt + hT / 2 + 2); } x.textBaseline = 'alphabetic';
    slimEach(g, L, 18, W - 36, yb, (r, i, a, y, cw, h) => slimBox(g, r, i, a + 6, y + 5, cw - 12, h - 10, st)); }
  // F10 · Línea: solo letras y dos líneas finas
  function sLinea(g) { const { x, H, acc } = g, L = slimLayout(g, 108, 140), hT = 70, st = ST(FR, 700, { acc, k: 1.1 }), yb = g.B - L.hB;
    scrim(g, 0, g.T + hT + 120, 0.62, 0); scrim(g, yb - 130, H, 0, 0.7);
    x.save(); sh(x, 10, 'rgba(0,0,0,.7)'); slimHead(g, 40, W - 80, g.T + hT / 2 + 4, st); x.restore(); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(40, g.T + hT, W - 80, 2); x.fillRect(40, yb, W - 80, 2); x.fillStyle = acc; x.fillRect(40, g.T + hT - 1, 90, 4); x.fillRect(40, yb - 1, 90, 4);
    slimEach(g, L, 30, W - 60, yb + 2, (r, i, a, y, cw, h, c) => { if (c) { x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(a, y + 26, 1.5, h - 52); } x.save(); sh(x, 8, 'rgba(0,0,0,.6)'); slimCell(g, r, i, a, y, cw, h, st); x.restore(); }); }

  const DESIGNS = [['parrilla', 'Parrilla', dParrilla], ['torre', 'Torre TV', dTorre], ['laurel', 'Laurel', dLaurel], ['tarjetas', 'Tarjetas', dTarjetas], ['dorsal', 'Dorsales', dDorsal], ['cintas', 'Cintas', dCintas],
    ['neon', 'Neón', dNeon], ['pase', 'Pase de paddock', dPase], ['minimo', 'Mínimo', dMinimo], ['portada', 'Portada', dPortada], ['meta', 'Línea de meta', dMeta], ['remontada', 'Remontada', dRemontada],
    ['f-franja', 'Franja', sFranja, 1], ['f-color', 'Franja de color', sColor, 1], ['f-cristal', 'Cristal', sCristal, 1], ['f-ticker', 'Ticker', sTicker, 1], ['f-cuadros', 'Cuadros', sCuadros, 1],
    ['f-esquinas', 'Esquinas', sEsquinas, 1], ['f-diagonal', 'Diagonal', sDiagonal, 1], ['f-neon', 'Neón fino', sNeonF, 1], ['f-marcador', 'Marcador', sMarcador, 1], ['f-linea', 'Línea', sLinea, 1]];

  // dibuja un diseño entero en un lienzo. o: {design, format, acc, photo, px, py, zoom, dark, transparent, scale}
  function draw(cv, D, o) {
    const F = FORMATS[o.format] || FORMATS.story, sc = o.scale || 1; cv.width = Math.round(W * sc); cv.height = Math.round(F.h * sc);
    const x = cv.getContext('2d'); x.setTransform(sc, 0, 0, sc, 0, 0); x.clearRect(0, 0, W, F.h); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    const d = DESIGNS.find(d => d[0] === o.design) || DESIGNS[0], edge = d[3] && (o.format !== 'story' || !o.safe); // las finas van pegadas al borde; en historia se puede pedir que lo escrito quede dentro de la zona que Instagram no tapa
    const g = { x, H: F.h, T: edge ? 0 : F.top, B: edge ? F.h - 8 : F.h - F.bot, D, acc: o.acc || ACCS[0][0], vr: o.vr !== false };
    drawBase(g, o);
    if (D.rounds.length) { x.save(); try { d[2](g); } catch (e) { console.error('insta', d[0], e); } x.restore(); }
    return cv;
  }

  // ================= PANTALLA =================
  const CSS = `.ig .igrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}.ig .igt{border:2px solid var(--line);border-radius:12px;overflow:hidden;cursor:pointer;background:#000;position:relative;padding:0}.ig .igt.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}.ig .igt canvas{display:block;width:100%;height:auto}.ig .igt span{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 5px;font-size:11px;font-weight:600;color:#fff;text-align:center;background:linear-gradient(transparent,rgba(0,0,0,.85))}
.ig .igmain{display:grid;grid-template-columns:minmax(0,400px) minmax(0,1fr);gap:16px;align-items:start}@media(max-width:820px){.ig .igmain{grid-template-columns:1fr}}.ig .igprev{position:relative;border-radius:14px;overflow:hidden;background:repeating-conic-gradient(#2a2e38 0 25%,#1c1f27 0 50%) 0 0/24px 24px;touch-action:none;cursor:grab}.ig .igprev canvas{display:block;width:100%;height:auto}
.ig .igtab{width:100%;border-collapse:collapse}.ig .igtab td,.ig .igtab th{padding:4px 4px;font-size:13px;text-align:left}.ig .igtab input[type=text],.ig .igtab input[type=number]{width:100%;box-sizing:border-box;background:var(--deep);border:1px solid var(--line);border-radius:7px;color:var(--text);padding:7px 8px;font-size:15px}.ig .igtab input[type=number]{width:62px;text-align:center}
.ig .sw{width:30px;height:30px;border-radius:50%;border:2px solid var(--line);cursor:pointer;padding:0}.ig .sw.on{box-shadow:0 0 0 3px var(--text)}.ig .igf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.ig .igf>b{font-size:13px;min-width:74px}.ig input[type=range]{flex:1;min-width:120px;accent-color:var(--accent)}  .ig .igsw label{display:flex;align-items:center;gap:8px;min-width:108px;cursor:pointer}.ig .igsw label b{font-size:13px}.ig .igsw input[type=checkbox]{width:20px;height:20px;accent-color:var(--accent)}.ig .igin{background:var(--deep);border:1px solid var(--line);border-radius:7px;color:var(--text);padding:7px 8px;font-size:15px;min-width:0;flex:1}
.ig .igres img{max-width:100%;max-height:70vh;border-radius:12px;display:block;margin:10px auto;background:repeating-conic-gradient(#2a2e38 0 25%,#1c1f27 0 50%) 0 0/24px 24px}`;
  const S = { day: null, who: null, design: 'parrilla', format: 'story', acc: ACCS[0][0], photo: null, px: 0, py: 0, zoom: 1, dark: 0.1, vr: true, safe: false, show: { title: true, circ: true, date: true, name: true, at: true, heads: true, q: true }, title: '', circ: {}, dateTxt: {}, headTxt: {}, ed: {}, fontsOk: false, res: null };
  // «URBINA RAFA» o «rafa urbina» → tal cual, en mayúsculas limpias
  const nice = n => String(n || '').replace(/\s+/g, ' ').trim();
  let cssDone = false, ctx = null, host = null, raf = 0;

  function loadPhoto(file) { return new Promise(ok => { const url = URL.createObjectURL(file), im = new Image(); im.onload = () => { const m = Math.max(im.width, im.height), sc = m > 2400 ? 2400 / m : 1, c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c); }; im.onerror = () => { URL.revokeObjectURL(url); ok(null); }; im.src = url; }); }
  const dOpts = extra => Object.assign({ design: S.design, format: S.format, acc: S.acc, photo: S.photo, px: S.px, py: S.py, zoom: S.zoom, dark: S.dark, vr: S.vr, safe: S.safe }, extra || {});

  function render(el, c) {
    ctx = c; host = el; if (!cssDone) { document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>'); cssDone = true; }
    el.classList.add('ig');
    if (!S.loaded) { const sv = c.store.get('insta', {}); if (sv.show) Object.assign(S.show, sv.show); ['design', 'format', 'acc', 'at', 'dname', 'vr', 'safe', 'title', 'circ'].forEach(k => { if (sv[k] != null) S[k] = sv[k]; }); S.ed = c.store.get('instaEd', {}); S.loaded = true; }
    if (!S.fontsOk && document.fonts && document.fonts.load) { S.fontsOk = true; Promise.all(FONTLOAD.map(f => document.fonts.load(f).catch(() => 0))).then(() => paint()); }
    const ses = c.sessions, nameOf = t => c.canon(t.driver || ''), has = (s, w) => (s.stints || []).some(t => nameOf(t) === w);
    const days = [...new Set(ses.map(s => s.date))].sort().reverse();
    if (!days.length) { el.innerHTML = `<div class="card empty">Todavía no hay sesiones grabadas en ${c.esc(c.circuit)}. Elige otro circuito arriba.</div>`; return; }
    const mine = [].concat(c.store.get('instaYo', []) || [], c.store.get('anaYo', null) || []).map(n => c.canon(n)); // nombres con los que ha salido el piloto (en cada circuito lo apuntan distinto)
    if (!S.day || !days.includes(S.day) || S.slug !== c.slug) { S.slug = c.slug; S.who = null; S.day = days.find(d => ses.some(s => s.date === d && mine.some(m => has(s, m)))) || days[0]; }
    const dayS = ses.filter(s => s.date === S.day), names = [...new Set(dayS.flatMap(s => (s.stints || []).map(nameOf)))].filter(Boolean).sort((a, b) => a.localeCompare(b));
    if (!S.who || !names.includes(S.who)) S.who = mine.find(m => names.includes(m)) || names[0];
    const key = c.slug + '|' + S.day + '|' + S.who, auto = autoRounds(dayS, S.who, c.canon), rounds = S.ed[key] || auto; S.key = key; S.rounds = rounds; S.auto = auto;
    const dd = S.day.split('-');
    const sel = (id, val, opt) => `<select id="${id}" class="igin" style="flex:0 1 auto">${opt.map(o => `<option value="${c.esc(o[0])}" ${o[0] === val ? 'selected' : ''}>${c.esc(o[1])}</option>`).join('')}</select>`;
    el.innerHTML = `<div class="card">
      <h3 style="margin:0 0 4px">📱 Montajes para Instagram</h3>
      <div class="mini" style="white-space:normal;margin-bottom:10px">Tus resultados del día (clasificación y carrera de cada manga) como rótulo encima de tu foto. Elige el día, comprueba los datos, sube una foto y escoge entre 22 diseños. La foto no sale de tu móvil: el montaje se hace aquí mismo.</div>
      <div class="row" style="margin-bottom:8px"><b style="font-size:13px">${c.esc(c.circuit)} · Día:</b>${days.slice(0, 20).map(d => `<span class="chipd ${d === S.day ? 'on' : ''}" data-d="${d}">${c.fmtD(d)}</span>`).join('')}</div>
      <div class="igf"><b>Piloto:</b>${sel('igWho', S.who, names.map(n => [n, n]))}</div>
    </div>
    <div class="card"><h3 style="margin:0 0 4px">1 · Tus resultados</h3>
      <div class="mini" style="white-space:normal;margin-bottom:6px">Salen solos de las sesiones grabadas: cada carrera con la clasificación de justo antes. VR es tu vuelta rápida de esa carrera. Puedes corregir cualquier dato a mano, quitar una manga o añadir otra.</div>
      <div style="overflow-x:auto"><table class="igtab"><tr><th></th><th>Nombre de la manga</th><th>Qualy</th><th>Carrera</th><th>VR</th><th></th></tr>
      ${rounds.map((r, i) => `<tr><td><input type="checkbox" data-on="${i}" ${r.on !== false ? 'checked' : ''} title="Que salga en la imagen"></td><td><input type="text" data-l="${i}" value="${c.esc(r.label)}"></td><td><input type="number" min="1" inputmode="numeric" data-q="${i}" value="${r.q ?? ''}"></td><td><input type="number" min="1" inputmode="numeric" data-r="${i}" value="${r.r ?? ''}"></td><td><input type="text" inputmode="decimal" data-b="${i}" value="${r.best != null ? fmtLap(r.best) : ''}" style="width:86px;text-align:center" title="Vuelta rápida de la carrera"></td><td><button class="btn ghost" data-del="${i}" title="Quitar esta manga" style="padding:6px 10px">✕</button></td></tr>`).join('')}
      </table></div>
      ${rounds.length ? '' : `<div class="empty" style="white-space:normal">${c.esc(S.who || 'Este piloto')} no tiene carreras grabadas este día. Puedes escribirlas a mano con «Añadir manga».</div>`}
      <div class="row" style="margin-top:8px"><button class="btn ghost" id="igAdd">＋ Añadir manga</button>${S.ed[key] ? '<button class="btn ghost" id="igAuto">↺ Volver a los datos grabados</button>' : ''}</div>
    </div>
    <div class="card"><h3 style="margin:0 0 4px">2 · Qué sale en la imagen</h3>
      <div class="mini" style="white-space:normal;margin-bottom:8px">Marca lo que quieres que salga y desmarca lo que no. Los textos se pueden cambiar: escribe encima. Para quitar un dato de una sola manga (su qualy o su VR), deja vacía su casilla en la tabla de arriba.</div>
      ${[['title', 'Título', S.title || 'RACE DAY', 'RACE DAY'], ['circ', 'Circuito', S.circ[c.slug] || c.circuit, c.circuit], ['date', 'Fecha', S.dateTxt[S.day] || autoDate(), autoDate()], ['name', 'Piloto', S.dname || nice(S.who), nice(S.who)], ['at', 'Tu @', S.at || '', '@tuusuario'], ['heads', 'Titular', S.headTxt[key] || '', heads(statsOf(rounds.filter(r => r.on !== false))).join(' · ')]].map(([k, lab, val, ph]) => `<div class="igf igsw"><label><input type="checkbox" data-sw="${k}" ${S.show[k] ? 'checked' : ''}><b>${lab}</b></label><input class="igin" type="text" data-tx="${k}" value="${c.esc(val)}" placeholder="${c.esc(ph)}"></div>`).join('')}
      <div class="igf igsw"><label><input type="checkbox" data-sw="q" ${S.show.q ? 'checked' : ''}><b>Posición de qualy</b></label></div>
      <div class="igf igsw"><label><input type="checkbox" id="igVr" ${S.vr ? 'checked' : ''}><b>Vueltas rápidas (VR)</b></label><span class="mini" style="white-space:normal">En morado y con un rayo, la que fue la vuelta rápida de toda la carrera.</span></div>
      <div class="mini" style="white-space:normal;margin-top:4px">El titular (victorias, podios, poles…) sale solo en algunos diseños grandes; si lo dejas vacío se escribe solo. La posición de carrera sale siempre que la manga esté marcada.</div>
    </div>
    <div class="card"><h3 style="margin:0 0 4px">3 · Foto y diseño</h3>
      <div class="igmain"><div>
        <div class="igprev" id="igPrev"><canvas id="igCv"></canvas></div>
        <div class="mini" style="white-space:normal;margin-top:6px">${S.photo ? 'Arrastra la foto con el dedo para encuadrarla.' : 'Sin foto se ve un fondo de muestra. El rótulo se puede guardar también suelto, con fondo transparente.'}</div>
      </div><div>
        <div class="row"><label class="btn" style="cursor:pointer">📷 ${S.photo ? 'Cambiar foto' : 'Elegir foto'}<input type="file" id="igFile" accept="image/*" hidden></label>${S.photo ? '<button class="btn ghost" id="igNoPhoto">Quitar foto</button>' : ''}</div>
        ${S.photo ? `<div class="igf"><b>Acercar:</b><input type="range" id="igZoom" min="1" max="3" step="0.01" value="${S.zoom}"></div><div class="igf"><b>Oscurecer:</b><input type="range" id="igDark" min="0" max="0.7" step="0.01" value="${S.dark}"></div>` : ''}
        <div class="igf"><b>Formato:</b><span class="seg" id="igFmt">${Object.entries(FORMATS).map(([k, f]) => `<button data-v="${k}" class="${k === S.format ? 'on' : ''}">${f.name}</button>`).join('')}</span></div>
        ${S.format === 'story' ? `<label class="mini" style="display:block;white-space:normal;margin:2px 0 8px"><input type="checkbox" id="igSafe" ${S.safe ? 'checked' : ''}> En los diseños finos, dejar libre la zona que tapan los botones de Instagram en las historias (tu nombre arriba y la barra de responder abajo). Sin marcar, van pegados al borde del todo.</label>` : ''}
        <div class="igf"><b>Color:</b>${ACCS.map(a => `<button class="sw ${a[0] === S.acc ? 'on' : ''}" data-acc="${a[0]}" title="${a[1]}" style="background:${a[0]}"></button>`).join('')}</div>
        ${[['Finos: una franja arriba y otra abajo, casi todo foto', 1], ['Grandes: el rótulo ocupa más', 0]].map(([t, f]) => { const l = DESIGNS.filter(d => !!d[3] === !!f); return `<div style="margin:12px 0 6px"><b style="font-size:13px">${t} (${l.length}):</b></div>
        <div class="igrid">${l.map(d => `<button class="igt ${d[0] === S.design ? 'on' : ''}" data-ds="${d[0]}"><canvas></canvas><span>${d[1]}</span></button>`).join('')}</div>`; }).join('')}
      </div></div>
    </div>
    <div class="card"><h3 style="margin:0 0 4px">4 · Guardar</h3>
      <div class="row"><button class="btn" id="igSave" ${S.photo ? '' : 'disabled'}>⬇️ Guardar el montaje con la foto</button><button class="btn ghost" id="igOver">⬇️ Guardar solo el rótulo (fondo transparente)</button></div>
      <div class="mini" style="white-space:normal;margin-top:6px">${S.photo ? '' : 'Para el montaje completo, elige primero una foto. '}El rótulo suelto sirve para ponerlo como pegatina encima de una foto o un vídeo dentro de Instagram o de cualquier editor.</div>
      <div class="igres" id="igRes"></div>
    </div>`;
    bind(el); paint();
  }
  const save = () => { ctx.store.set('insta', { design: S.design, format: S.format, acc: S.acc, at: S.at || '', dname: S.dname || '', vr: S.vr, safe: S.safe, show: S.show, title: S.title || '', circ: S.circ }); };
  function editRounds(fn) { const rs = (S.ed[S.key] || S.auto).map(r => Object.assign({}, r)); fn(rs); S.ed[S.key] = rs; S.rounds = rs; const keys = Object.keys(S.ed); if (keys.length > 40) delete S.ed[keys[0]]; ctx.store.set('instaEd', S.ed); }
  const autoDate = () => { const dd = S.day.split('-'); return dd[2] + '.' + dd[1] + '.' + dd[0]; };
  // lo que se dibuja: solo los datos marcados, con el texto que se haya escrito a mano si lo hay
  function dataNow() { const sw = S.show, dd = S.day.split('-'), cd = (S.dateTxt[S.day] || '').trim(), rs = S.rounds.filter(r => r.on !== false && (r.q != null || r.r != null)).slice(0, 8).map(r => Object.assign({}, r, { label: String(r.label || '').toUpperCase(), q: sw.q ? r.q : null }));
    const st = statsOf(rs), ht = (S.headTxt[S.key] || '').trim(), hd = !sw.heads ? [] : ht ? ht.toUpperCase().split(/\s*[·|\n]\s*/).filter(Boolean) : heads(st);
    return { title: sw.title ? (S.title || 'RACE DAY').trim().toUpperCase() : '', name: sw.name ? (S.dname || nice(S.who)).trim() : '', at: sw.at ? (S.at || '').trim() : '', circuit: sw.circ ? (S.circ[ctx.slug] || ctx.circuit).trim() : '',
      date: !sw.date ? '' : cd || autoDate(), dateShort: !sw.date ? '' : cd || dd[2] + '.' + dd[1] + '.' + dd[0].slice(2), rounds: rs, st, heads: hd }; }
  function paint() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!host || !host.querySelector('#igCv')) return; const D = dataNow(); draw(host.querySelector('#igCv'), D, dOpts({ scale: 0.6 })); host.querySelectorAll('.igt[data-ds]').forEach(b => draw(b.querySelector('canvas'), D, dOpts({ design: b.dataset.ds, scale: 0.22 }))); }); }
  function bind(el) {
    const c = ctx, q = s => el.querySelector(s), qa = s => el.querySelectorAll(s);
    qa('[data-d]').forEach(b => b.onclick = () => { S.day = b.dataset.d; S.who = null; render(el, c); });
    q('#igWho').onchange = e => { S.who = e.target.value; const l = [S.who].concat((c.store.get('instaYo', []) || []).filter(n => n !== S.who)).slice(0, 15); c.store.set('instaYo', l); render(el, c); };
    const num = v => { const n = parseInt(v, 10); return n > 0 ? n : null; };
    qa('[data-l]').forEach(i => i.oninput = () => { editRounds(rs => rs[+i.dataset.l].label = i.value); paint(); });
    qa('[data-q]').forEach(i => i.oninput = () => { editRounds(rs => rs[+i.dataset.q].q = num(i.value)); paint(); });
    qa('[data-r]').forEach(i => i.oninput = () => { editRounds(rs => rs[+i.dataset.r].r = num(i.value)); paint(); });
    qa('[data-b]').forEach(i => i.onchange = () => { editRounds(rs => { const r = rs[+i.dataset.b], v = parseLap(i.value); if (v !== r.best) { r.best = v; r.fl = false; } }); paint(); });
    if (q('#igSafe')) q('#igSafe').onchange = e => { S.safe = e.target.checked; save(); paint(); };
    q('#igVr').onchange = e => { S.vr = e.target.checked; save(); paint(); };
    qa('[data-on]').forEach(i => i.onchange = () => { editRounds(rs => rs[+i.dataset.on].on = i.checked); paint(); });
    qa('[data-del]').forEach(b => b.onclick = () => { editRounds(rs => rs.splice(+b.dataset.del, 1)); render(el, c); });
    q('#igAdd').onclick = () => { editRounds(rs => rs.push({ label: 'CARRERA ' + (rs.length + 1), q: null, r: null, on: true })); render(el, c); };
    if (q('#igAuto')) q('#igAuto').onclick = () => { delete S.ed[S.key]; c.store.set('instaEd', S.ed); render(el, c); };
    qa('[data-sw]').forEach(b => b.onchange = () => { S.show[b.dataset.sw] = b.checked; save(); paint(); });
    qa('[data-tx]').forEach(i => i.oninput = () => { const k = i.dataset.tx, v = i.value; if (k === 'title') S.title = v; else if (k === 'circ') { if (v.trim() && v.trim() !== c.circuit) S.circ[c.slug] = v; else delete S.circ[c.slug]; } else if (k === 'date') S.dateTxt[S.day] = v; else if (k === 'name') S.dname = v; else if (k === 'at') S.at = v; else if (k === 'heads') S.headTxt[S.key] = v; save(); paint(); });
    q('#igFile').onchange = async e => { const f = e.target.files && e.target.files[0]; if (!f) return; const im = await loadPhoto(f); if (!im) { alert('No se ha podido abrir esa foto. Prueba con otra (JPG o PNG).'); return; } S.photo = im; S.px = 0; S.py = 0; S.zoom = 1; render(el, c); };
    if (q('#igNoPhoto')) q('#igNoPhoto').onclick = () => { S.photo = null; render(el, c); };
    if (q('#igZoom')) q('#igZoom').oninput = e => { S.zoom = +e.target.value; paint(); };
    if (q('#igDark')) q('#igDark').oninput = e => { S.dark = +e.target.value; paint(); };
    q('#igFmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.format = b.dataset.v; save(); render(el, c); };
    qa('[data-acc]').forEach(b => b.onclick = () => { S.acc = b.dataset.acc; save(); qa('[data-acc]').forEach(x => x.classList.toggle('on', x === b)); paint(); });
    qa('[data-ds]').forEach(b => b.onclick = () => { S.design = b.dataset.ds; save(); qa('[data-ds]').forEach(x => x.classList.toggle('on', x === b)); paint(); });
    // arrastrar la foto para encuadrarla
    const pv = q('#igPrev'); let drag = null;
    pv.onpointerdown = e => { if (!S.photo) return; drag = { x: e.clientX, y: e.clientY, px: S.px, py: S.py }; pv.setPointerCapture(e.pointerId); };
    pv.onpointermove = e => { if (!drag) return; const im = S.photo, H = FORMATS[S.format].h, k = W / pv.clientWidth, sc = Math.max(W / im.width, H / im.height) * S.zoom, mx = (im.width * sc - W) / 2, my = (im.height * sc - H) / 2; const cl = v => Math.max(-1, Math.min(1, v)); if (mx > 1) S.px = cl(drag.px + (e.clientX - drag.x) * k / mx); if (my > 1) S.py = cl(drag.py + (e.clientY - drag.y) * k / my); paint(); };
    pv.onpointerup = pv.onpointercancel = () => { drag = null; };
    q('#igSave').onclick = () => exportImg(false); q('#igOver').onclick = () => exportImg(true);
  }
  async function exportImg(transparent) {
    const box = host.querySelector('#igRes'), D = dataNow();
    if (!D.rounds.length) { box.innerHTML = '<div class="empty">No hay ninguna manga con posición para dibujar. Rellena al menos una arriba.</div>'; return; }
    box.innerHTML = '<div class="mini">Preparando la imagen…</div>';
    if (document.fonts && document.fonts.ready) { try { await Promise.all(FONTLOAD.map(f => document.fonts.load(f).catch(() => 0))); } catch (e) {} }
    const cv = draw(document.createElement('canvas'), D, transparent ? dOpts({ photo: null, transparent: true }) : dOpts());
    const blob = await new Promise(ok => cv.toBlob(ok, transparent ? 'image/png' : 'image/jpeg', 0.95));
    if (!blob) { box.innerHTML = '<div class="empty">No se ha podido crear la imagen. Prueba con una foto más pequeña.</div>'; return; }
    if (S.res) URL.revokeObjectURL(S.res); const url = S.res = URL.createObjectURL(blob);
    const fname = `raceday_${S.day}_${S.design}${transparent ? '_rotulo.png' : '.jpg'}`, file = new File([blob], fname, { type: blob.type }), canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    box.innerHTML = `<img src="${url}" alt="Montaje"><div class="row" style="justify-content:center">${canShare ? '<button class="btn" id="igShare">Compartir / guardar en Fotos</button>' : ''}<a class="btn ${canShare ? 'ghost' : ''}" href="${url}" download="${fname}">⬇️ Descargar</a></div><div class="mini" style="text-align:center;white-space:normal;margin-top:6px">En el móvil también puedes mantener el dedo sobre la imagen y elegir «Guardar en Fotos».</div>`;
    if (canShare) box.querySelector('#igShare').onclick = () => navigator.share({ files: [file] }).catch(() => {});
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  root.InstaUI = { render, draw, DESIGNS, FORMATS, autoRounds, statsOf, heads, _S: S };
})(typeof window !== 'undefined' ? window : globalThis);
