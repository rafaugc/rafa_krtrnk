// ===== Análisis de carrera: pantalla =====
// Dibuja la pestaña "Análisis de carrera" con lo que calcula analisis.js. index.html le pasa los datos y las utilidades (ctx).
(function (root) {
  const A = root.Analisis;
  const CSS = `
  .an{--an1:#338ced;--an2:#e76624;--an3:#00a888;--an4:#d28e05}
  html[data-fondo="claro"] .an{--an1:#257de0;--an2:#f47230;--an3:#00b894;--an4:#f2a600}
  .an h3{margin:0 0 2px;font:700 19px "Barlow Condensed";letter-spacing:.3px}
  .an .lead{color:var(--mute);font-size:12px;margin-bottom:10px;white-space:normal}
  .an .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:8px}
  .an .tile{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:9px 11px;min-width:0}
  .an .tile .l{font-size:11px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em}
  .an .tile .v{font:700 27px/1.1 "Barlow Condensed";white-space:nowrap}
  .an .tile .s{font-size:12px;color:var(--mute);white-space:normal}
  .an ul.read{margin:0;padding-left:18px;line-height:1.55;white-space:normal}.an ul.read li{margin:3px 0}
  .an .key{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin-right:5px;border-radius:2px}
  .an .key.d{border-top-style:dashed;border-top-width:2px}
  .an .leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mute);margin:2px 0 4px}
  .an .cw{position:relative;width:100%}.an .cw svg{display:block;width:100%}
  .an .tip{position:absolute;top:6px;pointer-events:none;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px 9px;font-size:12px;box-shadow:0 6px 18px #0007;z-index:5;white-space:nowrap}
  .an .tip b{font-family:"JetBrains Mono",monospace;font-weight:500;color:var(--text)}.an .tip .th{color:var(--mute);margin-bottom:3px}
  .an .tip div{color:var(--mute)}
  .an tr.pit td{background:var(--panel2);white-space:normal;text-align:left}
  .an .pitin{position:sticky;left:0;max-width:min(980px,calc(100vw - 84px));line-height:2}
  .an tr.me td{background:var(--acc-bg)}
  .an .yn{display:inline-flex;gap:3px;vertical-align:middle}.an .yn button{border:1px solid var(--line);background:var(--panel);border-radius:999px;padding:3px 11px;cursor:pointer;color:var(--mute);font-size:12px}
  .an .yn button.on{background:var(--acc-bg);border-color:var(--acc-line);color:var(--acc-txt);font-weight:600}
  .an input.kn{width:58px;padding:3px 7px;text-align:center}
  .an .pos{color:var(--fast)}.an .neg{color:var(--vslow)}
  .an .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:900px){.an .two{grid-template-columns:1fr}}
  .an .bar{display:flex;height:16px;border-radius:4px;overflow:hidden;background:var(--panel2);min-width:120px}
  .an td.wrapc{white-space:normal;text-align:left}
  `;
  const RIV = ['var(--an1)', 'var(--an2)', 'var(--an3)', 'var(--an4)'];
  const S = { ses: null, who: null, riv: {}, edit: null, cache: null };
  let ctx = null, host = null, charts = [], rsz = null;

  const f3 = x => x == null || !isFinite(x) ? '–' : ctx.fmtT(x);
  const sg = (x, d) => x == null || !isFinite(x) ? '–' : ctx.fmt(x, d == null ? 2 : d);
  const secs = x => x == null || !isFinite(x) ? '–' : Math.abs(x).toFixed(Math.abs(x) >= 10 ? 1 : 2).replace('.', ',') + ' s';
  const clock = x => { if (x == null || !isFinite(x)) return '–'; const m = Math.floor(x / 60), s = x - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1).replace('.', ','); };
  const ord = n => n == null ? '–' : n + 'º';
  // color según a quién favorece: tiempos (negativo = yo más rápido)
  const cT = x => x == null || Math.abs(x) < 0.005 ? '' : x < 0 ? 'pos' : 'neg';
  const cG = x => x == null || Math.abs(x) < 0.05 ? '' : x > 0 ? 'pos' : 'neg';

  // ---------- marcas de cambio de kart ----------
  // m = { '*': 1|0|null (toda la carrera), NOMBRE: [[cambio 1|0|null, nº de kart|null], …] una por parada }
  function changedOf(m, e) { const a = m[e.name] || [], d = m['*']; return e.pits.map((p, k) => { const v = a[k] ? a[k][0] : null; return v != null ? !!v : d != null ? !!d : null; }); }
  function kartsOf(m, e) {
    const ch = changedOf(m, e), a = m[e.name] || [], out = {}; let cur = String(e.kart), sure = true;
    const order = [];
    e.stints.forEach(st => order.push({ t: 's', i: st.i0, st })); e.pits.forEach((p, k) => order.push({ t: 'p', i: p.a, k }));
    order.sort((x, y) => x.i - y.i).forEach(o => {
      if (o.t === 's') out[o.st.idx] = { kart: cur, sure };
      else if (ch[o.k] === true) { const k = a[o.k] && a[o.k][1]; cur = k ? String(k) : 'nuevo'; sure = !!k; }
      else if (ch[o.k] == null) sure = false;
    });
    return out;
  }
  function setMark(s, e, k, c, kart) {
    const m = ctx.marksGet(s), a = (m[e.name] || []).map(x => x ? x.slice() : [null, null]);
    while (a.length < e.pits.length) a.push([null, null]);
    if (c !== undefined) a[k][0] = c; if (kart !== undefined) a[k][1] = kart || null;
    ctx.marksSet(s, e.name, a.every(x => x[0] == null && !x[1]) ? null : a);
  }

  // ---------- gráfica de líneas (con cursor y lectura de valores) ----------
  function niceTicks(lo, hi, n) { const span = hi - lo || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), r = step0 / mag, step = (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * mag, out = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v / step) * step); return out; }
  function drawChart(c) {
    const box = host.querySelector('[data-ch="' + c.id + '"]'); if (!box) return;
    const W = Math.max(300, box.clientWidth), H = c.h || (W < 520 ? 220 : 270), ml = 52, mr = 12, mt = 16, mb = 26;
    const xs = c.series.flatMap(s => s.pts.map(p => p[0])); if (!xs.length) { box.innerHTML = '<div class="empty">Sin datos suficientes para esta gráfica.</div>'; return; }
    const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1), y0 = c.y0, y1 = c.y1;
    const X = v => ml + (v - x0) / (x1 - x0) * (W - ml - mr), Y = v => c.invert ? mt + (v - y0) / (y1 - y0) * (H - mt - mb) : mt + (y1 - v) / (y1 - y0) * (H - mt - mb);
    const cid = 'cl' + c.id;
    let g = `<defs><clipPath id="${cid}"><rect x="${ml}" y="${mt - 2}" width="${W - ml - mr}" height="${H - mt - mb + 4}"/></clipPath></defs>`;
    const yt = c.yTicks || niceTicks(y0, y1, 4);
    yt.forEach(v => { g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${ml - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mute)" font-family="JetBrains Mono,monospace">${c.yFmt(v)}</text>`; });
    niceTicks(x0, x1, W < 520 ? 5 : 10).filter(v => v >= x0 && Number.isInteger(v)).forEach(v => { g += `<text x="${X(v)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--mute)">${v}</text>`; });
    g += `<text x="${W - mr}" y="${H - 8}" text-anchor="end" font-size="10" fill="var(--dim)">vuelta</text>`;
    (c.marks || []).forEach(m => { const a = X(Math.max(x0, m.x0 - 0.5)), b = X(Math.min(x1, m.x1 + 0.5)); g += `<rect x="${a}" y="${mt}" width="${Math.max(2, b - a)}" height="${H - mt - mb}" fill="var(--mute)" opacity=".16"/><text x="${(a + b) / 2}" y="${mt - 4}" text-anchor="middle" font-size="10" fill="var(--mute)">${ctx.esc(W < 560 ? (m.label || '').split(' · ')[0] : m.label)}</text>`; });
    if (c.band && c.band.length > 1) g += `<polygon clip-path="url(#${cid})" fill="var(--mute)" opacity=".13" points="${c.band.map(p => X(p[0]) + ',' + Y(p[2])).concat(c.band.slice().reverse().map(p => X(p[0]) + ',' + Y(p[1]))).join(' ')}"/>`;
    if (c.zero != null) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(c.zero)}" y2="${Y(c.zero)}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    c.series.forEach(s => {
      // se corta la línea donde faltan vueltas (paradas)
      let seg = [], d = ''; const flush = () => { if (seg.length > 1) d += 'M' + seg.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L'); else if (seg.length === 1) d += `M${X(seg[0][0]) - 1.5} ${Y(seg[0][1])}h3`; seg = []; };
      s.pts.forEach((p, i) => { if (i && (p[0] - s.pts[i - 1][0] > (s.gapMax || 1.5) || p[3] !== s.pts[i - 1][3])) flush(); seg.push(p); }); flush();
      g += `<path clip-path="url(#${cid})" d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.w || 2}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
      (s.over || []).forEach(p => { g += `<path d="M${X(p[0]) - 4} ${mt + 7}l4 -7l4 7z" fill="${s.color}"><title>${ctx.esc(p[2])}</title></path>`; });
    });
    g += `<line class="cx" x1="0" x2="0" y1="${mt}" y2="${H - mb}" stroke="var(--text)" stroke-width="1" opacity="0"/><rect class="hit" x="${ml}" y="${mt}" width="${W - ml - mr}" height="${H - mt - mb}" fill="transparent"/>`;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${ctx.esc(c.title)}">${g}</svg><div class="tip" hidden></div>`;
    const svg = box.firstChild, tip = box.lastChild, cx = svg.querySelector('.cx'), hit = svg.querySelector('.hit');
    const idx = c.series.map(s => new Map(s.pts.map(p => [p[0], p])));
    const move = ev => {
      const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, n = Math.round(x0 + (px - ml) / (W - ml - mr) * (x1 - x0));
      if (n < x0 || n > x1) return; cx.setAttribute('x1', X(n)); cx.setAttribute('x2', X(n)); cx.setAttribute('opacity', '.5');
      tip.textContent = ''; const h = document.createElement('div'); h.className = 'th'; h.textContent = 'Vuelta ' + n + (c.tipX ? c.tipX(n) : ''); tip.appendChild(h);
      c.series.forEach((s, i) => { const p = idx[i].get(n); if (!p) return; const row = document.createElement('div'), k = document.createElement('span'), b = document.createElement('b');
        k.className = 'key' + (s.dash ? ' d' : ''); k.style.borderTopColor = s.color; b.textContent = (c.tipFmt || c.yFmt)(p[1]) + (p[2] ? ' ' + p[2] : ''); row.appendChild(k); row.appendChild(b); row.appendChild(document.createTextNode('  ' + s.name)); tip.appendChild(row); });
      tip.hidden = false; const tw = tip.offsetWidth, left = X(n) * r.width / W; tip.style.left = Math.max(0, Math.min(r.width - tw, left > r.width / 2 ? left - tw - 12 : left + 12)) + 'px';
    };
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', () => { tip.hidden = true; cx.setAttribute('opacity', '0'); });
  }
  const legend = items => `<div class="leg">${items.map(i => `<span><span class="key ${i.dash ? 'd' : ''}" style="border-top-color:${i.color}"></span>${ctx.esc(i.name)}</span>`).join('')}${''}</div>`;
  const chartBox = (c, legItems, title, sub) => { charts.push(c); return `<div class="card"><h3>${title}</h3><div class="lead">${sub}</div>${legend(legItems)}<div class="cw" data-ch="${c.id}"></div></div>`; };

  // ---------- pantalla ----------
  function render(el, c) {
    ctx = c; host = el; charts = [];
    if (!el.classList.contains('an')) el.classList.add('an');
    const all = c.sessions.filter(s => s.stints && s.stints.some(t => t.laps && t.laps.length >= 2)).slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const daysRow = `<div class="row" style="margin-bottom:8px"><b style="font-size:13px">Días:</b>${c.days.slice(0, 30).map(d => `<span class="chipd ${c.daysOn.has(d) ? 'on' : ''}" data-d="${d}">${c.fmtD(d)}</span>`).join('')}</div>`;
    if (!all.length) { el.innerHTML = `<div class="card">${daysRow}<div class="empty">No hay sesiones grabadas en los días elegidos. Elige otro día arriba.</div></div>`; bindDays(el); return; }
    const nl = x => x.stints.reduce((n, t) => n + t.laps.length, 0);
    const racey = s => !/CRONO|QUALI|CLASIF|ENTREN|PRACT|LIBRE/i.test((s.type || '') + ' ' + (s.title || ''));
    if (!S.ses || !all.some(s => c.sid(s) === S.ses)) { const saved = c.store.get('anaSes', null), r = all.filter(racey); S.ses = all.some(s => c.sid(s) === saved) ? saved : c.sid((r.length ? r : all).slice().sort((a, b) => nl(a) - nl(b) || (a.date + a.time).localeCompare(b.date + b.time)).pop()); } // por defecto, la carrera más larga
    const s = all.find(x => c.sid(x) === S.ses);
    const ck = c.sid(s) + '|' + c.cutPct + '|' + s.stints.reduce((x, t) => x + t.laps.length, 0) + '|' + c.namesKey;
    if (!S.cache || S.cache.k !== ck) S.cache = { k: ck, R: A.session(s, { cutPct: c.cutPct, canon: c.canon }) };
    const R = S.cache.R, E = R.entries;
    const yo = c.store.get('anaYo', null);
    if (!S.who || !E.some(e => e.name === S.who)) S.who = (E.find(e => e.name === yo || e.drivers.includes(yo)) || E[0] || {}).name;
    const me = E.find(e => e.name === S.who);
    const sesRow = `<div class="row" style="margin-bottom:8px"><b style="font-size:13px">Sesión:</b>${all.map(x => `<span class="chipd ${c.sid(x) === S.ses ? 'on' : ''}" data-s="${c.esc(c.sid(x))}" title="${c.esc(x.title || '')}">${c.daysOn.size > 1 ? c.fmtD(x.date) + ' ' : ''}${c.esc(x.time)} ${c.esc((x.title || x.type || '').slice(0, 26))}${x.envivo ? ' ●' : ''}</span>`).join('')}</div>`;
    if (!me) { el.innerHTML = `<div class="card">${daysRow}${sesRow}<div class="empty">Esta sesión no tiene vueltas suficientes para analizarla.</div></div>`; bindDays(el); bindSes(el); return; }
    // rivales: por defecto, los dos de delante y los dos de detrás en la clasificación
    const rk = c.sid(s) + '|' + me.name;
    if (!S.riv[rk]) { const i = E.indexOf(me); S.riv[rk] = [E[i - 1], E[i + 1], E[i - 2], E[i + 2]].filter(Boolean).slice(0, i === 0 ? 2 : 3).map(e => e.name); }
    const rivals = S.riv[rk].map(n => E.find(e => e.name === n)).filter(Boolean), colOf = e => e === me ? 'var(--text)' : RIV[rivals.indexOf(e)] || 'var(--mute)';
    if (!S.edit || ![me].concat(rivals).some(e => e.name === S.edit)) S.edit = me.name;
    const M = c.marksGet(s), ch = changedOf(M, me), PE = A.pitEffects(me, ch), H = rivals.map(r => A.h2h(me, r)).filter(Boolean);
    const lbl = e => c.esc(e.name);

    let h = `<div class="card">${daysRow}${sesRow}
      <div class="row" style="margin-bottom:8px"><b style="font-size:13px">Piloto a analizar:</b>${E.map(e => `<span class="chipd ${e === me ? 'on' : ''}" data-w="${c.esc(e.name)}">${e.pos != null ? e.pos + 'º ' : ''}${lbl(e)}</span>`).join('')}</div>
      <div class="row"><b style="font-size:13px">Rivales (hasta 4):</b>${E.filter(e => e !== me).map(e => `<span class="chipd ${rivals.includes(e) ? 'on' : ''}" data-r="${c.esc(e.name)}">${rivals.includes(e) ? `<span class="key" style="border-top-color:${colOf(e)}"></span>` : ''}${e.pos != null ? e.pos + 'º ' : ''}${lbl(e)}</span>`).join('')}</div>
      <div class="mini" style="margin-top:8px;white-space:normal">El piloto que elijas se recuerda para la próxima vez. Todo se calcula con las vueltas «limpias»: sin la salida, sin las vueltas de box y sin las que son más de un ${String(c.cutPct).replace('.', ',')} % más lentas que la mejor de su relevo (trompos, tráfico…).</div>
    </div>`;

    // ---- lectura rápida + cifras ----
    const others = E.filter(e => e !== me && e.pace != null), nextPace = others.slice().sort((a, b) => a.pace - b.pace)[0];
    const read = [];
    if (me.pace != null) {
      read.push(`<b>Ritmo:</b> ${f3(me.pace)} de mediana, ${ord(me.rk.pace)} de ${R.n}${me.dField != null ? ` · ${secs(me.dField)} por vuelta ${me.dField < 0 ? 'más rápido' : 'más lento'} que el conjunto de la parrilla` : ''}${nextPace ? (me.rk.pace === 1 ? ` · le sacas ${secs(nextPace.pace - me.pace)} por vuelta al siguiente (${c.esc(nextPace.name)})` : ` · a ${secs(me.pace - nextPace.pace)} por vuelta del más rápido (${c.esc(nextPace.name)})`) : ''}.`);
      const bo = others.filter(e => e.best != null).sort((a, b) => a.best - b.best)[0];
      if (bo) read.push(`<b>Vuelta rápida:</b> ${f3(me.best)}, ${ord(me.rk.best)} de ${R.n}${me.rk.best === 1 ? ` · ${secs(bo.best - me.best)} mejor que la de ${c.esc(bo.name)}` : ` · a ${secs(me.best - bo.best)} de la de ${c.esc(bo.name)}`}.`);
      const sts = me.stints.filter(x => x.dField != null && x.nClean >= 4);
      if (sts.length >= 2) { const o = sts.slice().sort((a, b) => a.dField - b.dField), kk = kartsOf(M, me); read.push(`<b>Relevos:</b> el mejor fue el ${o[0].idx + 1}º (kart ${c.esc(kk[o[0].idx].kart)}, ${sg(o[0].dField)} s por vuelta frente al resto) y el más flojo el ${o[o.length - 1].idx + 1}º (kart ${c.esc(kk[o[o.length - 1].idx].kart)}, ${sg(o[o.length - 1].dField)} s).`); }
      PE.forEach(p => { if (p.delta == null) return;
        const t = `${secs(p.delta)} por vuelta ${p.delta < 0 ? 'más rápido' : 'más lento'} frente al resto`;
        if (p.changed === true) read.push(`<b>Parada ${p.idx + 1} (cambio de kart):</b> ${p.clear ? `con el kart nuevo fuiste ${t}. Lo más probable es que el kart nuevo fuera ${p.delta < 0 ? 'mejor' : 'peor'}.` : `con el kart nuevo rodaste prácticamente igual frente al resto (${sg(p.delta)} s): los dos karts eran parecidos.`}`);
        else if (p.changed === false) read.push(`<b>Parada ${p.idx + 1} (mismo kart):</b> ${p.clear ? `después fuiste ${t} con el mismo kart: es cosa tuya, de las gomas o del tráfico, no del kart.` : `tu ritmo frente al resto no cambió (${sg(p.delta)} s).`}`);
        else read.push(`<b>Parada ${p.idx + 1}:</b> después fuiste ${t}. Marca más abajo si cambiaste de kart para saber si fue el kart o fuiste tú.`); });
      me.stints.forEach(x => { if (x.slopeField == null || x.nField < 8) return; const tot = x.slopeField * (x.n1 - x.n0); if (Math.abs(tot) >= 0.15) read.push(`<b>Tendencia en el relevo ${x.idx + 1}:</b> fuiste ${tot < 0 ? 'a más' : 'a menos'}: ${tot < 0 ? 'ganaste' : 'perdiste'} unos ${secs(tot)} por vuelta frente al resto entre el principio y el final del relevo.`); });
      if (me.sd != null) read.push(`<b>Regularidad:</b> tus vueltas limpias varían ±${secs(me.sd)} (${ord(me.rk.sd)} más regular de ${R.n})${me.nInc ? ` · ${me.nInc} vuelta${me.nInc > 1 ? 's' : ''} lenta${me.nInc > 1 ? 's' : ''} te costaron ${secs(me.incLoss)} en total` : ' · ninguna vuelta lenta'}.`);
      if (me.pits.length && R.pitLossMed != null) { const d = me.pitLoss - R.pitLossMed * me.pits.length; read.push(`<b>Paradas:</b> ${me.pits.length}, con ${secs(me.pitLoss)} perdidos en total · ${Math.abs(d) < 0.5 ? 'igual que la media del resto' : `${secs(d)} ${d < 0 ? 'menos' : 'más'} que la media del resto`}.`); }
      if (me.traffic && me.traffic.dIn != null && me.traffic.dFree != null) read.push(`<b>Tráfico:</b> rodaste pegado a otro kart (a menos de 0,6 s) en el ${Math.round(me.traffic.share * 100)} % de las vueltas; ahí fuiste ${secs(me.traffic.dIn - me.traffic.dFree)} por vuelta ${me.traffic.dIn > me.traffic.dFree ? 'más lento' : 'más rápido'} que con pista libre.`);
      H.slice(0, 2).forEach(x => { const parts = [['la salida', x.comp.start], ['el ritmo en pista', x.comp.pace], ['las vueltas lentas', x.comp.inc], ['las paradas', x.comp.pits]].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
        read.push(`<b>Frente a ${c.esc(x.rival.name)}:</b> acabaste ${secs(x.final)} ${x.final >= 0 ? 'por delante' : 'por detrás'}${x.lapDiff ? ` (en la última vuelta que disteis los dos)` : ''}. Lo que más pesó fue ${parts[0][0]} (${sg(parts[0][1], 1)} s para ti)${Math.abs(parts[1][1]) >= 1 ? ` y después ${parts[1][0]} (${sg(parts[1][1], 1)} s)` : ''}. Vueltas en las que fuiste más rápido: ${x.won}; él: ${x.lost}.`); });
    }
    const tile = (l, v, s2) => `<div class="tile"><div class="l">${l}</div><div class="v num">${v}</div><div class="s">${s2 || ''}</div></div>`;
    h += `<div class="card"><h3>${c.esc(me.name)} · ${c.esc(s.title || s.type || '')}</h3><div class="lead">${c.fmtD(s.date)} ${c.esc(s.time)} · ${R.n} participantes${me.team && me.drivers.length ? ' · pilotos: ' + me.drivers.map(c.esc).join(', ') : ''}</div>
      <div class="tiles">${tile('Posición', me.pos != null ? me.pos + 'º' : '–', `de ${R.n} · ${me.laps.length} vueltas${me.posStart && me.posEnd ? ` · de ${me.posStart}º a ${me.posEnd}º` : ''}`)}
      ${tile('Vuelta rápida', f3(me.best), ord(me.rk.best) + ' de ' + R.n)}${tile('Ritmo (mediana)', f3(me.pace), ord(me.rk.pace) + ' de ' + R.n)}
      ${tile('Mejor ritmo 5 v', f3(me.b5), ord(me.rk.b5) + ' de ' + R.n + ' · 3 v: ' + f3(me.b3))}${tile('Frente al resto', me.dField != null ? sg(me.dField) + ' s' : '–', 'por vuelta, contra la parrilla')}
      ${tile('Regularidad', me.sd != null ? '±' + secs(me.sd) : '–', ord(me.rk.sd) + ' más regular')}${me.pits.length ? tile('En paradas', clock(me.pits.reduce((x, p) => x + p.time, 0)), `${me.pits.length} parada${me.pits.length > 1 ? 's' : ''} · ${secs(me.pitLoss)} perdidos`) : ''}</div>
      ${read.length ? `<h4 style="margin:14px 0 4px">Lectura rápida</h4><ul class="read">${read.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;

    // ---- relevos, paradas y cambio de kart ----
    const ed = [me].concat(rivals).find(e => e.name === S.edit) || me, chE = changedOf(M, ed), peE = A.pitEffects(ed, chE), kE = kartsOf(M, ed), mE = M[ed.name] || [];
    const trendTxt = x => { if (x.slopeField == null || x.nField < 6) return '<span class="mini">–</span>'; const tot = x.slopeField * (x.n1 - x.n0); return Math.abs(tot) < 0.1 ? '→ estable' : tot < 0 ? `<span class="pos">↘ a más (${sg(tot)} s)</span>` : `<span class="neg">↗ a menos (${sg(tot)} s)</span>`; };
    const rowsS = []; const ord2 = []; ed.stints.forEach(x => ord2.push({ t: 's', i: x.i0, x })); ed.pits.forEach((p, k) => ord2.push({ t: 'p', i: p.a, p, k }));
    ord2.sort((a, b) => a.i - b.i).forEach(o => {
      if (o.t === 's') { const x = o.x, kq = c.keff[kE[x.idx].kart];
        rowsS.push(`<tr><td class="l"><b>Relevo ${x.idx + 1}</b></td><td class="num">${x.n0}–${x.n1} <span class="mini">(${x.n})</span></td><td class="k" title="${kq != null ? 'Calidad de este kart en el ranking del día: ' + sg(kq) + ' s por vuelta' : ''}">${c.esc(kE[x.idx].kart)}${kE[x.idx].sure ? '' : '<span class="mini">?</span>'}</td>${ed.team ? `<td class="l mini">${x.drivers.map(c.esc).join(', ')}</td>` : ''}
          <td class="num purple">${f3(x.best)}</td><td class="num">${f3(x.pace)}</td><td class="num">${f3(x.b5)}</td><td class="num ${cT(x.dField)}">${x.dField != null ? sg(x.dField) + ' s' : '–'}</td><td class="l">${trendTxt(x)}</td><td class="num">${x.sd != null ? '±' + secs(x.sd) : '–'}</td><td class="num">${x.inc || ''}</td></tr>`); }
      else { const p = o.p, k = o.k, own = mE[k] ? mE[k][0] : null, pe = peE[k], cur = chE[k];
        const eff = pe.delta == null ? '' : ` · <b>después: <span class="${cT(pe.delta)}">${sg(pe.delta)} s por vuelta</span> frente al resto</b>${cur === true ? (pe.clear ? ` → kart nuevo ${pe.delta < 0 ? 'mejor' : 'peor'}` : ' → karts parecidos') : cur === false ? (pe.clear ? ' → con el mismo kart: piloto, gomas o tráfico' : ' → sin cambios') : ''}`;
        rowsS.push(`<tr class="pit"><td colspan="${ed.team ? 11 : 10}"><div class="pitin">🔧 <b>Parada ${k + 1}</b> · vuelta ${p.lap} · ${secs(p.loss)} perdidos${R.pitLossMed != null && p.loss != null ? ` (${sg(p.loss - R.pitLossMed, 1)} s frente a la media)` : ''}${p.auto ? ' · detectada por el tiempo de vuelta' : ''}
          &nbsp; <b>¿Cambio de kart?</b> <span class="yn" data-pit="${k}"><button data-c="1" class="${own === 1 ? 'on' : ''}">Sí</button><button data-c="0" class="${own === 0 ? 'on' : ''}">No</button></span>${own == null && M['*'] != null ? ` <span class="mini">(${M['*'] ? 'sí' : 'no'}, por la regla de la carrera)</span>` : ''}
          ${cur === true ? ` &nbsp;Kart nuevo nº <input type="text" class="kn" inputmode="numeric" data-kn="${k}" value="${c.esc(mE[k] && mE[k][1] || '')}" placeholder="¿?">` : ''}${eff}</div></td></tr>`); }
    });
    h += `<div class="card scroll"><h3>Relevos, paradas y cambio de kart</h3>
      <div class="lead">Cada parada parte la carrera en relevos. Marca en cada parada si hubo cambio de kart: así el análisis sabe si una mejora o una caída de ritmo viene del kart o del piloto. «Frente al resto» = tus vueltas comparadas con lo que rodaba la parrilla en esas mismas vueltas (negativo = más rápido), para que no influya cómo cambia la pista.</div>
      ${R.hasPits ? `<div class="row" style="margin-bottom:8px"><span class="mini">Regla de esta carrera, en cada parada:</span><span class="yn" id="anAll"><button data-a="1" class="${M['*'] === 1 ? 'on' : ''}">Todos cambian de kart</button><button data-a="0" class="${M['*'] === 0 ? 'on' : ''}">Nadie cambia</button><button data-a="" class="${M['*'] == null ? 'on' : ''}">Marcar uno a uno</button></span><span class="mini" data-ajst>${c.syncTxt()}</span></div>` : ''}
      <div class="row" style="margin-bottom:8px"><span class="mini">Relevos de:</span>${[me].concat(rivals).map(e => `<span class="chipd ${e === ed ? 'on' : ''}" data-e="${c.esc(e.name)}">${e === me ? '' : `<span class="key" style="border-top-color:${colOf(e)}"></span>`}${c.esc(e.name)}</span>`).join('')}</div>
      <table><thead><tr><th class="l">Relevo</th><th>Vueltas</th><th style="text-align:center">Kart</th>${ed.team ? '<th class="l">Piloto</th>' : ''}<th>Mejor</th><th>Ritmo</th><th>Mejor 5 v</th><th>Frente al resto</th><th class="l">Tendencia</th><th>Regularidad</th><th>Lentas</th></tr></thead><tbody>${rowsS.join('')}</tbody></table>
      ${!ed.pits.length ? `<div class="mini" style="margin-top:6px">${R.hasPits ? 'Este piloto no tiene paradas registradas.' : 'En esta sesión no hay paradas: es un único relevo.'}</div>` : ''}</div>`;

    // ---- gráfica 1: vuelta a vuelta ----
    const shown = [me].concat(rivals), F = R.field;
    const vis = e => e.laps.filter(l => l.kind === 'clean' || l.kind === 'inc' || l.kind === 'start');
    const cl = shown.flatMap(e => e.laps.filter(l => l.kind === 'clean').map(l => l.t));
    if (cl.length) {
      const lo = Math.min(...cl), hi = Math.max(A.quant(cl, 0.98), A.quant(vis(me).map(l => l.t), 0.92), lo * 1.02), pad = (hi - lo) * 0.12, y0 = lo - pad, y1 = hi + pad * 2;
      const fr = Object.keys(F.ref).map(Number).sort((a, b) => a - b);
      const ser = [{ name: 'Mediana de la parrilla', color: 'var(--mute)', dash: 1, w: 1.5, pts: fr.map(n => [n, F.ref[n]]), gapMax: 3 }]
        .concat(rivals.map(e => ({ name: e.name, color: colOf(e), w: 1.6, pts: vis(e).map(l => [l.n, l.t, '', l.st]) })))
        .concat([{ name: me.name, color: 'var(--text)', w: 2.6, pts: vis(me).map(l => [l.n, l.t, l.kind === 'inc' ? '(lenta)' : l.kind === 'start' ? '(salida)' : '', l.st]), over: vis(me).filter(l => l.t > y1).map(l => [l.n, l.t, 'Vuelta ' + l.n + ': ' + f3(l.t)]) }]);
      h += chartBox({ id: 'laps', title: 'Vuelta a vuelta', series: ser, y0, y1, yFmt: v => ctx.fmtT(v).replace(/,(\d)\d\d$/, ',$1'), tipFmt: f3, band: fr.map(n => [n, F.p25[n], F.p75[n]]),
        marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) + (ch[k] === true ? ' · kart nuevo' : ch[k] === false ? ' · mismo kart' : '') })) },
        [{ name: me.name, color: 'var(--text)' }].concat(rivals.map(e => ({ name: e.name, color: colOf(e) })), [{ name: 'Mediana de la parrilla (franja = mitad central)', color: 'var(--mute)', dash: 1 }]),
        'Vuelta a vuelta', 'Tiempo de cada vuelta. Las franjas grises verticales son tus paradas; un triángulo arriba marca una vuelta tuya que se sale de la escala. Pasa el dedo o el ratón para leer los tiempos.');
      // ---- gráfica 2: tendencia frente al resto ----
      const rol = shown.map(e => ({ e, r: A.rolling(e, 5) })), vals = rol.flatMap(x => x.r.map(p => p.v));
      if (vals.length > 3) { const a = Math.max(0.3, Math.max(...vals.map(Math.abs)) * 1.1);
        h += chartBox({ id: 'trend', title: 'Tendencia frente al resto', zero: 0, y0: -a, y1: a, invert: true, yFmt: v => ctx.fmt(v, 1), tipFmt: v => ctx.fmt(v, 2) + ' s',
          series: rol.filter(x => x.e !== me).map(x => ({ name: x.e.name, color: colOf(x.e), w: 1.6, pts: x.r.map(p => [p.n, p.v, '', p.st]), gapMax: 4 })).concat([{ name: me.name, color: 'var(--text)', w: 2.6, pts: rol[0].r.map(p => [p.n, p.v, '', p.st]), gapMax: 4 }]),
          marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) })) },
          [{ name: me.name, color: 'var(--text)' }].concat(rivals.map(e => ({ name: e.name, color: colOf(e) })), [{ name: 'Parrilla (línea de 0)', color: 'var(--mute)', dash: 1 }]),
          'Tendencia: ritmo frente al resto', 'Segundos por vuelta de diferencia con la mediana de la parrilla, suavizado con 5 vueltas limpias. <b>Hacia arriba = más rápido que el resto.</b> Como todos ruedan con la misma pista, aquí no engaña que la pista mejore o empeore: si tu línea sube, estás yendo a más de verdad.');
      }
    }

    // ---- rivales ----
    if (H.length) {
      const ga = H.flatMap(x => x.gapAdj.map(p => Math.abs(p[1]))), lim = Math.max(3, Math.min(Math.max(...ga) * 1.1, A.quant(ga, 0.97) * 1.3));
      h += `<div class="card scroll"><h3>Cara a cara con tus rivales</h3><div class="lead">Diferencias contadas como «tú menos él» en los tiempos (verde = a tu favor). «De dónde sale la diferencia» reparte la distancia final en cuatro trozos, en segundos a tu favor (+) o en contra (−): la suma es la distancia final.</div>
      <table><thead><tr><th class="l">Rival</th><th>Pos</th><th>Distancia final</th><th>Ritmo</th><th>Vuelta rápida</th><th>Mejor 5 v</th><th>Regularidad</th><th>Vueltas ganadas</th><th>Salida</th><th>Ritmo en pista</th><th>Vueltas lentas</th><th>Paradas</th></tr></thead><tbody>
      ${H.map(x => `<tr><td class="l"><span class="key" style="border-top-color:${colOf(x.rival)}"></span><b>${c.esc(x.rival.name)}</b></td><td class="num">${ord(x.rival.pos)}</td><td class="num ${cG(x.final)}">${x.final >= 0 ? 'delante ' : 'detrás '}${secs(x.final)}${x.lapDiff ? `<div class="mini">${x.lapDiff > 0 ? '+' : '−'}${Math.abs(x.lapDiff)} v</div>` : ''}</td>
        <td class="num ${cT(x.paceDiff)}">${sg(x.paceDiff, 3)}</td><td class="num ${cT(x.bestDiff)}">${sg(x.bestDiff, 3)}</td><td class="num ${cT(x.b5Diff)}">${sg(x.b5Diff, 3)}</td><td class="num ${cT(x.sdDiff)}">${sg(x.sdDiff, 3)}</td><td class="num">${x.won}–${x.lost}</td>
        <td class="num ${cG(x.comp.start)}">${sg(x.comp.start, 1)}</td><td class="num ${cG(x.comp.pace)}">${sg(x.comp.pace, 1)}</td><td class="num ${cG(x.comp.inc)}">${sg(x.comp.inc, 1)}</td><td class="num ${cG(x.comp.pits)}">${sg(x.comp.pits, 1)}</td></tr>`).join('')}</tbody></table>
      ${H.some(x => !x.useTs) ? '<div class="mini" style="margin-top:6px">En las sesiones sin la hora de cada paso por meta (PDF), la distancia se calcula sumando vueltas desde la primera, sin contar la parrilla de salida.</div>' : ''}</div>`;
      h += chartBox({ id: 'gap', title: 'Distancia con cada rival', zero: 0, y0: -lim, y1: lim, yFmt: v => ctx.fmt(v, 0), tipFmt: v => (v >= 0 ? 'delante ' : 'detrás ') + secs(v),
        series: H.map(x => ({ name: x.rival.name, color: colOf(x.rival), w: 2, pts: x.gapAdj.map(p => [p[0], Math.max(-lim * 1.5, Math.min(lim * 1.5, p[1]))]), gapMax: 99 })),
        marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) })) },
        H.map(x => ({ name: x.rival.name, color: colOf(x.rival) })), 'Distancia con cada rival, vuelta a vuelta (sin contar las paradas)', 'Segundos entre tú y cada rival al pasar por meta, descontando lo que cada uno pierde en sus paradas para que no haya saltos cuando uno ha parado y el otro no. <b>Por encima de 0 vas por delante</b>; cuando la línea sube le estás ganando tiempo rodando.');
    }
    // ---- posiciones ----
    const posS = shown.filter(e => e.laps.some(l => l.pos));
    if (posS.length && R.isRace) { const mx = Math.max(...posS.flatMap(e => e.laps.map(l => l.pos || 0)), 2);
      h += chartBox({ id: 'pos', title: 'Posición vuelta a vuelta', invert: true, y0: 0.5, y1: mx + 0.5, h: Math.min(280, 90 + mx * 16), yTicks: Array.from({ length: mx }, (_, i) => i + 1).filter(v => mx <= 12 || v === 1 || v % 2 === 0), yFmt: v => v + 'º',
        series: posS.filter(e => e !== me).map(e => ({ name: e.name, color: colOf(e), w: 1.6, pts: e.laps.filter(l => l.pos).map(l => [l.n, l.pos]), gapMax: 99 })).concat(posS.includes(me) ? [{ name: me.name, color: 'var(--text)', w: 2.6, pts: me.laps.filter(l => l.pos).map(l => [l.n, l.pos]), gapMax: 99 }] : []),
        marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) })) },
        shown.filter(e => posS.includes(e)).map(e => ({ name: e.name, color: colOf(e) })), 'Posición vuelta a vuelta', 'La posición que marcaba Apex en cada paso por meta. Al parar se pierden puestos que luego se recuperan cuando paran los demás.'); }

    // ---- toda la parrilla ----
    h += `<div class="card scroll"><h3>Ritmo de toda la parrilla</h3><div class="lead">Ordenable pulsando en cada título. «Dif.» = su ritmo menos el tuyo.</div>
      <table id="anField"><thead><tr><th class="l">Pos</th><th class="l">Piloto</th><th style="text-align:center">Kart</th><th>Vueltas</th><th>Vuelta rápida</th><th>Ritmo</th><th>Dif.</th><th>Mejor 3 v</th><th>Mejor 5 v</th><th>Frente al resto</th><th>Regularidad</th><th>Lentas</th><th>Paradas</th><th>Perdido en paradas</th></tr></thead><tbody>
      ${E.map(e => `<tr class="${e === me ? 'me' : ''}"><td class="l">${e.pos ?? ''}</td><td class="l">${rivals.includes(e) ? `<span class="key" style="border-top-color:${colOf(e)}"></span>` : ''}${e === me ? '<b>' : ''}${c.esc(e.name)}${e === me ? '</b>' : ''}</td><td class="k">${c.esc(e.kart)}</td><td class="num">${e.laps.length}</td><td class="num ${e.rk.best === 1 ? 'purple' : ''}">${f3(e.best)}</td><td class="num">${f3(e.pace)}</td><td class="num ${e === me ? '' : cT(me.pace != null && e.pace != null ? me.pace - e.pace : null)}">${e === me || e.pace == null || me.pace == null ? '' : sg(e.pace - me.pace, 3)}</td><td class="num">${f3(e.b3)}</td><td class="num">${f3(e.b5)}</td><td class="num">${e.dField != null ? sg(e.dField) : '–'}</td><td class="num">${e.sd != null ? e.sd.toFixed(3).replace('.', ',') : '–'}</td><td class="num">${e.nInc || 0}</td><td class="num">${e.pits.length || ''}</td><td class="num">${e.pits.length ? e.pitLoss.toFixed(1).replace('.', ',') : ''}</td></tr>`).join('')}</tbody></table></div>`;

    // ---- el día, sesión a sesión ----
    const who1 = me.team ? null : me.name, DT = who1 ? A.dayTrend(all, who1, { cutPct: c.cutPct, canon: c.canon }) : [];
    if (DT.length >= 2) h += `<div class="card scroll"><h3>${c.esc(me.name)}, sesión a sesión</h3><div class="lead">Todas las sesiones de los días elegidos en las que aparece. «Frente a la mediana» compara su ritmo con el del participante mediano de cada sesión, para ver si va a más o a menos durante el día sin que influya la pista.</div>
      <table><thead><tr><th class="l">Sesión</th><th style="text-align:center">Kart</th><th>Pos</th><th>Vueltas</th><th>Vuelta rápida</th><th>A la mejor</th><th>Ritmo</th><th>Frente a la mediana</th><th>Regularidad</th></tr></thead><tbody>
      ${DT.map(d => `<tr class="click ${c.sid(d.s) === S.ses ? 'me' : ''}" data-s="${c.esc(c.sid(d.s))}"><td class="l">${c.daysOn.size > 1 ? c.fmtD(d.s.date) + ' ' : ''}${c.esc(d.s.time)} ${c.esc((d.s.title || '').slice(0, 30))}</td><td class="k" title="${c.keff[d.kart] != null ? 'Calidad en el ranking del día: ' + sg(c.keff[d.kart]) + ' s' : ''}">${c.esc(d.kart)}</td><td class="num">${d.pos ?? ''}<span class="mini">/${d.n}</span></td><td class="num">${d.laps}</td><td class="num">${f3(d.best)} <span class="mini">${ord(d.bestRk)}</span></td><td class="num">${sg(d.vsBest, 3)}</td><td class="num">${f3(d.pace)} <span class="mini">${ord(d.paceRk)}</span></td><td class="num ${cT(d.vsMed)}">${sg(d.vsMed)} s</td><td class="num">${d.sd != null ? '±' + secs(d.sd) : '–'}</td></tr>`).join('')}</tbody></table></div>`;

    el.innerHTML = h;
    bindDays(el); bindSes(el);
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { S.who = b.dataset.w; S.edit = null; c.store.set('anaYo', S.who); c.rerender(); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const a = S.riv[rk], n = b.dataset.r, i = a.indexOf(n); if (i >= 0) a.splice(i, 1); else { a.push(n); if (a.length > 4) a.shift(); } c.rerender(); });
    el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { S.edit = b.dataset.e; c.rerender(); });
    el.querySelectorAll('.yn[data-pit] button').forEach(b => b.onclick = () => { const k = +b.parentNode.dataset.pit, v = +b.dataset.c, own = mE[k] ? mE[k][0] : null; setMark(s, ed, k, own === v ? null : v); c.rerender(); });
    el.querySelectorAll('input[data-kn]').forEach(i => i.onchange = () => { setMark(s, ed, +i.dataset.kn, undefined, i.value.trim().slice(0, 4)); c.rerender(); });
    el.querySelectorAll('#anAll button').forEach(b => b.onclick = () => { ctx.marksSet(s, '*', b.dataset.a === '' ? null : +b.dataset.a); c.rerender(); });
    if (c.sortable) c.sortable(el.querySelector('#anField'), 'anField');
    charts.forEach(drawChart);
    if (!rsz) { rsz = true; let t = null, w = root.innerWidth; root.addEventListener('resize', () => { if (root.innerWidth === w) return; w = root.innerWidth; clearTimeout(t); t = setTimeout(() => { if (host && host.offsetParent) charts.forEach(drawChart); }, 200); }); }
  }
  function bindDays(el) { el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => ctx.toggleDay(b.dataset.d)); }
  function bindSes(el) { el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.ses = b.dataset.s; S.edit = null; ctx.store.set('anaSes', S.ses); ctx.rerender(); }); }

  root.AnaUI = { render, CSS, redraw: () => charts.forEach(drawChart) };
})(typeof window !== 'undefined' ? window : globalThis);
