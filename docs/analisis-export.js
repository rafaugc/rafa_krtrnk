// ===== Análisis de carrera: exportar a imágenes (formato Instagram) y a PDF =====
// Dibuja unas láminas en un lienzo con la identidad KR (azules + amarillo flúor) a partir de lo que ya calcula el análisis.
// Sin librerías: el PDF se monta aquí mismo con las láminas en JPEG.
(function (root) {
  const Y = '#e8ff00', TXT = '#f3f5fa', MUTE = '#9aa6bd', DIM = '#66728a', GOOD = '#3ddc84', BAD = '#ff6b6b', PANEL = 'rgba(255,255,255,.06)', LINE = 'rgba(255,255,255,.13)';
  const RIV = ['#338ced', '#e76624', '#00a888', '#d28e05'];
  const FB = '"Barlow Condensed","Arial Narrow",Arial,sans-serif', FI = 'Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif', FM = '"JetBrains Mono",ui-monospace,Menlo,monospace';
  const W = 1080, CH = 1350, P = 64;
  const FORMATS = { post: { h: 1350, name: 'Publicación 4:5' }, story: { h: 1920, name: 'Historia 9:16' }, square: { h: 1080, name: 'Cuadrado 1:1' } };
  const strip = h => String(h == null ? '' : h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  let LOGO = null;
  const SHORT = { 'Velocidad a una vuelta': 'A una vuelta', 'Regularidad y errores': 'Regularidad', 'Evolución durante la carrera': 'Evolución', 'Posición y tráfico': 'Posición' };

  // ---------- utilidades de dibujo ----------
  const font = (x, w, px, fam) => { x.font = `${w} ${px}px ${fam}`; };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function panel(x, a, b, w, h, r, fill) { rr(x, a, b, w, h, r == null ? 22 : r); x.fillStyle = fill || PANEL; x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.5; x.stroke(); }
  function wrap(x, text, maxW) { const out = []; let line = ''; String(text).split(' ').forEach(wd => { const t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; }); if (line) out.push(line); return out; }
  function clip(x, text, maxW) { text = String(text); if (x.measureText(text).width <= maxW) return text; while (text.length > 2 && x.measureText(text + '…').width > maxW) text = text.slice(0, -1); return text.trimEnd() + '…'; }
  function fit(x, text, w, fam, max, min, maxW) { let px = max; do { font(x, w, px, fam); if (x.measureText(text).width <= maxW) break; px -= 4; } while (px > min); return px; }
  // párrafo con salto de línea; devuelve la y final. maxLines corta con puntos suspensivos
  function para(x, text, a, b, maxW, lh, maxLines) { let ls = wrap(x, text, maxW); if (maxLines && ls.length > maxLines) { ls = ls.slice(0, maxLines); ls[maxLines - 1] = clip(x, ls[maxLines - 1] + ' …', maxW); } ls.forEach((l, i) => x.fillText(l, a, b + i * lh)); return b + ls.length * lh; }
  const colSign = (v, inv) => v == null || Math.abs(v) < 0.005 ? TXT : (inv ? v > 0 : v < 0) ? GOOD : BAD;

  function background(x, H) {
    const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, '#050a17'); g.addColorStop(0.55, '#0a1630'); g.addColorStop(1, '#0c2152'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const r = x.createRadialGradient(W * 0.95, H * 0.05, 0, W * 0.95, H * 0.05, W * 0.9); r.addColorStop(0, 'rgba(0,150,255,.30)'); r.addColorStop(1, 'rgba(0,150,255,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H);
    const r2 = x.createRadialGradient(0, H, 0, 0, H, W * 0.8); r2.addColorStop(0, 'rgba(232,255,0,.10)'); r2.addColorStop(1, 'rgba(232,255,0,0)'); x.fillStyle = r2; x.fillRect(0, 0, W, H);
    // rayas en diagonal, como las del logo
    x.save(); x.globalAlpha = 0.9; [[W - 250, 34, Y], [W - 190, 22, Y], [W - 142, 12, '#ffffff']].forEach(([a, w, c], i) => { x.fillStyle = c; x.globalAlpha = i === 2 ? 0.5 : 0.92; x.beginPath(); x.moveTo(a + 150, 0); x.lineTo(a + 150 + w, 0); x.lineTo(a + w + 62, 150); x.lineTo(a + 62, 150); x.closePath(); x.fill(); }); x.restore();
    x.save(); x.globalAlpha = 0.05; x.strokeStyle = '#fff'; x.lineWidth = 1; for (let i = -H; i < W; i += 46) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H * 0.55, 0); x.stroke(); } x.restore();
  }
  function frame(D, H, i, n, kicker, title, draw, full) {
    if (full) return frameFull(D, H, i, n, kicker, title, draw);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.textBaseline = 'alphabetic';
    background(x, H);
    const sq = H < CH, ch = sq ? H : CH, top = Math.round((H - ch) / 2);
    x.save(); x.translate(0, top);
    // cabecera
    if (LOGO) x.drawImage(LOGO, P, 44, 232 * 0.78, 96 * 0.78); else { font(x, 700, 64, FB); x.fillStyle = Y; x.fillText('KR', P, 108); }
    font(x, 600, 24, FI); x.fillStyle = TXT; x.textAlign = 'left'; x.fillText(clip(x, D.circuit, 420), P + 210, 82);
    font(x, 400, 22, FI); x.fillStyle = MUTE; x.fillText(D.date + ' · ' + D.time, P + 210, 112);
    let y0 = 150;
    if (title) { font(x, 600, 26, FB); x.fillStyle = Y; x.fillText(kicker.toUpperCase().split('').join(' '), P, sq ? 186 : 204); const px = fit(x, title, 700, FB, sq ? 62 : 74, 40, W - 2 * P); x.fillStyle = TXT; x.fillText(title, P, sq ? 244 : 272); y0 = sq ? 268 : 300; }
    const y1 = ch - 84;
    draw(x, y0, y1, sq);
    // pie
    x.strokeStyle = LINE; x.lineWidth = 1.5; x.beginPath(); x.moveTo(P, ch - 62); x.lineTo(W - P, ch - 62); x.stroke();
    font(x, 500, 21, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText(D.foot || 'KartRank · análisis de carrera · datos de Apex Timing', P, ch - 28);
    const ds = n > 8 ? 16 : 22; for (let k = 0; k < n; k++) { x.beginPath(); x.arc(W - P - (n - 1 - k) * ds - 6, ch - 35, k === i ? 7 : (n > 8 ? 4 : 5), 0, 7); x.fillStyle = k === i ? Y : 'rgba(255,255,255,.28)'; x.fill(); }
    x.restore();
    return cv;
  }
  // lámina «a página completa»: cabecera y pie compactos y, en la historia, casi todo el alto (para que quepa una tabla entera)
  function frameFull(D, H, i, n, kicker, title, draw) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.textBaseline = 'alphabetic';
    background(x, H);
    const ch = H > CH ? H - 120 : H, top = Math.round((H - ch) / 2);
    x.save(); x.translate(0, top);
    if (LOGO) x.drawImage(LOGO, P, 26, 232 * 0.5, 96 * 0.5); else { font(x, 700, 44, FB); x.fillStyle = Y; x.fillText('KR', P, 66); }
    font(x, 600, 21, FI); x.fillStyle = TXT; x.textAlign = 'left'; x.fillText(clip(x, D.circuit, 440), P + 140, 46);
    font(x, 400, 19, FI); x.fillStyle = MUTE; x.fillText(D.date + ' · ' + D.time, P + 140, 72);
    fit(x, title, 700, FB, 50, 32, W - 2 * P); x.fillStyle = TXT; x.fillText(title, P, 136);
    const y0 = 156, y1 = ch - 48;
    draw(x, y0, y1, H < CH);
    x.strokeStyle = LINE; x.lineWidth = 1.5; x.beginPath(); x.moveTo(P, ch - 40); x.lineTo(W - P, ch - 40); x.stroke();
    font(x, 500, 18, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText(D.foot || 'KartRank', P, ch - 14);
    const ds = n > 8 ? 16 : 22; for (let k = 0; k < n; k++) { x.beginPath(); x.arc(W - P - (n - 1 - k) * ds - 6, ch - 20, k === i ? 6 : 4, 0, 7); x.fillStyle = k === i ? Y : 'rgba(255,255,255,.28)'; x.fill(); }
    x.restore();
    return cv;
  }
  function stat(x, a, b, w, h, label, value, sub, big) {
    panel(x, a, b, w, h);
    font(x, 600, 19, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText(label.toUpperCase(), a + 22, b + 36);
    const px = fit(x, value, 700, FB, Math.min(big || 62, h - (sub ? 88 : 56)), 26, w - 44); x.fillStyle = TXT; x.fillText(value, a + 22, sub ? b + h - 50 : b + h - 24);
    if (sub) { font(x, 400, 20, FI); x.fillStyle = MUTE; x.fillText(clip(x, sub, w - 44), a + 22, b + h - 20); }
  }

  // gráfica de líneas en el lienzo
  function chart(x, bx, by, bw, bh, o) {
    const ml = 78, mb = 34, xs = o.series.flatMap(s => s.pts.map(p => p[0])); if (!xs.length) return;
    const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1), X = v => bx + ml + (v - x0) / (x1 - x0) * (bw - ml - 8), Yv = v => o.invert ? by + (v - o.y0) / (o.y1 - o.y0) * (bh - mb) : by + (o.y1 - v) / (o.y1 - o.y0) * (bh - mb);
    const span = o.y1 - o.y0, st0 = span / 4, mag = Math.pow(10, Math.floor(Math.log10(st0))), q = st0 / mag, step = (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10) * mag;
    font(x, 500, 19, FM); x.textAlign = 'right';
    for (let v = Math.ceil(o.y0 / step - 1e-9) * step; v <= o.y1 + 1e-9; v += step) { x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 1; x.beginPath(); x.moveTo(bx + ml, Yv(v)); x.lineTo(bx + bw - 8, Yv(v)); x.stroke(); x.fillStyle = MUTE; x.fillText(o.yFmt(Math.round(v / step) * step), bx + ml - 10, Yv(v) + 7); }
    x.textAlign = 'center'; const xstep = Math.max(1, Math.ceil((x1 - x0) / 8 / 5) * 5); for (let v = Math.ceil(x0 / xstep) * xstep; v <= x1; v += xstep) if (v >= x0) x.fillText(String(v), X(v), by + bh - 6);
    (o.marks || []).forEach(m => { const a = X(Math.max(x0, m.x0 - 0.5)), b = X(Math.min(x1, m.x1 + 0.5)); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(a, by, Math.max(4, b - a), bh - mb); font(x, 600, 17, FI); x.fillStyle = MUTE; x.textAlign = 'center'; x.fillText(m.label, (a + b) / 2, by - 8); });
    x.save(); x.beginPath(); x.rect(bx + ml, by - 2, bw - ml - 8, bh - mb + 4); x.clip();
    if (o.band && o.band.length > 1) { x.beginPath(); o.band.forEach((p, i) => i ? x.lineTo(X(p[0]), Yv(p[2])) : x.moveTo(X(p[0]), Yv(p[2]))); o.band.slice().reverse().forEach(p => x.lineTo(X(p[0]), Yv(p[1]))); x.closePath(); x.fillStyle = 'rgba(255,255,255,.08)'; x.fill(); }
    if (o.zero != null) { x.setLineDash([8, 8]); x.strokeStyle = MUTE; x.lineWidth = 2; x.beginPath(); x.moveTo(bx + ml, Yv(o.zero)); x.lineTo(bx + bw - 8, Yv(o.zero)); x.stroke(); x.setLineDash([]); }
    o.series.forEach(s => { x.strokeStyle = s.color; x.lineWidth = s.w || 3; x.lineJoin = 'round'; x.lineCap = 'round'; x.setLineDash(s.dash ? [9, 8] : []); x.beginPath(); let pen = false;
      s.pts.forEach((p, i) => { const brk = i && (p[0] - s.pts[i - 1][0] > (s.gapMax || 1.5) || p[3] !== s.pts[i - 1][3]); if (!pen || brk) { x.moveTo(X(p[0]), Yv(p[1])); pen = true; } else x.lineTo(X(p[0]), Yv(p[1])); }); x.stroke(); });
    x.restore(); x.setLineDash([]);
  }
  function legendRow(x, a, b, items) { font(x, 500, 21, FI); x.textAlign = 'left'; let cx = a; items.forEach(it => { const w = x.measureText(it.name).width; if (cx + 44 + w > W - P) return; x.strokeStyle = it.color; x.lineWidth = 5; x.setLineDash(it.dash ? [7, 6] : []); x.beginPath(); x.moveTo(cx, b - 7); x.lineTo(cx + 30, b - 7); x.stroke(); x.setLineDash([]); x.fillStyle = TXT; x.fillText(it.name, cx + 40, b); cx += 40 + w + 30; }); }

  // ---------- láminas ----------
  function pilotDefs(D) {
    const { me, R, rivals, HA, f3, sg, secs, ord } = D, A = root.Analisis, colOf = e => e === me ? '#ffffff' : RIV[rivals.indexOf(e)] || MUTE, out = [];
    const short = n => n.length > 22 ? n.slice(0, 21) + '…' : n;
    const pitMarks = me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) }));
    const defs = [];
    // 1 · portada
    defs.push(['', '', (x, y0, y1, sq) => {
      let y = sq ? 190 : 236;
      font(x, 600, 30, FB); x.fillStyle = Y; x.textAlign = 'left'; x.fillText('A N Á L I S I S   D E   C A R R E R A', P, y);
      const px = fit(x, D.name, 700, FB, sq ? 120 : 168, 60, W - 2 * P); x.fillStyle = TXT; y += px * 0.92 + 8; x.fillText(D.name, P, y);
      font(x, 500, 30, FI); x.fillStyle = MUTE; y += 46; x.fillText(clip(x, D.title, W - 2 * P), P, y);
      y += sq ? 26 : 44;
      const bh = sq ? 250 : 320, lw = 420;
      rr(x, P, y, lw, bh, 28); const g = x.createLinearGradient(P, y, P + lw, y + bh); g.addColorStop(0, Y); g.addColorStop(1, '#b8d400'); x.fillStyle = g; x.fill();
      x.fillStyle = '#0a1020'; font(x, 600, 24, FI); x.fillText('POSICIÓN FINAL', P + 28, y + 46);
      const ptxt = me.pos != null ? me.pos + 'º' : '–'; const pp = fit(x, ptxt, 700, FB, sq ? 170 : 210, 90, lw - 56); x.fillText(ptxt, P + 24, y + 46 + pp * 0.88);
      font(x, 600, 24, FI); x.fillText(`de ${R.n} · ${me.laps.length} vueltas`, P + 28, y + bh - 26);
      const rw = W - 2 * P - lw - 20, th = (bh - 20) / 2;
      stat(x, P + lw + 20, y, rw, th, 'Vuelta rápida', f3(me.best), ord(me.rk.best) + ' de ' + R.n, sq ? 54 : 66);
      stat(x, P + lw + 20, y + th + 20, rw, th, 'Ritmo de carrera', f3(me.pace), ord(me.rk.pace) + ' de ' + R.n, sq ? 54 : 66);
      y += bh + 20;
      const tw = (W - 2 * P - 40) / 3, t3 = sq ? 132 : 158;
      stat(x, P, y, tw, t3, 'Ritmo de ataque', f3(me.attack), ord(me.rk.attack) + ' de ' + R.n, 52);
      stat(x, P + tw + 20, y, tw, t3, 'Ritmo de confort', f3(me.comfort), ord(me.rk.comfort) + ' de ' + R.n, 52);
      stat(x, P + 2 * tw + 40, y, tw, t3, 'Mejor media 5 v', f3(me.b5), ord(me.rk.b5) + ' de ' + R.n, 52);
      y += t3 + 58;
      const hl = D.highlights.slice(0, sq ? 2 : 4); font(x, 500, 27, FI);
      hl.forEach(t => { if (y > y1 - 40) return; x.fillStyle = Y; x.fillRect(P, y - 22, 6, 28); x.fillStyle = TXT; font(x, 500, 27, FI); y = para(x, t, P + 24, y, W - 2 * P - 24, 38, 2) + 14; });
    }]);
    // 2 · tarjetas
    if (D.cards.length) defs.push(['Rendimiento', D.name, (x, y0, y1, sq) => {
      const cs = D.cards.slice(0, sq ? 4 : 6), rows = Math.ceil(cs.length / 2), gap = 20, cw = (W - 2 * P - gap) / 2, chh = (y1 - y0 - 10 - gap * (rows - 1)) / rows;
      cs.forEach((c, i) => { const a = P + (i % 2) * (cw + gap), b = y0 + Math.floor(i / 2) * (chh + gap); panel(x, a, b, cw, chh);
        x.fillStyle = Y; rr(x, a, b + 24, 6, 34, 3); x.fill();
        let lw2 = 0; if (c.lv) { font(x, 600, 17, FI); lw2 = x.measureText(c.lv[1]).width + 26; const col = c.lv[0] === 'g' ? GOOD : c.lv[0] === 'b' ? '#ffa24c' : MUTE; rr(x, a + cw - lw2 - 18, b + 22, lw2, 32, 16); x.strokeStyle = col; x.lineWidth = 2; x.stroke(); x.fillStyle = col; x.textAlign = 'center'; x.fillText(c.lv[1], a + cw - lw2 / 2 - 18, b + 44); x.textAlign = 'left'; }
        font(x, 700, 30, FB); x.fillStyle = TXT; x.fillText(clip(x, (SHORT[c.t] || c.t).toUpperCase(), cw - 60 - lw2), a + 24, b + 50);
        const kp = fit(x, c.key, 700, FB, 54, 34, cw - 48); x.fillStyle = Y; x.fillText(c.key, a + 24, b + 60 + kp * 0.9);
        let y = b + 60 + kp * 0.9 + 36; font(x, 400, 20, FI);
        c.items.forEach(t => { if (y + 4 > b + chh - 14) return; const room = Math.floor((b + chh - 14 - y) / 27) + 1; x.fillStyle = Y; x.beginPath(); x.arc(a + 30, y - 7, 4, 0, 7); x.fill(); x.fillStyle = '#d7dcea'; y = para(x, strip(t), a + 46, y, cw - 70, 27, Math.min(4, room)) + 7; }); });
    }]);
    // 3 · gráficas
    const vis = e => e.laps.filter(l => l.kind === 'clean' || l.kind === 'inc' || l.kind === 'start'), shown = [me].concat(rivals), F = R.field;
    const cl = shown.flatMap(e => e.laps.filter(l => l.kind === 'clean').map(l => l.t));
    if (cl.length > 3) defs.push(['Vuelta a vuelta', 'Ritmo frente a los rivales', (x, y0, y1, sq) => {
      const lo = Math.min(...cl), hi = Math.max(A.quant(cl, 0.98), A.quant(vis(me).map(l => l.t), 0.92), lo * 1.02), pad = (hi - lo) * 0.12, fr = Object.keys(F.ref).map(Number).sort((a, b) => a - b);
      legendRow(x, P, y0 + 22, [{ name: short(me.name), color: '#fff' }].concat(rivals.map(e => ({ name: short(e.name), color: colOf(e) })), [{ name: 'Parrilla', color: MUTE, dash: 1 }]));
      const rol = shown.map(e => ({ e, r: A.rolling(e, 5) })), vals = rol.flatMap(z => z.r.map(p => p.v)), two = !sq && vals.length > 3;
      const noteH = D.notes.laps ? (sq ? 96 : 150) : 0, avail = y1 - y0 - (two ? 124 : 70) - noteH, h1 = two ? avail * 0.52 : avail;
      panel(x, P - 14, y0 + 50, W - 2 * P + 28, h1 + 36, 20, 'rgba(0,0,0,.22)');
      chart(x, P, y0 + 78, W - 2 * P, h1, { y0: lo - pad, y1: hi + pad * 2, yFmt: v => D.fmtT(v).replace(/,(\d)\d\d$/, ',$1'), band: fr.map(n => [n, F.p25[n], F.p75[n]]), marks: pitMarks,
        series: [{ color: MUTE, dash: 1, w: 2, pts: fr.map(n => [n, F.ref[n]]), gapMax: 3 }].concat(rivals.map(e => ({ color: colOf(e), w: 2.5, pts: vis(e).map(l => [l.n, l.t, '', l.st]) })), [{ color: '#fff', w: 4.5, pts: vis(me).map(l => [l.n, l.t, '', l.st]) }]) });
      let y = y0 + 78 + h1 + 30;
      if (two) { const a = Math.max(0.3, Math.max(...vals.map(Math.abs)) * 1.1), h2 = avail - h1 - 70;
        font(x, 600, 22, FB); x.fillStyle = Y; x.textAlign = 'left'; x.fillText('R I T M O   F R E N T E   A   L A   P A R R I L L A   ·   A R R I B A  =  M Á S   R Á P I D O', P, y + 26);
        panel(x, P - 14, y + 40, W - 2 * P + 28, h2 + 30, 20, 'rgba(0,0,0,.22)');
        chart(x, P, y + 62, W - 2 * P, h2, { y0: -a, y1: a, invert: true, zero: 0, yFmt: v => (v < 0 ? '−' : v > 0 ? '+' : '±') + Math.abs(v).toFixed(1).replace('.', ','), marks: pitMarks.map(m => ({ x0: m.x0, x1: m.x1, label: '' })),
          series: rol.filter(z => z.e !== me).map(z => ({ color: colOf(z.e), w: 2.5, pts: z.r.map(p => [p.n, p.v, '', p.st]), gapMax: 4 })).concat([{ color: '#fff', w: 4.5, pts: rol[0].r.map(p => [p.n, p.v, '', p.st]), gapMax: 4 }]) });
        y += 62 + h2 + 18; }
      if (D.notes.laps) { font(x, 400, 23, FI); x.fillStyle = '#d7dcea'; x.textAlign = 'left'; x.fillStyle = Y; x.fillRect(P, y + 8, 6, noteH - 30); x.fillStyle = '#d7dcea'; para(x, strip(D.notes.laps), P + 22, y + 32, W - 2 * P - 22, 33, sq ? 2 : 4); }
    }]);
    // cara a cara: ataque, confort y margen del titular y sus rivales (con vueltas sueltas o con K vueltas seguidas)
    if (me.attack != null && rivals.some(r => r.attack != null)) { const K = D.f2fK || 0, val = e => { if (!K) return { attack: e.attack, comfort: e.comfort }; return A.seqPace(e, K) || { attack: null, comfort: null }; };
      defs.push(['Cara a cara', K ? `Ataque y confort · ${K} vueltas seguidas` : 'Ritmo de ataque y de confort', (x, y0, y1, sq) => {
      const grp = [me].concat(rivals.filter(r => r.attack != null)).slice(0, 5).map(e => ({ e, v: val(e) })), ok = grp.filter(g => g.v.attack != null), n = grp.length, gap = 14, rh = Math.min(sq ? 132 : (n <= 3 ? 250 : 190), (y1 - y0 - 96 - gap * (n - 1)) / n);
      const bA = Math.min(...ok.map(g => g.v.attack)), bC = Math.min(...ok.map(g => g.v.comfort)), bM = Math.min(...ok.map(g => g.v.comfort - g.v.attack)), mv = val(me), d2 = v => v.toFixed(2).replace('.', ',');
      const cM = W - P - 28, cC = cM - 190, cA = cC - 230, nameW = cA - 210 - P - 30; let y = y0 + 36; font(x, 600, 18, FI); x.fillStyle = MUTE; x.textAlign = 'right'; x.fillText('ATAQUE', cA, y0 + 22); x.fillText('CONFORT', cC, y0 + 22); x.fillText('MARGEN', cM, y0 + 22);
      grp.forEach(({ e, v }) => { const mine = e === me; rr(x, P, y, W - 2 * P, rh, 20); x.fillStyle = mine ? 'rgba(232,255,0,.15)' : PANEL; x.fill(); x.strokeStyle = mine ? Y : LINE; x.lineWidth = mine ? 2 : 1.5; x.stroke();
        x.fillStyle = mine ? '#fff' : colOf(e); rr(x, P, y + 18, 8, rh - 36, 4); x.fill();
        const by = y + rh / 2; x.textAlign = 'left'; fit(x, e.name, 700, FB, Math.min(48, rh * 0.34), 24, nameW); x.fillStyle = TXT; x.fillText(clip(x, e.name, nameW), P + 30, by - 2);
        font(x, 400, 19, FI); x.fillStyle = MUTE; x.fillText(clip(x, `${e.pos != null ? e.pos + 'º · ' : ''}ritmo ${f3(e.pace)}${K && v.run ? ` · v. ${v.run.n0}–${v.run.n1}` : ''}`, nameW), P + 30, by + 30);
        if (v.attack == null) { x.textAlign = 'right'; font(x, 400, 21, FI); x.fillStyle = MUTE; x.fillText(`no tiene ${K} vueltas seguidas`, cM, by + 8); y += rh + gap; return; }
        [[v.attack, cA, bA, mv.attack], [v.comfort, cC, bC, mv.comfort]].forEach(([t, cx, b, ref]) => { x.textAlign = 'right'; font(x, 700, Math.min(54, rh * 0.38), FB); x.fillStyle = t === b ? Y : TXT; x.fillText(f3(t), cx, by + 4);
          font(x, 500, 18, FM); if (mine) { x.fillStyle = MUTE; x.fillText('titular', cx, by + 32); } else if (ref != null) { const d = t - ref; x.fillStyle = Math.abs(d) < 0.0005 ? MUTE : d < 0 ? BAD : GOOD; x.fillText((d < 0 ? '−' : '+') + Math.abs(d).toFixed(3).replace('.', ',') + ' s', cx, by + 32); } });
        const m = v.comfort - v.attack; x.textAlign = 'right'; font(x, 700, Math.min(54, rh * 0.38), FB); x.fillStyle = Math.abs(m - bM) < 1e-9 ? Y : TXT; x.fillText(d2(m), cM, by + 4); font(x, 500, 18, FM); x.fillStyle = MUTE; x.fillText('s', cM, by + 32);
        y += rh + gap; });
      font(x, 400, 19, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, (K ? `Ataque = la mejor media de ${K} vueltas seguidas. Confort = la media normal (mediana) de todas sus series de ${K} vueltas seguidas.` : 'Ataque = media del 20 % de vueltas limpias más rápidas. Confort = media de la mitad central.') + ` Margen = confort menos ataque (pequeño = rueda cerca de su límite). Debajo, la diferencia con ${short(D.name)} (rojo = ese rival es más rápido). En amarillo, el mejor del grupo.`, P, Math.min(y + 12, y1 - 62), W - 2 * P, 26, 3);
    }]); }
    // 4 · relevos y karts
    if (me.stints.length > 1) defs.push(['Relevos y karts', `${me.stints.length} relevos · ${me.pits.length} parada${me.pits.length > 1 ? 's' : ''}`, (x, y0, y1) => {
      const items = []; me.stints.forEach(s => items.push({ t: 's', i: s.i0, s })); me.pits.forEach((p, k) => items.push({ t: 'p', i: p.a, p, k })); items.sort((a, b) => a.i - b.i);
      const ns = me.stints.length, np = me.pits.length, avail = y1 - y0 - 10; let ph = 78, sh = Math.min(190, (avail - np * (ph + 12)) / ns - 12);
      let list = items; if (sh < 84) { sh = 96; const max = Math.floor(avail / ((sh + ph) / 2 + 12)); list = items.slice(0, max); }
      let y = y0;
      list.forEach(o => {
        if (o.t === 's') { const s = o.s, k = D.kk[s.idx]; panel(x, P, y, W - 2 * P, sh);
          rr(x, P + 20, y + sh / 2 - 34, 150, 68, 14); x.fillStyle = Y; x.fill(); x.fillStyle = '#0a1020'; font(x, 600, 15, FI); x.textAlign = 'center'; x.fillText('KART', P + 95, y + sh / 2 - 12); const kt = String(k.kart) + (k.sure ? '' : '?'); if (/kart/.test(kt)) { rr(x, P + 20, y + sh / 2 - 34, 150, 68, 14); x.fillStyle = Y; x.fill(); x.fillStyle = '#0a1020'; } fit(x, kt, 700, FB, 40, 22, 130); x.fillText(kt, P + 95, y + sh / 2 + 24);
          x.textAlign = 'left'; font(x, 700, 34, FB); x.fillStyle = TXT; x.fillText('RELEVO ' + (s.idx + 1), P + 194, y + sh / 2 - 6); font(x, 400, 20, FI); x.fillStyle = MUTE; x.fillText(clip(x, `vueltas ${s.n0}–${s.n1}${me.team && s.drivers.length ? ' · ' + s.drivers.join(', ') : ''}`, 250), P + 194, y + sh / 2 + 24);
          const cols = [['MEJOR', f3(s.best), TXT], ['RITMO', f3(s.pace), TXT], ['VS. RESTO', s.dField != null ? sg(s.dField) : '–', colSign(s.dField)]], cx0 = P + 460, cwid = (W - P - 20 - cx0) / 3;
          cols.forEach(([l, v, c], i) => { x.textAlign = 'right'; font(x, 600, 16, FI); x.fillStyle = MUTE; x.fillText(l, cx0 + (i + 1) * cwid, y + sh / 2 - 20); fit(x, v, 500, FM, 30, 20, cwid - 14); x.fillStyle = c; x.fillText(v, cx0 + (i + 1) * cwid, y + sh / 2 + 22); });
          y += sh + 12; }
        else { const p = o.p, pe = D.PE[o.k], ch = pe.changed; rr(x, P + 40, y, W - 2 * P - 80, ph, 16); x.fillStyle = 'rgba(0,150,255,.14)'; x.fill(); x.strokeStyle = 'rgba(0,150,255,.45)'; x.lineWidth = 1.5; x.stroke();
          x.textAlign = 'left'; font(x, 600, 22, FI); x.fillStyle = TXT; x.fillText(`PARADA ${o.k + 1} · vuelta ${p.lap} · ${secs(p.loss)} perdidos`, P + 64, y + 32);
          font(x, 400, 21, FI); x.fillStyle = pe.delta == null ? MUTE : colSign(pe.delta);
          x.fillText(clip(x, (ch === true ? 'Cambio de kart' : ch === false ? 'Mismo kart' : 'Kart sin marcar') + (pe.delta != null ? ` → después ${sg(pe.delta)} s por vuelta frente al resto` + (ch === true ? (pe.clear ? (pe.delta < 0 ? ' · kart mejor' : ' · kart peor') : ' · karts parecidos') : '') : ''), W - 2 * P - 130), P + 64, y + 62);
          y += ph + 12; }
      });
      if (list.length < items.length) { font(x, 400, 21, FI); x.fillStyle = MUTE; x.textAlign = 'center'; x.fillText('… el resto de relevos está en la app', W / 2, y + 22); }
    }]);
    // 5 · frente a la parrilla
    if (HA.length) defs.push(['Frente a la parrilla', `Todos contra ${short(D.name)}`, (x, y0, y1, sq) => {
      const rows = HA.slice(0, sq ? 9 : 14), hh = 44, rh = Math.min(88, (y1 - y0 - hh - 70) / (rows.length + 1));
      const cols = [[P + 20, 'left', 'POS'], [P + 92, 'left', 'PILOTO'], [W - P - 470, 'right', 'EN META'], [W - P - 320, 'right', 'RITMO'], [W - P - 170, 'right', 'ATAQUE'], [W - P - 20, 'right', 'CONFORT']];
      font(x, 600, 17, FI); x.fillStyle = MUTE; cols.forEach(([cx, al, t]) => { x.textAlign = al; x.fillText(t, cx, y0 + 26); });
      let y = y0 + hh; const row = (pos, name, cells, hi) => { rr(x, P, y, W - 2 * P, rh - 8, 14); x.fillStyle = hi ? 'rgba(232,255,0,.16)' : PANEL; x.fill(); if (hi) { x.strokeStyle = Y; x.lineWidth = 2; x.stroke(); }
        const by = y + (rh - 8) / 2 + 10; x.textAlign = 'left'; font(x, 700, Math.min(34, rh * 0.5), FB); x.fillStyle = hi ? Y : TXT; x.fillText(pos, cols[0][0], by); font(x, 600, Math.min(25, rh * 0.38), FI); x.fillStyle = TXT; x.fillText(clip(x, name, W - P - 470 - 150 - cols[1][0]), cols[1][0], by - 1);
        cells.forEach(([t, c], i) => { x.textAlign = 'right'; font(x, 500, Math.min(23, rh * 0.36), FM); x.fillStyle = c; x.fillText(t, cols[i + 2][0], by - 1); }); y += rh; };
      row(me.pos != null ? me.pos + 'º' : '', D.name, [['titular', Y], [f3(me.pace), TXT], [f3(me.attack), TXT], [f3(me.comfort), TXT]], true);
      rows.forEach(h => row(h.rival.pos != null ? h.rival.pos + 'º' : '', h.rival.name, [[(h.final >= 0 ? '+' : '−') + secs(h.final).replace(' s', '') + ' s', colSign(h.final, true)], [sg(h.paceDiff, 3), colSign(h.paceDiff)], [sg(h.atkDiff, 3), colSign(h.atkDiff)], [sg(h.confDiff, 3), colSign(h.confDiff)]]));
      font(x, 400, 20, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, `En meta: segundos que ${short(D.name)} le sacó (+) o cedió (−). Ritmo, ataque y confort: su tiempo menos el del rival (verde = ${short(D.name)} más rápido).`, P, y + 22, W - 2 * P, 28, 2);
    }]);
    // 6 · en palabras
    if (D.story.length) defs.push(['Resumen', 'Qué pasó en la carrera', (x, y0, y1, sq) => {
      let y = y0 + 28; const size = sq ? 24 : 27, lh = sq ? 34 : 39; x.textAlign = 'left';
      D.story.forEach(t => { const room = Math.floor((y1 - y) / lh); if (room < 2) return; x.fillStyle = Y; x.fillRect(P, y - 22, 6, 26); font(x, 400, size, FI); x.fillStyle = '#e3e7f2'; y = para(x, strip(t), P + 24, y, W - 2 * P - 24, lh, room) + 26; });
    }]);
    return defs;
  }



  // ---------- láminas del módulo «Vuelta a vuelta a fondo» (sirven sueltas o dentro del análisis del piloto) ----------
  function lapDefs(D) {
    const { me, R, f3, sg, secs, ord } = D, X = D.lapx, LD = X.LD, PF = X.PF, defs = [], d2 = v => v.toFixed(2).replace('.', ','), short = (n, k) => n.length > (k || 20) ? n.slice(0, (k || 20) - 1) + '…' : n;
    const rng = r => r ? `vueltas ${r.n0}–${r.n1}` : '';
    // ritmos
    defs.push(['Vuelta a vuelta · ' + short(D.name, 18), 'Ritmo de ataque y de confort', (x, y0, y1, sq) => {
      const gap = 18, cw = (W - 2 * P - gap) / 2, th = sq ? 128 : 172; let y = y0;
      const cells = [['Ritmo de ataque', PF ? f3(PF.attack) : '–', PF ? `sus ${PF.nAttack} más rápidas de ${PF.n} limpias${X.rkAtk ? ' · ' + ord(X.rkAtk) + ' de ' + X.cmp.length : ''}` : ''], ['Ritmo de confort', PF ? f3(PF.comfort) : '–', PF ? `${PF.nComfort} centrales de ${PF.n} limpias${X.rkConf ? ' · ' + ord(X.rkConf) + ' de ' + X.cmp.length : ''}` : ''],
        ['Mejor media 3 v seguidas', f3(me.b3), ord(me.rk.b3) + ' de ' + R.n], ['Mejor media 5 v seguidas', f3(me.b5), ord(me.rk.b5) + ' de ' + R.n], ['Mejor media 10 v seguidas', f3(me.b10), 'media de 10 vueltas seguidas'], ['Franja de 0,15 s más repetida', PF ? PF.band.n + ' vueltas' : '–', PF ? 'media ' + f3(PF.band.avg) : '']];
      cells.slice(0, sq ? 4 : 6).forEach((c, i) => stat(x, P + (i % 2) * (cw + gap), y + Math.floor(i / 2) * (th + gap), cw, th, c[0], c[1], c[2], i < 2 ? 76 : 64));
      y += Math.ceil((sq ? 4 : 6) / 2) * (th + gap) + 34;
      if (PF && y < y1 - 60) { x.textAlign = 'left'; x.fillStyle = Y; x.fillRect(P, y - 22, 6, 28); font(x, 500, 27, FI); x.fillStyle = TXT; y = para(x, `Cuando ataca va ${d2(PF.comfort - PF.attack)} s por vuelta más rápido que a su ritmo de confort.`, P + 24, y, W - 2 * P - 24, 38, 2) + 14;
        if (y < y1 - 40) { x.fillStyle = Y; x.fillRect(P, y - 22, 6, 28); x.fillStyle = TXT; para(x, `Ritmo de carrera (mediana de vueltas limpias): ${f3(me.pace)}, ${ord(me.rk.pace)} de ${R.n}.`, P + 24, y, W - 2 * P - 24, 38, 2); } }
    }]);
    // rachas y regularidad
    defs.push(['Vuelta a vuelta · ' + short(D.name, 18), 'Rachas y regularidad', (x, y0, y1, sq) => {
      const gap = 18, cw = (W - 2 * P - gap) / 2, th = sq ? 124 : 158; let y = y0;
      [['Racha rápida más larga', LD.fast.best ? LD.fast.best.n + ' vueltas' : '–', LD.fast.best ? `${rng(LD.fast.best)} · a < ${d2(X.mg)} s de su mejor` : ''], ['Tramo regular más largo', LD.reg ? LD.reg.n + ' vueltas' : '–', LD.reg ? `${rng(LD.reg)} · dentro de ${d2(LD.reg.range)} s` : ''],
        ['5 vueltas más clavadas', LD.t5 ? d2(LD.t5.range) + ' s' : '–', LD.t5 ? `${rng(LD.t5)} · media ${f3(LD.t5.avg)}` : ''], ['10 vueltas más clavadas', LD.t10 ? d2(LD.t10.range) + ' s' : '–', LD.t10 ? `${rng(LD.t10)} · media ${f3(LD.t10.avg)}` : '']]
        .forEach((c, i) => stat(x, P + (i % 2) * (cw + gap), y + Math.floor(i / 2) * (th + gap), cw, th, c[0], c[1], c[2], 60));
      y += 2 * (th + gap) + 20; if (sq) return;
      font(x, 600, 24, FB); x.fillStyle = Y; x.textAlign = 'left'; x.fillText('E S C A L E R A   D E   T I E M P O S', P, y + 20); y += 44;
      const maxC = Math.max(1, ...LD.ladder.map(l => l.count)), rh = Math.min(62, (y1 - y - 10) / LD.ladder.length), bx = P + 170, bw = W - P - 330 - bx;
      LD.ladder.forEach(l => { const by = y + rh / 2; x.textAlign = 'left'; font(x, 500, 24, FM); x.fillStyle = MUTE; x.fillText('< ' + f3(l.t).replace(/,(\d)00$/, ',$1'), P, by + 8);
        x.fillStyle = 'rgba(255,255,255,.08)'; rr(x, bx, by - 10, bw, 20, 6); x.fill(); x.fillStyle = Y; rr(x, bx, by - 10, Math.max(6, bw * l.count / maxC), 20, 6); x.fill();
        x.textAlign = 'right'; font(x, 500, 23, FM); x.fillStyle = TXT; x.fillText(l.count + ' v', W - P - 190, by + 8); font(x, 400, 20, FI); x.fillStyle = MUTE; x.fillText(l.run ? 'racha de ' + l.run.n : '', W - P, by + 7); y += rh; });
    }]);
    // tandas de ritmo
    if (X.topT.length) defs.push(['Tandas de ritmo', `Las mejores de la parrilla (${X.minLen}+ vueltas en ${d2(X.arc)} s)`, (x, y0, y1, sq) => {
      const rows = X.topT.slice(0, sq ? 5 : 8), rh = Math.min(118, (y1 - y0 - 6) / rows.length); let y = y0;
      rows.forEach((t, i) => { const mine = t.e === me; rr(x, P, y, W - 2 * P, rh - 10, 16); x.fillStyle = mine ? 'rgba(232,255,0,.15)' : PANEL; x.fill(); if (mine) { x.strokeStyle = Y; x.lineWidth = 2; x.stroke(); }
        const by = y + 44; x.textAlign = 'left'; font(x, 700, 38, FB); x.fillStyle = mine ? Y : MUTE; x.fillText(String(i + 1), P + 20, by + 4);
        font(x, 600, 26, FI); x.fillStyle = TXT; const nmx = clip(x, t.e.name, 330); x.fillText(nmx, P + 76, by); const nw = x.measureText(nmx).width; font(x, 400, 20, FI); x.fillStyle = MUTE; x.fillText(`v. ${t.n0}–${t.n1} · ${t.n} vueltas`, P + 76 + nw + 14, by);
        x.textAlign = 'right'; font(x, 500, 32, FM); x.fillStyle = Y; x.fillText(f3(t.avg), W - P - 20, by + 2);
        font(x, 400, 19, FM); x.fillStyle = MUTE; x.fillText(`±${t.sd.toFixed(3).replace('.', ',')} · arco ${d2(t.range)} s`, W - P - 20, by + 32);
        if (rh > 92) { x.textAlign = 'left'; font(x, 400, 18, FM); x.fillStyle = '#b9c2d6'; x.fillText(clip(x, t.laps.map(v => f3(v)).join(' · '), W - 2 * P - 380), P + 76, by + 32); }
        y += rh; });
    }]);
    // ataque y confort de todos
    defs.push(['Ataque y confort', 'La velocidad real de cada piloto', (x, y0, y1, sq) => {
      const rows = X.cmp.filter(r => r.own.prof).slice(0, sq ? 8 : 12), hh = 40, rh = Math.min(80, (y1 - y0 - hh - 64) / rows.length), cR = W - P - 20, cC = cR - 150, cA = cC - 190, cT = cA - 190, cN = P + 92;
      font(x, 600, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('POS', P + 20, y0 + 24); x.fillText('PILOTO', cN, y0 + 24); x.textAlign = 'right'; x.fillText('ATAQUE', cT, y0 + 24); x.fillText('CONFORT', cA, y0 + 24); x.fillText('MEDIA 5 V', cC, y0 + 24); x.fillText('MARGEN', cR, y0 + 24);
      const bestA = Math.min(...rows.map(r => r.own.prof.attack)), bestC = Math.min(...rows.map(r => r.own.prof.comfort)); let y = y0 + hh;
      rows.forEach(r => { const mine = r.e === me, pf = r.own.prof; rr(x, P, y, W - 2 * P, rh - 8, 14); x.fillStyle = mine ? 'rgba(232,255,0,.15)' : PANEL; x.fill(); if (mine) { x.strokeStyle = Y; x.lineWidth = 2; x.stroke(); }
        const by = y + (rh - 8) / 2 + 9; x.textAlign = 'left'; font(x, 700, Math.min(34, rh * 0.46), FB); x.fillStyle = mine ? Y : TXT; x.fillText(r.e.pos != null ? r.e.pos + 'º' : '', P + 20, by + 1);
        font(x, 600, Math.min(25, rh * 0.34), FI); x.fillStyle = TXT; x.fillText(clip(x, r.e.name, cT - 150 - cN), cN, by);
        x.textAlign = 'right'; font(x, 500, Math.min(24, rh * 0.33), FM); x.fillStyle = pf.attack === bestA ? Y : TXT; x.fillText(f3(pf.attack), cT, by); x.fillStyle = pf.comfort === bestC ? Y : TXT; x.fillText(f3(pf.comfort), cA, by); x.fillStyle = TXT; x.fillText(f3(r.e.b5), cC, by); x.fillStyle = MUTE; x.fillText(d2(pf.comfort - pf.attack), cR, by); y += rh; });
      font(x, 400, 20, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, 'Ataque = media del 20 % de vueltas limpias más rápidas. Confort = media de la mitad central. Margen = lo que gana al atacar. En amarillo, el mejor de cada columna.', P, y + 22, W - 2 * P, 27, 2);
    }]);
    return defs;
  }
  // lámina final: cómo se calcula cada cifra
  function helpDefs(D, keys) {
    // la frase larga de qué se descarta solo va entera la primera vez; después, una referencia corta
    let seenD = false, seenS = false; const H = D.HELP || {}, all = (D.used ? [['En esta sesión', D.used]] : []).concat(keys.map(k => H[k]).filter(Boolean).map(it => { let t = it[1];
      if (H._desc && t.includes(H._desc)) { if (seenD) t = t.replace(H._desc, 'Se descartan las mismas vueltas que en el ritmo de carrera'); seenD = true; }
      if (H._seq && t.includes(H._seq)) { if (seenS) t = t.replace(H._seq, 'Cuentan las mismas vueltas seguidas que en la mejor media'); seenS = true; }
      return [it[0], t]; }));
    const per = all.length > 7 ? Math.ceil(all.length / 2) : all.length, chunks = []; for (let i = 0; i < all.length; i += per) chunks.push(all.slice(i, i + per));
    return chunks.map((items, ci) => ['Ayuda' + (chunks.length > 1 ? ` · ${ci + 1} de ${chunks.length}` : ''), 'Cómo se calcula cada cifra', (x, y0, y1, sq) => {
      let size = sq ? 21 : 25; x.textAlign = 'left';
      const height = sz => { font(x, 400, sz, FI); return items.reduce((h, it) => h + sz * 1.5 + wrap(x, it[1], W - 2 * P).length * sz * 1.36 + sz * 0.65, 0); };
      while (size > 15 && height(size) > y1 - y0 - 10) size -= 1;
      let y = y0 + size; items.forEach(it => { if (y > y1 - size * 2) return; font(x, 700, size * 1.22, FB); x.fillStyle = Y; x.fillText(it[0].toUpperCase(), P, y); y += size * 1.4; font(x, 400, size, FI); x.fillStyle = '#dfe4f0'; y = para(x, it[1], P, y, W - 2 * P, size * 1.36, Math.max(1, Math.floor((y1 - y) / (size * 1.36)))) + size * 0.65; });
    }]);
  }

  // ---------- láminas del resumen general de la carrera ----------
  function raceDefs(D) {
    const { R, G, f3, sg, secs, ord } = D, E = R.entries, defs = [], out = [];
    const short = (n, k) => n.length > (k || 22) ? n.slice(0, (k || 22) - 1) + '…' : n;
    // 1 · portada con el podio
    defs.push(['', '', (x, y0, y1, sq) => {
      let y = sq ? 190 : 236; font(x, 600, 30, FB); x.fillStyle = Y; x.textAlign = 'left'; x.fillText('R E S U M E N   D E   C A R R E R A', P, y);
      const tl = D.title.toUpperCase(); font(x, 700, sq ? 76 : 96, FB); let ls = wrap(x, tl, W - 2 * P); if (ls.length > 2) { fit(x, tl, 700, FB, 70, 44, (W - 2 * P) * 1.9); ls = wrap(x, tl, W - 2 * P).slice(0, 2); }
      const lh = parseInt(x.font.match(/(\d+)px/)[1], 10); x.fillStyle = TXT; ls.forEach(l => { y += lh * 0.98; x.fillText(clip(x, l, W - 2 * P), P, y); });
      font(x, 500, 28, FI); x.fillStyle = MUTE; y += 44; x.fillText(`${R.n} participantes · ${Math.max(...E.map(e => e.laps.length))} vueltas`, P, y); y += sq ? 26 : 40;
      const pod = G.race ? [G.win, G.sec, G.thr].filter(Boolean) : G.P.slice(0, 3), gaps = G.race ? ['', G.hw ? '+' + secs(G.hw.final) : '', G.h3 ? '+' + secs(G.h3.final) : ''] : pod.map((e, i) => i ? '+' + secs(e.pace - pod[0].pace) : f3(e.pace));
      const h1 = sq ? 150 : 190, h2 = sq ? 104 : 128;
      pod.forEach((e, i) => { const hh = i ? h2 : h1; rr(x, P, y, W - 2 * P, hh, 26);
        if (!i) { const g = x.createLinearGradient(P, y, W - P, y + hh); g.addColorStop(0, Y); g.addColorStop(1, '#b8d400'); x.fillStyle = g; x.fill(); } else { x.fillStyle = PANEL; x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.5; x.stroke(); }
        const ink = i ? TXT : '#0a1020', by = y + hh / 2; x.fillStyle = i ? Y : ink; x.textAlign = 'left'; font(x, 700, i ? 76 : 120, FB); x.fillText((i + 1) + 'º', P + 28, by + (i ? 26 : 42));
        const nx = P + (i ? 150 : 210); fit(x, e.name, 700, FB, i ? 54 : 78, 30, W - P - 40 - nx - (i ? 190 : 0)); x.fillStyle = ink; x.fillText(e.name, nx, by + (i ? 6 : 8));
        font(x, 500, i ? 21 : 24, FI); x.fillStyle = i ? MUTE : '#27300a'; x.fillText(`ritmo ${f3(e.pace)} · vuelta rápida ${f3(e.best)}`, nx, by + (i ? 38 : 48));
        if (i && gaps[i]) { x.textAlign = 'right'; font(x, 500, 30, FM); x.fillStyle = TXT; x.fillText(gaps[i], W - P - 28, by + 12); }
        y += hh + 16; });
      if (G.mvp && y + 120 < y1) { y += 10; rr(x, P, y, W - 2 * P, 112, 22); x.fillStyle = 'rgba(0,150,255,.16)'; x.fill(); x.strokeStyle = 'rgba(0,150,255,.5)'; x.lineWidth = 1.5; x.stroke();
        x.textAlign = 'left'; font(x, 600, 19, FI); x.fillStyle = MUTE; x.fillText('PILOTO DE LA CARRERA', P + 28, y + 38); fit(x, G.mvp.name, 700, FB, 50, 30, 520); x.fillStyle = Y; x.fillText(G.mvp.name, P + 28, y + 88);
        font(x, 400, 21, FI); x.fillStyle = TXT; para(x, `${G.mvpN} distinci${G.mvpN > 1 ? 'ones' : 'ón'}: ${G.awOf(G.mvp).map(a => a.t.toLowerCase()).join(', ')}`, P + 580, y + 44, W - 2 * P - 600, 28, 3); }
    }]);
    // 2 · distinciones
    if (G.aw.length) defs.push(['Distinciones', 'Los que lo han merecido', (x, y0, y1, sq) => {
      const list = G.aw.slice(0, sq ? 6 : 12), cols = 2, rows = Math.ceil(list.length / cols), gap = 16, cw = (W - 2 * P - gap) / 2, chh = Math.min(210, (y1 - y0 - 6 - gap * (rows - 1)) / rows);
      list.forEach((a, i) => { const ax = P + (i % 2) * (cw + gap), ay = y0 + Math.floor(i / 2) * (chh + gap); panel(x, ax, ay, cw, chh); x.fillStyle = Y; rr(x, ax, ay + 22, 6, 30, 3); x.fill();
        x.textAlign = 'left'; font(x, 600, 19, FI); x.fillStyle = MUTE; x.fillText(a.t.toUpperCase(), ax + 24, ay + 44);
        const vw = (font(x, 500, 24, FM), x.measureText(strip(a.val)).width); x.textAlign = 'right'; x.fillStyle = Y; x.fillText(strip(a.val), ax + cw - 22, ay + 46);
        x.textAlign = 'left'; fit(x, a.who, 700, FB, 46, 26, cw - 48); x.fillStyle = TXT; x.fillText(a.who, ax + 24, ay + 96);
        if (chh > 150) { font(x, 400, 19, FI); x.fillStyle = '#c9d0e0'; para(x, strip(a.why), ax + 24, ay + 128, cw - 48, 25, Math.max(1, Math.floor((chh - 128) / 25))); } });
    }]);
    // 3 · titulares
    if (G.ins.length) defs.push(['Titulares', 'Las claves de la carrera', (x, y0, y1, sq) => {
      let y = y0 + 26; const size = sq ? 23 : 26, lh = sq ? 32 : 37; x.textAlign = 'left';
      G.ins.forEach(t => { const txt = strip(t), i = txt.indexOf(':'), head = i > 0 ? txt.slice(0, i) : '', body0 = i > 0 ? txt.slice(i + 1).trim() : txt, body = body0.charAt(0).toUpperCase() + body0.slice(1); const room = Math.floor((y1 - y - 30) / lh); if (room < 2) return;
        x.fillStyle = Y; font(x, 700, 28, FB); x.fillText(head.toUpperCase(), P, y); y += lh; font(x, 400, size, FI); x.fillStyle = '#e3e7f2'; y = para(x, body, P, y, W - 2 * P, lh, Math.min(4, room)) + (sq ? 12 : 20); });
    }]);
    // 4 · los mejores por ritmo
    defs.push(['Ritmo, ataque y confort', G.race ? 'Los mejores, por orden de llegada' : 'Los mejores por ritmo', (x, y0, y1, sq) => {
      const rows = G.top.slice(0, sq ? 7 : 10), hh = 40, rh = Math.min(92, (y1 - y0 - hh - 60) / rows.length), cR = W - P - 20, cB = cR - 165, cV = cB - 165, cN = P + 96;
      font(x, 600, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('POS', P + 20, y0 + 24); x.fillText('PILOTO', cN, y0 + 24); x.textAlign = 'right'; x.fillText('RITMO', cV, y0 + 24); x.fillText('ATAQUE', cB, y0 + 24); x.fillText('CONFORT', cR, y0 + 24);
      let y = y0 + hh; rows.forEach(e => { const first = e.rk.pace === 1; rr(x, P, y, W - 2 * P, rh - 8, 14); x.fillStyle = PANEL; x.fill();
        const by = y + (rh - 8) / 2 + 4, d = e.pace - G.bestPace; x.textAlign = 'left'; font(x, 700, Math.min(36, rh * 0.46), FB); x.fillStyle = e.pos === 1 ? Y : TXT; x.fillText(e.pos != null ? e.pos + 'º' : '', P + 20, by + 6);
        font(x, 600, Math.min(25, rh * 0.32), FI); x.fillStyle = TXT; x.fillText(clip(x, e.name, cV - 150 - cN), cN, by - 4);
        const bw = cV - 150 - cN; x.fillStyle = 'rgba(255,255,255,.10)'; rr(x, cN, by + 12, bw, 8, 4); x.fill(); x.fillStyle = first ? Y : '#338ced'; rr(x, cN, by + 12, Math.max(8, bw * (1 - (G.maxGap ? d / G.maxGap : 0) * 0.85)), 8, 4); x.fill();
        x.textAlign = 'right'; font(x, 500, Math.min(23, rh * 0.3), FM); x.fillStyle = first ? Y : TXT; x.fillText(f3(e.pace), cV, by + 8); x.fillStyle = e.rk.attack === 1 ? Y : TXT; x.fillText(f3(e.attack), cB, by + 8); x.fillStyle = e.rk.comfort === 1 ? Y : TXT; x.fillText(f3(e.comfort), cR, by + 8); y += rh; });
      font(x, 400, 20, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, 'Ritmo = mediana de las vueltas limpias. Ataque = media del 20 % más rápido. Confort = media de la mitad central. La barra es más larga cuanto mejor es el ritmo; en amarillo, el mejor de cada columna.', P, y + 20, W - 2 * P, 27, 2);
    }]);
    return defs;
  }

  // ---------- PDF con las láminas (una por página) ----------
  function makePdf(jpgs, wPt, hPt) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const n = jpgs.length, kids = jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
    jpgs.forEach((j, i) => { const p = 3 + i * 3, c = p + 1, im = p + 2, stream = `q ${wPt} 0 0 ${hPt} 0 0 cm /Im0 Do Q`;
      obj(p, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${c} 0 R >>`));
      obj(c, () => push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`));
      obj(im, () => { push(`<< /Type /XObject /Subtype /Image /Width ${j.w} /Height ${j.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.bytes.length} >>\nstream\n`); push(j.bytes); push('\nendstream'); }); });
    const xref = len, total = 3 + n * 3;
    push(`xref\n0 ${total}\n0000000000 65535 f \n`); for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  const toBlob = (cv, type, q) => new Promise(ok => cv.toBlob(ok, type, q));
  const save = (blob, name) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); };

  async function ready() {
    try { await Promise.all(['700 80px "Barlow Condensed"', '600 30px "Barlow Condensed"', '400 24px Inter', '500 24px Inter', '600 24px Inter', '500 24px "JetBrains Mono"'].map(f => document.fonts.load(f))); } catch (e) {}
    if (!LOGO) LOGO = await new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = 'logo-oscuro.png'; });
  }

  // ---------- láminas de aprendizajes ----------
  function learnDefs(D) {
    const L = D.learn, { secs } = D, defs = [], short = (n, k) => n.length > (k || 18) ? n.slice(0, (k || 18) - 1) + '…' : n;
    defs.push(['Aprendizajes · ' + short(D.name), 'Plan para la próxima carrera', (x, y0, y1, sq) => {
      let y = y0 + 6; x.textAlign = 'left';
      const plan = L.plan.length ? L.plan : [{ n: 1, title: 'Subir el techo', gain: null, how: 'No perdió tiempo claro frente a la parrilla: lo que queda es ganar velocidad a una vuelta.' }];
      plan.forEach(p => { font(x, 400, sq ? 22 : 25, FI); const ls = wrap(x, strip(p.how), W - 2 * P - 130), hh = 74 + ls.length * (sq ? 30 : 34) + 18; if (y + hh > y1) return;
        rr(x, P, y, W - 2 * P, hh, 20); x.fillStyle = 'rgba(232,255,0,.13)'; x.fill(); x.strokeStyle = Y; x.lineWidth = 2; x.stroke();
        font(x, 700, 84, FB); x.fillStyle = Y; x.fillText(String(p.n), P + 26, y + 84);
        font(x, 700, 36, FB); x.fillStyle = TXT; x.fillText(clip(x, strip(p.title).toUpperCase(), W - 2 * P - 330), P + 106, y + 50);
        if (p.gain != null) { x.textAlign = 'right'; font(x, 500, 24, FM); x.fillStyle = Y; x.fillText('≈ ' + secs(p.gain), W - P - 24, y + 48); x.textAlign = 'left'; }
        font(x, 400, sq ? 22 : 25, FI); x.fillStyle = '#e3e7f2'; ls.forEach((l, i) => x.fillText(l, P + 106, y + 90 + i * (sq ? 30 : 34))); y += hh + 16; });
      if (L.total > 0.5 && y + 50 < y1) { font(x, 500, 24, FI); x.fillStyle = MUTE; x.fillText(`En total, unos ${secs(L.total)} sobre la mesa en una carrera como esta.`, P, y + 26); y += 56; }
      if (L.str.length && y + 120 < y1) { font(x, 600, 24, FB); x.fillStyle = GOOD; x.fillText('P U N T O S   F U E R T E S :   M A N T E N E R', P, y + 26); y += 50;
        L.str.forEach(st => { if (y + 60 > y1) return; x.fillStyle = GOOD; x.fillRect(P, y - 4, 6, 44); font(x, 600, 23, FI); x.fillStyle = TXT; x.fillText(strip(st[0]), P + 22, y + 16); font(x, 400, 20, FI); x.fillStyle = MUTE; x.fillText(clip(x, strip(st[1]), W - 2 * P - 22), P + 22, y + 42); y += 62; }); }
    }]);
    if (L.imp.length) defs.push(['Aprendizajes · ' + short(D.name), 'Qué mejorar y cómo', (x, y0, y1, sq) => {
      const items = L.imp.slice(0, sq ? 2 : 4); let size = 23; x.textAlign = 'left';
      const hOf = (it, sz) => { font(x, 400, sz, FI); return 62 + (wrap(x, strip(it.what), W - 2 * P - 48).length + wrap(x, strip(it.how), W - 2 * P - 48).length) * sz * 1.36 + 64; };
      while (size > 16 && items.reduce((h, it) => h + hOf(it, size) + 14, 0) > y1 - y0) size--;
      let y = y0; items.forEach(it => { const hh = hOf(it, size); if (y + hh > y1 + 4) return; panel(x, P, y, W - 2 * P, hh); x.fillStyle = '#ffa24c'; rr(x, P, y + 18, 7, hh - 36, 3); x.fill();
        font(x, 700, 32, FB); x.fillStyle = TXT; x.fillText(strip(it.title).toUpperCase(), P + 26, y + 46); x.textAlign = 'right'; font(x, 500, 24, FM); x.fillStyle = Y; x.fillText('≈ ' + secs(it.gain), W - P - 22, y + 44); x.textAlign = 'left';
        let yy = y + 78; font(x, 600, 16, FI); x.fillStyle = MUTE; x.fillText('QUÉ PASÓ', P + 26, yy); yy += size * 1.3; font(x, 400, size, FI); x.fillStyle = '#dfe4f0'; yy = para(x, strip(it.what), P + 26, yy, W - 2 * P - 48, size * 1.36) + 6;
        font(x, 600, 16, FI); x.fillStyle = Y; x.fillText('CÓMO MEJORARLO', P + 26, yy); yy += size * 1.3; font(x, 400, size, FI); x.fillStyle = TXT; para(x, strip(it.how), P + 26, yy, W - 2 * P - 48, size * 1.36);
        y += hh + 14; });
    }]);
    if (L.beaten.length || L.ahead.length) defs.push(['Aprendizajes · ' + short(D.name), 'En qué le han ganado', (x, y0, y1, sq) => {
      let y = y0; x.textAlign = 'left';
      L.ahead.slice(0, sq ? 1 : 2).forEach(a => { font(x, 400, 22, FI); const ls = wrap(x, strip(a.txt), W - 2 * P - 44), hh = ls.length * 30 + 30; if (y + hh > y1) return; rr(x, P, y, W - 2 * P, hh, 16); x.fillStyle = 'rgba(0,150,255,.14)'; x.fill(); x.strokeStyle = 'rgba(0,150,255,.45)'; x.lineWidth = 1.5; x.stroke(); x.fillStyle = '#e3e7f2'; ls.forEach((l, i) => x.fillText(l, P + 22, y + 36 + i * 30)); y += hh + 14; });
      const rows = L.beaten.slice(0, sq ? 5 : 10); if (!rows.length) return; const cD = W - P - 20, cB = cD - 150, cM = cB - 330;
      font(x, 600, 17, FI); x.fillStyle = MUTE; x.fillText('MEDIDA', P + 20, y + 24); x.textAlign = 'right'; x.fillText(short(D.name, 12).toUpperCase(), cM, y + 24); x.fillText('EL MEJOR', cB, y + 24); x.fillText('DIF.', cD, y + 24); y += 38;
      const rh = Math.min(78, (y1 - y) / rows.length);
      rows.forEach(b => { rr(x, P, y, W - 2 * P, rh - 8, 12); x.fillStyle = PANEL; x.fill(); const by = y + (rh - 8) / 2 + 8; x.textAlign = 'left'; font(x, 600, Math.min(23, rh * 0.34), FI); x.fillStyle = TXT; x.fillText(clip(x, b.label, cM - 150 - P - 20), P + 20, by);
        x.textAlign = 'right'; font(x, 500, Math.min(22, rh * 0.32), FM); x.fillStyle = TXT; x.fillText(strip(b.mine), cM, by); x.fillStyle = Y; x.fillText(strip(b.bestV), cB, by - (rh > 60 ? 8 : 0)); if (rh > 60) { font(x, 400, 16, FI); x.fillStyle = MUTE; x.fillText(clip(x, b.best, 300), cB, by + 14); }
        font(x, 500, Math.min(22, rh * 0.32), FM); x.fillStyle = BAD; x.fillText(strip(b.diff), cD, by); y += rh; });
    }]);
    return defs;
  }


  // ---------- láminas de la fila de box: rendimiento de cada kart y qué kart llevó cada uno ----------
  function kartDefs(D) {
    const B = D.bx, KM = B.model, { sg, ord, R } = D, defs = [], kq = {}; KM.karts.forEach(k => { kq[k.kart] = k; });
    const kcol = k => { const q = kq[k]; return !q ? MUTE : q.effect < -0.08 ? GOOD : q.effect > 0.08 ? '#ffa24c' : TXT; };
    defs.push(['Karts de la carrera', 'Rendimiento de cada kart', (x, y0, y1, sq) => {
      const rows = KM.karts.slice(0, sq ? 9 : 16), hh = 36, rh = Math.min(74, (y1 - y0 - hh - 62) / rows.length), maxK = Math.max(0.05, ...KM.karts.map(k => Math.abs(k.effect))), bx = P + 300, bw = 300, mid = bx + bw / 2;
      font(x, 600, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('KART', P + 20, y0 + 22); x.fillText('S POR VUELTA', P + 120, y0 + 22); x.fillText('LO LLEVARON', bx + bw + 30, y0 + 22); let y = y0 + hh;
      rows.forEach(k => { rr(x, P, y, W - 2 * P, rh - 6, 12); x.fillStyle = PANEL; x.fill(); const by = y + (rh - 6) / 2 + 9;
        x.textAlign = 'left'; font(x, 700, Math.min(36, rh * 0.5), FB); x.fillStyle = kcol(k.kart); x.fillText(k.kart, P + 20, by + 2);
        font(x, 500, Math.min(24, rh * 0.36), FM); x.fillStyle = k.effect < -0.03 ? GOOD : k.effect > 0.03 ? '#ffa24c' : TXT; x.fillText(sg(k.effect), P + 120, by);
        x.fillStyle = 'rgba(255,255,255,.08)'; rr(x, bx, by - 14, bw, 12, 6); x.fill(); x.fillStyle = k.effect < 0 ? GOOD : '#ffa24c'; const wv = Math.abs(k.effect) / maxK * (bw / 2 - 4); rr(x, k.effect < 0 ? mid - wv : mid, by - 14, Math.max(3, wv), 12, 6); x.fill(); x.fillStyle = MUTE; x.fillRect(mid - 1, by - 20, 2, 24);
        font(x, 400, Math.min(20, rh * 0.3), FI); x.fillStyle = '#c9d0e0'; x.fillText(clip(x, k.drivers.join(', ') + ' · ' + k.laps + ' v', W - P - 20 - (bx + bw + 30)), bx + bw + 30, by); y += rh; });
      font(x, 400, 20, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, `Segundos por vuelta frente al kart medio, descontando el nivel de quien lo llevó (barra a la izquierda = más rápido). Karts reconstruidos con la fila de box: ${B.n} de reserva.`, P, y + 22, W - 2 * P, 27, 2);
    }]);
    defs.push(['Karts de la carrera', 'Qué kart llevó cada piloto', (x, y0, y1, sq) => {
      const rows = R.entries.filter(e => KM.drivers.some(d => d.e === e)).slice(0, sq ? 8 : 12), hh = 36, rh = Math.min(82, (y1 - y0 - hh - 62) / rows.length), cR = W - P - 20, cL = cR - 170, cN = P + 92, cK = P + 360;
      font(x, 600, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('POS', P + 20, y0 + 22); x.fillText('PILOTO', cN, y0 + 22); x.fillText('KARTS', cK, y0 + 22); x.textAlign = 'right'; x.fillText('SUERTE', cL, y0 + 22); x.fillText('SIN EL KART', cR, y0 + 22); let y = y0 + hh;
      rows.forEach(e => { const d = KM.drivers.find(v => v.e === e), mine = e === D.me; rr(x, P, y, W - 2 * P, rh - 6, 12); x.fillStyle = mine ? 'rgba(232,255,0,.15)' : PANEL; x.fill(); if (mine) { x.strokeStyle = Y; x.lineWidth = 2; x.stroke(); }
        const by = y + (rh - 6) / 2 + 9; x.textAlign = 'left'; font(x, 700, Math.min(34, rh * 0.44), FB); x.fillStyle = mine ? Y : TXT; x.fillText(e.pos != null ? e.pos + 'º' : '', P + 20, by + 1);
        font(x, 600, Math.min(24, rh * 0.32), FI); x.fillStyle = TXT; x.fillText(clip(x, e.name, cK - cN - 16), cN, by);
        let kx = cK; e.stints.map(st => B.karts.get(e)[st.idx]).filter(v => v != null).slice(0, 5).forEach((k, i) => { font(x, 700, Math.min(28, rh * 0.38), FB); if (i) { x.fillStyle = MUTE; x.fillText('›', kx, by); kx += 22; } x.fillStyle = kcol(k); x.fillText(k, kx, by); kx += x.measureText(k).width + 12; });
        x.textAlign = 'right'; font(x, 500, Math.min(23, rh * 0.32), FM); x.fillStyle = d.luck < -0.03 ? GOOD : d.luck > 0.03 ? '#ffa24c' : TXT; x.fillText(sg(d.luck), cL, by); x.fillStyle = TXT; x.fillText(sg(d.level) + '  ' + ord(KM.drivers.indexOf(d) + 1), cR, by); y += rh; });
      font(x, 400, 20, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, 'Suerte = calidad media de los karts que le tocaron (negativo = mejores). Sin el kart = su ritmo frente al resto con un kart medio, y su puesto. Verde = kart bueno; naranja = kart malo.', P, y + 22, W - 2 * P, 27, 2);
    }]);
    return defs;
  }


  // ---------- láminas de «Mismo kart»: el titular frente a otro piloto con el mismo coche ----------
  function sameDefs(D) {
    const X = D.sk, du = X.duel, { f3, sg, secs } = D, defs = [], short = (n, k) => n.length > (k || 14) ? n.slice(0, (k || 14) - 1) + '…' : n;
    defs.push(['Mismo kart', `${short(D.name)} frente a ${short(du.n)}`, (x, y0, y1, sq) => {
      const rows = du.rows.slice(0, sq ? 1 : 2), gap = 20, bh = (y1 - y0 - gap * (rows.length - 1) - 8) / rows.length, cB = W - P - 190, cA = cB - 220, cD = W - P - 24; let y = y0;
      rows.forEach(r => { panel(x, P, y, W - 2 * P, bh); rr(x, P + 22, y + 20, 150, 60, 14); x.fillStyle = Y; x.fill(); x.fillStyle = '#0a1020'; x.textAlign = 'center'; font(x, 600, 14, FI); x.fillText('KART', P + 97, y + 40); font(x, 700, 30, FB); x.fillText(r.k, P + 97, y + 70);
        x.textAlign = 'left'; font(x, 400, 19, FI); x.fillStyle = MUTE; x.fillText(clip(x, `${short(D.name)}: v. ${r.a.n0}–${r.a.n1} (${r.a.nClean} limpias)`, cA - 110 - P - 190), P + 190, y + 42); x.fillText(clip(x, `${short(du.n)}: v. ${r.b.n0}–${r.b.n1} (${r.b.nClean} limpias)`, cA - 110 - P - 190), P + 190, y + 68);
        x.textAlign = 'right'; font(x, 700, 24, FB); x.fillStyle = TXT; x.fillText(short(D.name, 11).toUpperCase(), cA, y + 58); x.fillText(short(du.n, 11).toUpperCase(), cB, y + 58); font(x, 600, 16, FI); x.fillStyle = MUTE; x.fillText('DIF.', cD, y + 56);
        const list = D.skRows.filter(([l, f]) => r.a[f] != null && r.b[f] != null), fair = r.a.d != null && r.b.d != null ? r.a.d - r.b.d : null, noteH = 78, rh = Math.min(64, (bh - 96 - noteH) / list.length); let yy = y + 96;
        list.forEach(([lab, f, dec]) => { const a = r.a[f], b = r.b[f], df = a - b, fm = v => f === 'sd' ? '±' + v.toFixed(3).replace('.', ',') : f === 'd' ? sg(v) : f3(v), by = yy + rh / 2 + 8;
          x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; x.beginPath(); x.moveTo(P + 22, yy); x.lineTo(W - P - 22, yy); x.stroke();
          x.textAlign = 'left'; font(x, 500, Math.min(23, rh * 0.42), FI); x.fillStyle = '#d7dcea'; x.fillText(lab, P + 24, by);
          x.textAlign = 'right'; font(x, 500, Math.min(26, rh * 0.46), FM); x.fillStyle = df < -0.0005 ? Y : TXT; x.fillText(fm(a), cA, by); x.fillStyle = df > 0.0005 ? Y : TXT; x.fillText(fm(b), cB, by);
          font(x, 500, Math.min(21, rh * 0.38), FM); x.fillStyle = Math.abs(df) < 0.0005 ? MUTE : df < 0 ? GOOD : BAD; x.fillText(sg(df, dec), cD, by); yy += rh; });
        font(x, 500, 21, FI); x.textAlign = 'left'; x.fillStyle = Y; x.fillRect(P + 22, y + bh - noteH + 8, 6, 46); x.fillStyle = TXT;
        para(x, fair == null ? '' : Math.abs(fair) < 0.05 ? `Descontando cómo estaba la pista en cada momento: empate técnico (${sg(fair)} s por vuelta).` : `Descontando cómo estaba la pista en cada momento, ${fair < 0 ? D.name : du.n} fue ${secs(fair)} por vuelta más rápido con este kart.`, P + 42, y + bh - noteH + 28, W - 2 * P - 70, 28, 2); y += bh + gap; });
    }]);
    if (X.vsAll.length > 1) defs.push(['Mismo kart', `${short(D.name)} frente a quien llevó sus karts`, (x, y0, y1, sq) => {
      const rows = X.vsAll.slice(0, sq ? 6 : 10), hh = 38, rh = Math.min(96, (y1 - y0 - hh - 70) / rows.length), cR = W - P - 20, cP = cR - 190, cV = cP - 170, cK = P + 330;
      font(x, 600, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('PILOTO', P + 20, y0 + 24); x.fillText('KART', cK, y0 + 24); x.textAlign = 'right'; x.fillText('V. RÁPIDA', cV, y0 + 24); x.fillText('RITMO', cP, y0 + 24); x.fillText('VS. RESTO', cR, y0 + 24); let y = y0 + hh;
      rows.forEach(v => { rr(x, P, y, W - 2 * P, rh - 8, 14); x.fillStyle = PANEL; x.fill(); const by = y + (rh - 8) / 2 + 2; x.textAlign = 'left'; font(x, 600, Math.min(27, rh * 0.32), FI); x.fillStyle = TXT; x.fillText(clip(x, v.n, cK - P - 40), P + 20, by);
        font(x, 500, 18, FI); x.fillStyle = v.d == null ? MUTE : Math.abs(v.d) < 0.05 ? MUTE : v.d < 0 ? GOOD : BAD; x.fillText(v.d == null ? '' : Math.abs(v.d) < 0.05 ? 'empate técnico' : v.d < 0 ? 'gana ' + short(D.name) : 'gana ' + short(v.n), P + 20, by + 26);
        font(x, 700, Math.min(30, rh * 0.36), FB); x.fillStyle = Y; x.fillText(v.ks.join(', '), cK, by + 10);
        x.textAlign = 'right'; font(x, 500, Math.min(24, rh * 0.3), FM); [[v.best, cV, 3], [v.pace, cP, 3], [v.d, cR, 2]].forEach(([d, cx, dec]) => { x.fillStyle = d == null || Math.abs(d) < 0.005 ? TXT : d < 0 ? GOOD : BAD; x.fillText(sg(d, dec), cx, by + 10); }); y += rh; });
      font(x, 400, 20, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, `Diferencias «${short(D.name)} menos el otro» con el mismo kart (verde = ${short(D.name)} más rápido). Vs. resto = ritmo comparado con lo que rodaba la parrilla en esas mismas vueltas; decide el resultado.`, P, y + 22, W - 2 * P, 27, 2);
    }]);
    return defs;
  }

  // ---------- láminas de «Karts del día» y «Pilotos» (rankings del periodo elegido) ----------
  // paginar una tabla: cuántas filas caben por lámina según el formato
  const perPage = (H, post, story, sqr) => H <= 1080 ? sqr : post;   // la historia usa la misma zona central que la publicación (márgenes seguros de Instagram)
  function chunk(list, n) { const out = []; for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n)); return out; }
  function pill(x, a, by, text, col, px) { px = px || 17; font(x, 600, px, FI); const w = x.measureText(text).width + px * 1.3, h = px + 13; rr(x, a, by - px - 4, w, h, h / 2); x.strokeStyle = col; x.lineWidth = 2; x.stroke(); x.fillStyle = col; x.textAlign = 'left'; x.fillText(text, a + px * 0.65, by); return w; }
  function coverHead(x, D, kick, sq) {
    let y = sq ? 190 : 236; font(x, 600, 30, FB); x.fillStyle = Y; x.textAlign = 'left'; x.fillText(kick.toUpperCase().split('').join(' '), P, y);
    const tl = D.circuit.toUpperCase(), px = fit(x, tl, 700, FB, sq ? 96 : 124, 54, W - 2 * P); x.fillStyle = TXT; y += px * 0.95 + 4; x.fillText(tl, P, y);
    font(x, 500, 28, FI); x.fillStyle = MUTE; y += 44; x.fillText(clip(x, D.sub, W - 2 * P), P, y); return y;
  }
  function kartsRankDefs(D, H) {
    const K = D.K, defs = [], sq = H <= 1080;
    // 1 · portada: los mejores / los más lentos
    defs.push(['', '', (x, y0, y1, sq) => {
      let y = coverHead(x, D, 'Karts del día', sq) + (sq ? 28 : 46);
      const gap = 20, cw = (W - 2 * P - gap) / 2, bh = sq ? 330 : 470, n = Math.max(K.best.length, K.worst.length, 1), rh = (bh - 74) / n;
      [[K.best, 'LOS MEJORES KARTS', true], [K.worst, 'LOS KARTS MÁS LENTOS', false]].forEach(([list, lab, good], c) => {
        const a = P + c * (cw + gap); rr(x, a, y, cw, bh, 28);
        if (good) { const g = x.createLinearGradient(a, y, a + cw, y + bh); g.addColorStop(0, Y); g.addColorStop(1, '#b8d400'); x.fillStyle = g; x.fill(); } else { x.fillStyle = 'rgba(255,95,95,.10)'; x.fill(); x.strokeStyle = 'rgba(255,120,80,.55)'; x.lineWidth = 2; x.stroke(); }
        const ink = good ? '#0a1020' : TXT; font(x, 600, 22, FI); x.fillStyle = good ? '#0a1020' : '#ffa24c'; x.textAlign = 'left'; x.fillText(lab, a + 28, y + 46);
        list.forEach((k, i) => { const by = y + 70 + i * rh + rh / 2; if (i) { x.strokeStyle = good ? 'rgba(10,16,32,.18)' : LINE; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a + 24, by - rh / 2); x.lineTo(a + cw - 24, by - rh / 2); x.stroke(); }
          x.textAlign = 'left'; font(x, 700, Math.min(sq ? 74 : 104, rh * 0.82), FB); x.fillStyle = ink; x.fillText(k.kart, a + 26, by + rh * 0.27);
          x.textAlign = 'right'; font(x, 600, Math.min(34, rh * 0.32), FM); x.fillStyle = ink; x.fillText(D.fmt(k.effect) + ' s', a + cw - 26, by - (k.p != null ? 4 : -10));
          if (k.p != null) { font(x, 500, Math.min(20, rh * 0.2), FI); x.fillStyle = good ? '#27300a' : MUTE; x.fillText((good ? 'top ' : K.topN + ' peores: ') + (good ? K.topN + ': ' : '') + Math.round(k.p * 100) + ' %', a + cw - 26, by + 26); } });
        if (!list.length) { font(x, 400, 22, FI); x.fillStyle = good ? '#0a1020' : MUTE; x.fillText('Sin karts claros', a + 28, y + 110); } });
      y += bh + 20;
      const tw = (W - 2 * P - 40) / 3, th = sq ? 132 : 160;
      if (y + th < y1) { stat(x, P, y, tw, th, 'Vuelta rápida', D.fmtT(K.vr.t), `kart ${K.vr.k}${K.vr.d ? ' · ' + K.vr.d : ''}`, 50);
        stat(x, P + tw + 20, y, tw, th, 'Mejor media 5 v', K.b5 ? D.fmtT(K.b5.t) : '–', K.b5 ? 'kart ' + K.b5.k : '', 50);
        stat(x, P + 2 * tw + 40, y, tw, th, 'Del mejor al peor', K.spread.toFixed(2).replace('.', ',') + ' s', 'por vuelta', 50); y += th + 20; }
      if (!sq && y + 60 < y1) { font(x, 400, 22, FI); x.fillStyle = MUTE; x.textAlign = 'left';
        para(x, K.weak ? 'Ranking orientativo: con estas sesiones aún cuesta separar el kart del piloto. Los porcentajes ya lo tienen en cuenta: fíate solo de los altos.' : `Segundos por vuelta frente a un kart medio (negativo = más rápido), con el nivel de cada piloto descontado (${D.methodTxt}).`, P, y + 30, W - 2 * P, 30, 3); }
    }]);
    // 2 · ranking completo, en tantas láminas como haga falta
    const KPP = 36, pages = chunk(K.list, KPP);
    pages.forEach((rows, pi) => defs.push(['Ranking de karts' + (pages.length > 1 ? ` · ${pi + 1} de ${pages.length}` : ''), 'Ranking de karts', (x, y0, y1, sq) => {
      const hh = 34, foot = pi === pages.length - 1 ? 82 : 6, rh = Math.min(76, (y1 - y0 - hh - foot) / Math.max(rows.length, 8)), maxK = Math.max(0.05, ...K.list.map(k => Math.abs(k.effect)));
      const cN = P + 18, cK = P + 66, cC = P + 150, bx = D.etqK !== false ? P + 330 : P + 200, bw = D.etqK !== false ? 190 : 300, mid = bx + bw / 2, cV = P + 620, cT = P + 722, cF = P + 798, cR = W - P - 18;
      font(x, 600, 16, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('#', cN, y0 + 22); x.fillText('KART', cK, y0 + 22); if (D.etqK !== false) x.fillText('CLASE', cC, y0 + 22); x.fillText('VENTAJA (S/VUELTA)', bx, y0 + 22);
      x.textAlign = 'right'; if (K.hasP) x.fillText('TOP ' + K.topN, cT, y0 + 22); x.textAlign = 'center'; x.fillText('FIAB.', cF, y0 + 22); x.textAlign = 'right'; x.fillText('V. RÁPIDA', cR, y0 + 22);
      let y = y0 + hh; rows.forEach(k => { const top = k.i < 3; rr(x, P, y, W - 2 * P, rh - 6, 12); x.fillStyle = top ? 'rgba(232,255,0,.10)' : PANEL; x.fill(); if (k.i === 0) { x.strokeStyle = Y; x.lineWidth = 2; x.stroke(); }
        const by = y + (rh - 6) / 2 + 8; x.textAlign = 'left'; font(x, 500, Math.min(20, rh * 0.3), FM); x.fillStyle = MUTE; x.fillText(String(k.i + 1), cN, by);
        font(x, 700, Math.min(38, rh * 0.56), FB); x.fillStyle = k.col; x.fillText(k.kart, cK, by + 4);
        if (D.etqK !== false) pill(x, cC, by, k.cls, k.clsCol, Math.min(17, rh * 0.26));
        x.fillStyle = 'rgba(255,255,255,.08)'; rr(x, bx, by - 13, bw, 12, 6); x.fill(); const wv = Math.abs(k.effect) / maxK * (bw / 2 - 4); x.fillStyle = k.effect < 0 ? GOOD : '#ffa24c'; rr(x, k.effect < 0 ? mid - wv : mid, by - 13, Math.max(3, wv), 12, 6); x.fill(); x.fillStyle = MUTE; x.fillRect(mid - 1, by - 19, 2, 24);
        x.textAlign = 'right'; font(x, 600, Math.min(24, rh * 0.34), FM); x.fillStyle = k.col; x.fillText(D.fmt(k.effect), cV, by);
        if (K.hasP) { font(x, 600, Math.min(22, rh * 0.32), FM); x.fillStyle = k.pTop >= 0.7 ? GOOD : k.pTop >= 0.3 ? '#a6e36a' : DIM; x.fillText(Math.round(k.pTop * 100) + ' %', cT, by); }
        x.textAlign = 'center'; font(x, 600, Math.min(18, rh * 0.28), FI); x.fillStyle = k.conf === 'Alta' ? GOOD : k.conf === 'Media' ? '#4cc3ff' : '#ffa24c'; x.fillText(k.conf, cF, by);
        x.textAlign = 'right'; font(x, 500, Math.min(22, rh * 0.32), FM); x.fillStyle = k.vrBest ? '#b38cff' : TXT; x.fillText(D.fmtT(k.best), cR, by); y += rh; });
      if (pi === pages.length - 1) { font(x, 400, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, `Barra a la izquierda y verde = kart más rápido que la media. ${K.hasP ? `Top ${K.topN} = probabilidad de que esté de verdad entre los ${K.topN} mejores. ` : ''}Fiabilidad alta = lo que se ve es sobre todo kart (3+ pilotos distintos). En morado, la vuelta rápida del periodo.`, P, y + 22, W - 2 * P, 22, 3); }
    }, true]));
    return defs;
  }
  function pilotsRankDefs(D, H) {
    const Q = D.Q, defs = [], L = Q.list;
    // 1 · portada con el podio
    defs.push(['', '', (x, y0, y1, sq) => {
      let y = coverHead(x, D, 'Ranking de pilotos', sq) + (sq ? 26 : 40);
      const pod = L.slice(0, 3), h1 = sq ? 160 : 210, h2 = sq ? 108 : 136;
      pod.forEach((d, i) => { const hh = i ? h2 : h1; rr(x, P, y, W - 2 * P, hh, 26);
        if (!i) { const g = x.createLinearGradient(P, y, W - P, y + hh); g.addColorStop(0, Y); g.addColorStop(1, '#b8d400'); x.fillStyle = g; x.fill(); } else { x.fillStyle = PANEL; x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.5; x.stroke(); }
        const ink = i ? TXT : '#0a1020', by = y + hh / 2; x.fillStyle = i ? Y : ink; x.textAlign = 'left'; font(x, 700, i ? 76 : 120, FB); x.fillText((i + 1) + 'º', P + 28, by + (i ? 26 : 42));
        const nx = P + (i ? 150 : 210), rw = i ? 190 : 230; fit(x, d.name, 700, FB, i ? 54 : 78, 30, W - P - 40 - nx - rw); x.fillStyle = ink; x.fillText(d.name, nx, by + (i ? 6 : 8));
        font(x, 500, i ? 21 : 24, FI); x.fillStyle = i ? MUTE : '#27300a'; x.fillText(clip(x, `${D.etqP !== false ? d.cls[0] + (d.cat ? ' · ' : '') : ''}${d.cat ? d.cat : ''}${D.etqP !== false || d.cat ? ' · ' : ''}VR ${D.fmtT(d.best)}${d.b5 != null ? ' · 5 v ' + D.fmtT(d.b5) : ''}`, W - P - 40 - nx - rw), nx, by + (i ? 38 : 48));
        x.textAlign = 'right'; font(x, 600, i ? 34 : 44, FM); x.fillStyle = ink; x.fillText(D.fmt(d.skill), W - P - 28, by + (i ? 8 : 10)); font(x, 500, 18, FI); x.fillStyle = i ? MUTE : '#27300a'; x.fillText('s por vuelta', W - P - 28, by + (i ? 36 : 42));
        y += hh + 16; });
      if (y + 140 < y1) { const tw = (W - 2 * P - 40) / 3, th = sq ? 128 : 150;
        stat(x, P, y + 8, tw, th, 'Pilotos', String(L.length), Q.nSesTxt, 56);
        stat(x, P + tw + 20, y + 8, tw, th, 'Vuelta rápida', D.fmtT(Q.vr.best), Q.vr.name, 50);
        stat(x, P + 2 * tw + 40, y + 8, tw, th, 'Mejor media 5 v', Q.b5 ? D.fmtT(Q.b5.b5) : '–', Q.b5 ? Q.b5.name : '', 50); y += th + 28; }
      if (!sq && y + 70 < y1) { font(x, 400, 22, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, 'Nivel = segundos por vuelta frente al piloto medio (negativo = más rápido), medido kart a kart y descontando la calidad de cada kart, el peso y cómo estaba la pista.', P, y + 24, W - 2 * P, 30, 3); }
    }]);
    // 2 · destacados
    if (Q.aw.length) defs.push(['Destacados', 'Los que lo han merecido', (x, y0, y1, sq) => {
      const list = Q.aw.slice(0, sq ? 4 : 8), rows = Math.ceil(list.length / 2), gap = 16, cw = (W - 2 * P - gap) / 2, chh = Math.min(260, (y1 - y0 - 6 - gap * (rows - 1)) / rows);
      list.forEach((a, i) => { const ax = P + (i % 2) * (cw + gap), ay = y0 + Math.floor(i / 2) * (chh + gap); panel(x, ax, ay, cw, chh); x.fillStyle = Y; rr(x, ax, ay + 22, 6, 30, 3); x.fill();
        x.textAlign = 'left'; font(x, 600, 19, FI); x.fillStyle = MUTE; x.fillText(clip(x, a.t.toUpperCase(), cw - 60), ax + 24, ay + 44);
        const tall = chh > 236, yN = tall ? 102 : 92, yV = tall ? 144 : 128, yW = tall ? 180 : 160;
        fit(x, a.who, 700, FB, 50, 20, cw - 52); x.fillStyle = TXT; x.fillText(a.who, ax + 24, ay + yN);
        font(x, 600, 28, FM); x.fillStyle = Y; x.fillText(a.val, ax + 24, ay + yV);
        if (chh > yW + 10) { font(x, 400, 18, FI); x.fillStyle = '#c9d0e0'; para(x, a.why, ax + 24, ay + yW, cw - 48, 23, Math.max(1, Math.floor((chh - yW + 8) / 23))); } });
    }]);
    // 3 · ranking completo
    const n = 32, pages = chunk(L, n);
    pages.forEach((rows, pi) => defs.push(['Ranking de pilotos' + (pages.length > 1 ? ` · ${pi + 1} de ${pages.length}` : ''), 'Ranking de pilotos', (x, y0, y1, sq) => {
      const hh = 34, foot = pi === pages.length - 1 ? 62 : 6, rh = Math.min(92, (y1 - y0 - hh - foot) / Math.max(rows.length, 7)), cN = P + 18, cP = P + 70, cL = P + 520, cS = P + 630, cRi = P + 735, cSu = P + 840, cR = W - P - 18;
      font(x, 600, 16, FI); x.fillStyle = MUTE; x.textAlign = 'left'; x.fillText('#', cN, y0 + 22); x.fillText(D.etqP !== false ? 'PILOTO · CLASE · KARTS' : 'PILOTO · KARTS', cP, y0 + 22); x.textAlign = 'right'; x.fillText('NIVEL', cL, y0 + 22); x.fillText('VELOC.', cS, y0 + 22); x.fillText('RITMO', cRi, y0 + 22); x.fillText('SUERTE', cSu, y0 + 22); x.fillText('V. RÁPIDA', cR, y0 + 22);
      let y = y0 + hh; rows.forEach(d => { rr(x, P, y, W - 2 * P, rh - 6, 12); x.fillStyle = d.i < 3 ? 'rgba(232,255,0,.10)' : PANEL; x.fill(); if (d.i === 0) { x.strokeStyle = Y; x.lineWidth = 2; x.stroke(); }
        const b1 = y + (rh - 6) * 0.42 + 6, b2 = y + (rh - 6) * 0.80 + 4; x.textAlign = 'left'; font(x, 700, Math.min(30, rh * 0.38), FB); x.fillStyle = d.i < 3 ? Y : MUTE; x.fillText(String(d.i + 1), cN, b1 + 6);
        font(x, 600, Math.min(25, rh * 0.3), FI); x.fillStyle = TXT; x.fillText(clip(x, d.name + (d.cat ? '  ' : ''), cL - 110 - cP), cP, b1);
        if (d.cat) { const nw = Math.min(x.measureText(d.name + '  ').width, cL - 110 - cP); font(x, 500, 16, FI); x.fillStyle = DIM; x.fillText(d.cat, cP + nw, b1); }
        let kx = cP; if (D.etqP !== false) { font(x, 600, Math.min(17, rh * 0.22), FI); x.fillStyle = d.cls[1]; x.fillText(d.cls[0].toUpperCase(), cP, b2); kx += x.measureText(d.cls[0].toUpperCase()).width + 18; }
        d.karts.forEach(k => { font(x, 700, Math.min(21, rh * 0.27), FB); const t = k.k + (k.n > 1 ? '×' + k.n : ''), w = x.measureText(t).width; if (kx + w > cR) return; x.fillStyle = k.col; x.fillText(t, kx, b2); kx += w + 12; });
        x.textAlign = 'right'; font(x, 700, Math.min(25, rh * 0.32), FM); x.fillStyle = d.skill < -0.15 ? GOOD : d.skill > 0.15 ? '#ffa24c' : TXT; x.fillText(D.fmt(d.skill), cL, b1);
        font(x, 500, Math.min(21, rh * 0.27), FM); x.fillStyle = TXT; x.fillText(d.spd == null ? '–' : D.fmt(d.spd), cS, b1); x.fillText(d.rit == null ? '–' : D.fmt(d.rit), cRi, b1);
        x.fillStyle = d.luck == null ? MUTE : d.luck <= -0.08 ? GOOD : d.luck >= 0.08 ? '#ffa24c' : TXT; x.fillText(d.luck == null ? '–' : D.fmt(d.luck), cSu, b1);
        x.fillStyle = d.vrBest ? '#b38cff' : TXT; x.fillText(D.fmtT(d.best), cR, b1); y += rh; });
      if (pi === pages.length - 1) { font(x, 400, 17, FI); x.fillStyle = MUTE; x.textAlign = 'left'; para(x, 'Nivel, velocidad y ritmo en s por vuelta frente al piloto medio (negativo = más rápido). Suerte = calidad media de los karts que le tocaron (negativo = karts buenos). Karts con el color del ranking de karts; ×2 = tandas con ese kart.', P, y + 22, W - 2 * P, 22, 2); }
    }, true]));
    return defs;
  }
  const RGROUPS = [['kportada', 'Karts: los mejores y los más lentos', D => !!D.K], ['ktabla', 'Karts: ranking completo', D => !!D.K], ['pportada', 'Pilotos: podio', D => !!D.Q && D.Q.list.length > 0], ['pdest', 'Pilotos: destacados', D => !!D.Q && D.Q.aw.length > 0], ['ptabla', 'Pilotos: ranking completo', D => !!D.Q && D.Q.list.length > 0], ['ayuda', 'Ayuda: cómo se calcula', () => true]];
  function buildRank(D, sel, H) {
    let defs = [];
    if (D.K) { const kd = kartsRankDefs(D, H); if (sel.kportada) defs.push(kd[0]); if (sel.ktabla) defs = defs.concat(kd.slice(1)); }
    if (D.Q && D.Q.list.length) { const pd = pilotsRankDefs(D, H), hasAw = D.Q.aw.length > 0; if (sel.pportada) defs.push(pd[0]); if (sel.pdest && hasAw) defs.push(pd[1]); if (sel.ptabla) defs = defs.concat(pd.slice(hasAw ? 2 : 1)); }
    if (sel.ayuda && defs.length) { const keys = []; if (sel.kportada || sel.ktabla) keys.push('kventaja', 'ktop', 'kfiab'); if (D.etqK !== false) keys.push('kclase'); if (sel.pportada || sel.pdest || sel.ptabla) keys.push('pnivel', 'pvel', 'psuerte'); if (D.etqP !== false) keys.push('pclase'); keys.push('vueltas', 'metodo'); defs = defs.concat(helpDefs(Object.assign({}, D, { used: null }), keys)); }
    return defs.map((d, i) => frame(D, H, i, defs.length, d[0], d[1], d[2], d[3]));
  }

  // ---------- qué se exporta: bloques que se pueden combinar ----------
  const GROUPS = [['carrera', 'Resumen de la carrera', D => !!D.G], ['piloto', 'Análisis del piloto', D => !!D.me], ['cara', 'Cara a cara con rivales', D => !!D.me && D.HA && D.HA.length > 0], ['vueltas', 'Vuelta a vuelta y tandas', D => !!D.lapx], ['aprende', 'Aprendizajes', D => !!D.learn], ['karts', 'Karts de la carrera', D => !!D.bx], ['mismo', 'Mismo kart', D => !!D.sk], ['ayuda', 'Ayuda: cómo se calcula', () => true]];
  const HELP_KEYS = { carrera: ['ritmo', 'ataque', 'confort', 'vr', 'b3', 'regularidad', 'paradas', 'dist'], piloto: ['ritmo', 'vr', 'b3', 'ataque', 'confort', 'resto', 'regularidad', 'paradas'], cara: ['ataque', 'confort', 'margen', 'ritmo', 'meta'], vueltas: ['ritmo', 'ataque', 'confort', 'margen', 'b3', 'franja', 'racha', 'regular', 'clavadas', 'tanda'], aprende: ['ritmo', 'ataque', 'confort', 'margen', 'lentas', 'paradas', 'regularidad'], karts: ['fila', 'kartq', 'suerte', 'sinkart', 'resto'], mismo: ['mismokart', 'resto', 'ritmo', 'vr', 'ataque', 'confort', 'b3', 'regularidad'] };
  function build(D, sel, H) {
    let defs = [];
    if (sel.carrera && D.G) defs = defs.concat(raceDefs(D));
    if (D.me && (sel.piloto || sel.cara)) pilotDefs(D).forEach(d => { const g = d[0] === 'Cara a cara' || d[0] === 'Frente a la parrilla' ? 'cara' : 'piloto'; if (sel[g]) defs.push(d); });
    if (sel.vueltas && D.lapx) defs = defs.concat(lapDefs(D));
    if (sel.aprende && D.learn) defs = defs.concat(learnDefs(D));
    if (sel.karts && D.bx) defs = defs.concat(kartDefs(D));
    if (sel.mismo && D.sk) defs = defs.concat(sameDefs(D));
    if (sel.ayuda && defs.length) { const keys = []; ['carrera', 'piloto', 'cara', 'vueltas', 'aprende', 'karts', 'mismo'].forEach(g => { if (sel[g]) (g === 'cara' && D.f2fK ? ['ataqueseq', 'confortseq', 'margen', 'ritmo', 'meta', 'ataque', 'confort'] : HELP_KEYS[g]).forEach(k => { if (!keys.includes(k)) keys.push(k); }); });
      const onlyRace = !sel.piloto && !sel.cara && !sel.vueltas && !sel.aprende; defs = defs.concat(helpDefs(onlyRace ? Object.assign({}, D, { used: null }) : D, keys)); }
    return defs.map((d, i) => frame(D, H, i, defs.length, d[0], d[1], d[2], d[3]));
  }
  let cur = null, urls = [];
  // preset = lista de bloques marcados al abrir, p. ej. ['cara', 'ayuda']
  async function open(D, modal, preset) {
    const RK = !!D.rank, box = modal.box, avail = (RK ? RGROUPS : GROUPS).filter(g => g[2](D)), sel = {}; avail.forEach(g => { sel[g[0]] = (preset || (RK ? avail.map(a => a[0]) : ['piloto', 'cara', 'vueltas', 'aprende', 'ayuda'])).includes(g[0]); });
    cur = { D, fmt: (cur && cur.fmt) || 'post', sel };
    const slug = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const head = sub => `<div class="mhead"><div><div class="mtitle">📤 Exportar para Instagram o en PDF</div><div class="mini">${D.esc(D.title)}${D.me ? ' · piloto titular: ' + D.esc(D.name) : ''}${sub || ''}</div></div><button class="mclose" data-close>✕</button></div>`;
    const pick = () => `<div style="margin-bottom:10px"><div class="mini" style="margin-bottom:5px"><b style="color:var(--text)">1 · Qué quieres exportar</b> (puedes marcar varios bloques; las láminas salen en este orden)</div><div class="row" id="exSel">${avail.map(g => `<span class="chipd ${cur.sel[g[0]] ? 'on' : ''}" data-g="${g[0]}">${cur.sel[g[0]] ? '✓ ' : ''}${g[1]}</span>`).join('')}</div></div>
      <div class="row" style="margin-bottom:10px"><span class="mini"><b style="color:var(--text)">2 · Formato</b></span><span class="seg" id="exFmt">${Object.entries(FORMATS).map(([k, f]) => `<button data-f="${k}" class="${k === cur.fmt ? 'on' : ''}">${f.name}</button>`).join('')}</span></div>`;
    const bindPick = () => { box.querySelectorAll('#exSel [data-g]').forEach(b => b.onclick = () => { cur.sel[b.dataset.g] = !cur.sel[b.dataset.g]; paint(); }); box.querySelectorAll('#exFmt button').forEach(b => b.onclick = () => { cur.fmt = b.dataset.f; paint(); }); };
    const paint = async () => {
      box.innerHTML = head() + pick() + '<div class="empty">Preparando las láminas…</div>'; bindPick();
      modal.show(); await ready();
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      const H = FORMATS[cur.fmt].h, cvs = (RK ? buildRank : build)(D, cur.sel, H);
      if (!cvs.length) { box.innerHTML = head() + pick() + '<div class="empty">Marca al menos un bloque arriba para ver sus láminas.</div>'; bindPick(); return; }
      const on = avail.filter(g => cur.sel[g[0]] && g[0] !== 'ayuda').map(g => g[0]), base = RK ? slug('kr_' + (on.every(g => g[0] === 'k') ? 'karts' : on.every(g => g[0] === 'p') ? 'pilotos' : 'karts_pilotos') + '_' + D.circuit + '_' + D.dateIso) : slug('kr_' + (on.length === 1 && on[0] === 'carrera' ? 'carrera_' + D.title : (on.length === 1 ? on[0] + '_' : '') + (D.name || D.title)) + '_' + D.dateIso);
      const blobs = await Promise.all(cvs.map(c => toBlob(c, 'image/png')));
      const files = blobs.map((b, i) => new File([b], `${base}_${i + 1}.png`, { type: 'image/png' }));
      const canShare = !!(navigator.canShare && navigator.canShare({ files }));
      box.innerHTML = head(` · ${cvs.length} láminas de ${W} × ${H} px`) + pick() + `
        <div class="mini" style="margin-bottom:5px"><b style="color:var(--text)">3 · Guardar</b></div>
        <div class="row" style="margin-bottom:6px">${canShare ? '<button class="btn" id="exShare">Compartir / guardar en Fotos</button>' : ''}<button class="btn ${canShare ? 'ghost' : ''}" id="exAll">⬇️ Descargar las ${cvs.length} imágenes</button><button class="btn ghost" id="exPdf">📄 Descargar en PDF</button></div>
        <div class="mini" style="margin-bottom:10px;white-space:normal">Para Instagram: en el móvil pulsa «Compartir / guardar en Fotos» y súbelas como carrusel (publicación) o de una en una (historia). También puedes descargar cada lámina por separado con su botón.</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">${blobs.map((b, i) => { const u = URL.createObjectURL(b); urls.push(u); return `<div><img src="${u}" alt="Lámina ${i + 1}" style="width:100%;border-radius:10px;border:1px solid var(--line);display:block"><a class="back" href="${u}" download="${base}_${i + 1}.png" style="display:block;text-align:center;margin-top:6px;text-decoration:none">⬇️ Lámina ${i + 1}</a></div>`; }).join('')}</div>`;
      bindPick();
      box.querySelector('#exAll').onclick = async () => { for (let i = 0; i < blobs.length; i++) { save(blobs[i], `${base}_${i + 1}.png`); await new Promise(r => setTimeout(r, 350)); } };
      if (canShare) box.querySelector('#exShare').onclick = () => navigator.share({ files, title: 'KartRank · ' + D.title }).catch(() => {});
      box.querySelector('#exPdf').onclick = async () => { const jp = []; for (const c of cvs) { const b = await toBlob(c, 'image/jpeg', 0.93); jp.push({ bytes: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height }); } save(makePdf(jp, W / 2, H / 2), base + '.pdf'); };
    };
    await paint();
  }
  root.AnaExport = { open, build, buildRank, makePdf, ready, FORMATS };
})(typeof window !== 'undefined' ? window : globalThis);
