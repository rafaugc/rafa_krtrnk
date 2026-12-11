// ===== Análisis de carrera: relevos, paradas, ritmo frente al resto, tendencias y cara a cara con rivales =====
// Solo cálculo (sin pantalla). Lo usa analisis-ui.js. Funciona también en Node para las pruebas.
(function (root) {
  const mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
  const median = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const quant = (a, q) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), p = (b.length - 1) * q, i = Math.floor(p); return b[i] + (b[Math.min(i + 1, b.length - 1)] - b[i]) * (p - i); };
  const sd = a => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)); };
  // pendiente robusta (Theil–Sen): cuánto cambia y por cada unidad de x, sin que una vuelta rara la tuerza
  function slope(pts) {
    const n = pts.length; if (n < 4) return null;
    if (n > 160) { const mx = mean(pts.map(p => p[0])), my = mean(pts.map(p => p[1])); let a = 0, b = 0; pts.forEach(p => { a += (p[0] - mx) * (p[1] - my); b += (p[0] - mx) * (p[0] - mx); }); return b ? a / b : null; }
    const s = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (pts[j][0] !== pts[i][0]) s.push((pts[j][1] - pts[i][1]) / (pts[j][0] - pts[i][0]));
    return median(s);
  }
  // mejor media de k vueltas seguidas
  function bestRun(ts, k) { let best = null; for (let i = 0; i + k <= ts.length; i++) { let s = 0, ok = true; for (let j = i; j < i + k; j++) { if (ts[j] == null) { ok = false; break; } s += ts[j]; } if (ok && (best == null || s / k < best)) best = s / k; } return best; }
  const pitNum = v => { v = String(v == null ? '' : v).trim(); return /^\d{1,3}$/.test(v) ? +v : null; };
  const noAcc = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toUpperCase(); // «ÁNGEL» y «ANGEL» son el mismo nombre
  const junk = n => !n || /^KART\s*\d+$/i.test(n);

  // ---------- 1. Participantes de una sesión: cada piloto (o equipo) con todas sus vueltas en orden ----------
  function entries(s, canon) {
    canon = canon || (x => String(x || '').trim().toUpperCase());
    const by = new Map(); let anon = 0;
    (s.stints || []).forEach((t, si) => {
      if (!t.laps || !t.laps.length) return;
      const drv = canon(t.driver), team = String(t.team || '').trim().toUpperCase();
      const name = team || (junk(drv) ? '' : drv);
      const key = name || ('KART ' + t.kart + '#' + (anon++));
      let e = by.get(key);
      if (!e) by.set(key, e = { key, name: name || ('KART ' + t.kart), kart: t.kart, pos: t.pos ?? null, team: !!team && noAcc(team) !== noAcc(drv), raw: [], drivers: [] });
      if (t.pos != null && (e.pos == null || t.pos < e.pos)) e.pos = t.pos;
      if (drv && !junk(drv) && !e.drivers.includes(drv)) e.drivers.push(drv);
      const hasTs = t.ts && t.ts.length === t.laps.length;
      t.laps.forEach((x, i) => e.raw.push({ t: x, ts: hasTs && t.ts[i] ? t.ts[i] : null, drv, pc: pitNum(t.pitsv && t.pitsv[i]), pos: t.posv && t.posv[i] ? +t.posv[i] : null,
        gap: t.gaps && t.gaps[i] != null ? t.gaps[i] : null, si, i, v0: t.v0 ?? null }));
    });
    const out = [...by.values()];
    out.forEach(e => {
      if (e.raw.every(l => l.ts)) e.raw.sort((a, b) => a.ts - b.ts || a.si - b.si || a.i - b.i); else e.raw.forEach(l => { l.ts = null; });
      const n0 = e.raw[0].v0 || 1;
      e.laps = e.raw.map((l, i) => ({ n: n0 + i, t: l.t, ts: l.ts, drv: l.drv, pc: l.pc, pos: l.pos, gap: l.gap }));
      e.hasTs = e.laps.every(l => l.ts);
      delete e.raw;
    });
    return out;
  }

  // ---------- 2. Paradas y relevos ----------
  function findPits(E, isRace) {
    const med = e => median(e.laps.map(l => l.t));
    const hasPc = E.some(e => { let m = e.laps[0].pc ?? 0; return e.laps.some(l => l.pc != null && l.pc > m); });
    const longLap = (e, l, m) => l.t > Math.max(1.5 * m, m + 20);
    // sin contador de paradas (PDF): solo se dan por paradas las vueltas muy largas si las tiene buena parte de la parrilla
    const share = hasPc || !isRace ? 0 : E.filter(e => { const m = med(e); return e.laps.some((l, i) => i > 0 && longLap(e, l, m)); }).length / (E.length || 1);
    // vueltas imposibles: muy por debajo de lo que rueda el más rápido (atajos, fallos del cronometraje)
    const allT = E.flatMap(e => e.laps.map(l => l.t)), floor = allT.length >= 20 ? quant(allT, 0.03) * 0.97 : 0;
    E.forEach(e => {
      const m = med(e), L = e.laps, ev = [];
      L.forEach(l => { l.kind = l.t < 0.6 * m || l.t < floor ? 'x' : 'ok'; });
      if (hasPc) { let run = L[0].pc ?? 0; L.forEach((l, i) => { if (i > 0 && l.pc != null) { if (l.pc > run) ev.push(i); run = l.pc; } }); } // si el contador baja (fallo de Apex), se sigue desde ahí
      else if (share >= 0.4 && E.length >= 3) L.forEach((l, i) => { if (i > 0 && longLap(e, l, m)) ev.push(i); });
      const blocks = [];
      ev.forEach(i => {
        let a = i, b = i;
        if (hasPc && L[i].t < 1.3 * m && i > 0 && L[i - 1].t > 1.3 * m) a = i - 1;          // el contador llegó una vuelta tarde
        if (hasPc && L[i].t < 1.3 * m && i + 1 < L.length && L[i + 1].t > 1.3 * m) b = i + 1; // o una vuelta pronto
        const last = blocks[blocks.length - 1];
        if (last && a <= last.b + 2) { last.b = Math.max(last.b, b); return; }
        blocks.push({ a, b, auto: !hasPc });
      });
      // un salto del contador sin tiempo perdido no es una parada (fallo del cronometraje)
      for (let k = blocks.length - 1; k >= 0; k--) { const bl = blocks[k]; let s = 0; for (let i = bl.a; i <= bl.b; i++) s += L[i].t; if (s < 1.15 * m * (bl.b - bl.a + 1)) blocks.splice(k, 1); }
      blocks.forEach((bl, k) => { // vuelta(s) de salida de box: siguen siendo claramente lentas
        const stop = k + 1 < blocks.length ? blocks[k + 1].a : L.length;
        let ext = 0; while (bl.b + 1 < stop && ext < 2 && L[bl.b + 1].t > 1.06 * m) { bl.b++; ext++; }
        for (let i = bl.a; i <= bl.b; i++) {
          L[i].kind = L[i].kind === 'x' ? 'x' : 'pit';
          // en la vuelta de box, Apex a veces da menos tiempo del que pasó de verdad (no cuenta parte del pit lane): manda el reloj
          if (i > 0 && L[i].ts && L[i - 1].ts) { const real = L[i].ts - L[i - 1].ts; if (real > L[i].t + 3 && real < L[i].t + 600) L[i].t = Math.round(real * 1000) / 1000; }
        }
      });
      e.pits = blocks.map((bl, k) => ({ idx: k, a: bl.a, b: bl.b, lap: L[bl.a].n, auto: bl.auto, time: L.slice(bl.a, bl.b + 1).reduce((x, l) => x + l.t, 0), nl: bl.b - bl.a + 1 }));
      e.hasPc = hasPc;
    });
  }

  function buildStints(E, cutPct) {
    const cut = 1 + (cutPct || 3) / 100;
    E.forEach(e => {
      const L = e.laps, segs = []; let a = 0;
      e.pits.forEach(p => { if (p.a > a) segs.push([a, p.a - 1]); a = p.b + 1; });
      if (a < L.length) segs.push([a, L.length - 1]);
      e.stints = segs.map(([i0, i1], k) => {
        const ls = L.slice(i0, i1 + 1);
        ls.forEach(l => { l.st = k; if (l.kind === 'ok' && l.n === 1) l.kind = 'start'; });
        const cand = ls.filter(l => l.kind === 'ok');
        const best = cand.length ? Math.min(...cand.map(l => l.t)) : null;
        cand.forEach(l => { if (l.t > best * cut) l.kind = 'inc'; else l.kind = 'clean'; });
        return { idx: k, i0, i1, n0: L[i0].n, n1: L[i1].n, laps: ls };
      });
      L.forEach(l => { if (l.st == null) l.st = -1; });
      const clean = L.filter(l => l.kind === 'clean').map(l => l.t);
      e.pace = median(clean); e.best = clean.length ? Math.min(...clean) : null; e.nClean = clean.length;
    });
  }

  // ---------- 3. Referencia de la parrilla: lo que rodaba "el resto" en cada vuelta ----------
  function fieldRef(E) {
    const pool = {}; let lo = Infinity, hi = -Infinity;
    E.forEach(e => e.laps.forEach(l => { if (l.kind === 'clean') { (pool[l.n] = pool[l.n] || []).push(l.t); lo = Math.min(lo, l.n); hi = Math.max(hi, l.n); } }));
    const ref = {}, p25 = {}, p75 = {}, all = E.flatMap(e => e.laps.filter(l => l.kind === 'clean').map(l => l.t)), gm = median(all);
    for (let n = lo; n <= hi; n++) {
      let v = []; for (let d = -2; d <= 2; d++) if (pool[n + d]) v = v.concat(pool[n + d]);
      if (v.length >= 5) { ref[n] = median(v); p25[n] = quant(v, 0.25); p75[n] = quant(v, 0.75); }
    }
    return { ref, p25, p75, median: gm, lo, hi };
  }

  function stintStats(E, F) {
    E.forEach(e => {
      e.laps.forEach(l => { const r = F.ref[l.n]; l.d = r != null && (l.kind === 'clean' || l.kind === 'inc') ? l.t - r : null; });
      e.stints.forEach(st => {
        const cl = st.laps.filter(l => l.kind === 'clean'), ts = cl.map(l => l.t), dl = cl.filter(l => l.d != null);
        const seq = st.laps.map(l => (l.kind === 'clean' || l.kind === 'inc') ? l.t : null);
        Object.assign(st, { n: st.laps.length, nClean: cl.length, best: ts.length ? Math.min(...ts) : null, pace: median(ts), mean: ts.length ? mean(ts) : null, sd: sd(ts),
          b3: bestRun(seq, 3), b5: bestRun(seq, 5), slope: slope(cl.map(l => [l.n, l.t])), dField: dl.length >= 3 ? median(dl.map(l => l.d)) : null, sdField: sd(dl.map(l => l.d)), nField: dl.length,
          slopeField: slope(dl.map(l => [l.n, l.d])), inc: st.laps.filter(l => l.kind === 'inc').length,
          drivers: [...new Set(st.laps.map(l => l.drv).filter(d => d && !junk(d)))] });
        // primera mitad frente a segunda mitad del relevo (con la pista descontada si se puede)
        if (dl.length >= 8) { const h = dl.length >> 1; st.half = median(dl.slice(h).map(l => l.d)) - median(dl.slice(0, h).map(l => l.d)); } else st.half = null;
      });
      // regularidad: cuánto bailan sus vueltas limpias alrededor del ritmo de cada relevo
      const res = e.stints.flatMap(st => st.laps.filter(l => l.kind === 'clean').map(l => l.t - st.pace));
      e.sd = sd(res);
      const seqAll = e.laps.map(l => (l.kind === 'clean' || l.kind === 'inc') ? l.t : null);
      e.b3 = bestRun(seqAll, 3); e.b5 = bestRun(seqAll, 5); e.b10 = bestRun(seqAll, 10);
      const dAll = e.laps.filter(l => l.kind === 'clean' && l.d != null).map(l => l.d);
      e.dField = dAll.length >= 3 ? median(dAll) : null;
      e.pits.forEach(p => { p.loss = e.pace != null ? p.time - p.nl * e.pace : null; });
      e.pitLoss = e.pits.reduce((x, p) => x + (p.loss || 0), 0);
      e.incLoss = e.laps.filter(l => l.kind === 'inc').reduce((x, l) => x + (l.t - (e.stints[l.st] && e.stints[l.st].pace != null ? e.stints[l.st].pace : e.pace)), 0);
      e.nInc = e.laps.filter(l => l.kind === 'inc').length;
      e.total = e.laps.reduce((x, l) => x + l.t, 0);
      // tráfico: vueltas pegado al de delante
      const tr = e.laps.filter(l => l.kind === 'clean' && l.gap != null && l.d != null);
      const inT = tr.filter(l => l.gap < 0.6), free = tr.filter(l => l.gap >= 1.5);
      e.traffic = tr.length >= 8 ? { n: tr.length, nIn: inT.length, share: inT.length / tr.length, dIn: inT.length >= 3 ? median(inT.map(l => l.d)) : null, dFree: free.length >= 3 ? median(free.map(l => l.d)) : null } : null;
      // posiciones
      const ps = e.laps.filter(l => l.pos).map(l => l.pos);
      e.posStart = ps.length ? ps[0] : null; e.posEnd = ps.length ? ps[ps.length - 1] : null; e.posBest = ps.length ? Math.min(...ps) : null;
    });
  }
  const rankOf = (E, e, f, desc) => { const v = f(e); if (v == null) return null; const o = E.map(f).filter(x => x != null); return o.filter(x => desc ? x > v + 1e-9 : x < v - 1e-9).length + 1; };

  // ---------- 4. La sesión completa ----------
  function session(s, o) {
    o = o || {};
    const isRace = o.isRace != null ? o.isRace : !/CRONO|QUALI|CLASIF|ENTREN|PRACT|LIBRE/i.test((s.type || '') + ' ' + (s.title || ''));
    const E = entries(s, o.canon).filter(e => e.laps.length >= 2);
    findPits(E, isRace); buildStints(E, o.cutPct);
    const F = fieldRef(E); stintStats(E, F);
    E.sort((a, b) => (a.pos ?? 999) - (b.pos ?? 999) || (a.pace ?? 999) - (b.pace ?? 999));
    const pl = E.flatMap(e => e.pits.map(p => p.loss)).filter(x => x != null);
    E.forEach(e => { const pf = paceProfile(e); e.prof = pf; e.attack = pf ? pf.attack : null; e.comfort = pf ? pf.comfort : null; });
    E.forEach(e => { e.rk = { attack: rankOf(E, e, x => x.attack), comfort: rankOf(E, e, x => x.comfort), best: rankOf(E, e, x => x.best), pace: rankOf(E, e, x => x.pace), b5: rankOf(E, e, x => x.b5), sd: rankOf(E, e, x => x.sd), b3: rankOf(E, e, x => x.b3) }; });
    return { entries: E, field: F, isRace, hasPits: E.some(e => e.pits.length), pitLossMed: median(pl), n: E.length };
  }

  // ---------- 5. Efecto de cada parada: qué cambió en el ritmo frente al resto, antes y después ----------
  // changed[k] = true (cambió de kart) / false (mismo kart) / null (sin marcar)
  function pitEffects(e, changed) {
    return e.pits.map((p, k) => {
      const a = e.stints.filter(st => st.i1 < p.a).pop(), b = e.stints.find(st => st.i0 > p.b), ch = changed ? changed[k] : null;
      const r = { idx: k, lap: p.lap, loss: p.loss, changed: ch == null ? null : !!ch, before: a || null, after: b || null, delta: null, se: null, raw: null };
      if (a && b && a.pace != null && b.pace != null) r.raw = b.pace - a.pace;
      if (a && b && a.dField != null && b.dField != null) { r.delta = b.dField - a.dField; r.se = Math.sqrt((a.sdField || 0) ** 2 / a.nField + (b.sdField || 0) ** 2 / b.nField); }
      r.clear = r.delta != null && Math.abs(r.delta) > Math.max(0.05, 2 * (r.se || 0));
      return r;
    });
  }

  // ---------- 6. Cara a cara con un rival ----------
  function h2h(e, r) {
    const me = new Map(e.laps.map(l => [l.n, l])), common = r.laps.filter(l => me.has(l.n)).map(l => l.n);
    if (common.length < 2) return null;
    const n1 = common[0], N = common[common.length - 1], useTs = e.hasTs && r.hasTs;
    const rv = new Map(r.laps.map(l => [l.n, l]));
    // distancia vuelta a vuelta: positivo = voy por delante
    const gap = []; let ce = 0, cr = 0;
    common.forEach(n => { const a = me.get(n), b = rv.get(n); if (useTs) gap.push([n, b.ts - a.ts]); else { ce += a.t; cr += b.t; gap.push([n, cr - ce]); } });
    const final = gap[gap.length - 1][1];
    // la misma distancia descontando lo perdido en las paradas de cada uno: queda solo lo ganado o perdido rodando
    const exc = x => { const m = new Map(); let c = 0; x.laps.forEach(l => { if (l.kind === 'pit') c += l.t - x.pace; m.set(l.n, c); }); return m; };
    const xe = exc(e), xr = exc(r), gapAdj = gap.map(([n, g]) => [n, g + (xe.get(n) || 0) - (xr.get(n) || 0)]);
    const within = (x, l) => l.n > n1 && l.n <= N;
    const part = x => { const L = x.laps.filter(l => within(x, l)); const pace = x.pace;
      const pit = L.filter(l => l.kind === 'pit').reduce((s, l) => s + l.t - pace, 0), inc = L.filter(l => l.kind === 'inc' || l.kind === 'x' || l.kind === 'start').reduce((s, l) => s + l.t - pace, 0);
      return { pit, inc, npit: new Set(x.pits.filter(p => x.laps[p.a].n > n1 && x.laps[p.a].n <= N).map(p => p.idx)).size }; };
    const pe = part(e), pr = part(r), start = gap[0][1];
    // todo en "segundos a mi favor" (positivo = gano yo)
    const comp = { start, pits: pr.pit - pe.pit, inc: pr.inc - pe.inc }; comp.pace = final - comp.start - comp.pits - comp.inc;
    let won = 0, lost = 0; common.forEach(n => { const a = me.get(n), b = rv.get(n); if (a.kind === 'clean' && b.kind === 'clean') { if (a.t < b.t - 0.0005) won++; else if (b.t < a.t - 0.0005) lost++; } });
    return { rival: r, n1, N, useTs, gap, gapAdj, final, comp, won, lost, laps: N - n1, paceDiff: e.pace != null && r.pace != null ? e.pace - r.pace : null, bestDiff: e.best != null && r.best != null ? e.best - r.best : null,
      atkDiff: e.attack != null && r.attack != null ? e.attack - r.attack : null, confDiff: e.comfort != null && r.comfort != null ? e.comfort - r.comfort : null,
      b5Diff: e.b5 != null && r.b5 != null ? e.b5 - r.b5 : null, sdDiff: e.sd != null && r.sd != null ? e.sd - r.sd : null, lapDiff: e.laps.length - r.laps.length };
  }

  // media móvil de la diferencia con la parrilla (para ver la tendencia sin el ruido de cada vuelta)
  function rolling(e, w) {
    w = w || 5; const pts = e.laps.filter(l => l.kind === 'clean' && l.d != null), out = [];
    pts.forEach((l, i) => { const a = Math.max(0, i - (w >> 1)), b = Math.min(pts.length, a + w), seg = pts.slice(Math.max(0, b - w), b).filter(x => x.st === l.st); if (seg.length >= Math.min(3, w)) out.push({ n: l.n, v: mean(seg.map(x => x.d)), st: l.st }); });
    return out;
  }

  // el día sesión a sesión de un piloto
  function dayTrend(sessions, name, o) {
    const out = [];
    sessions.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).forEach(s => {
      let R; try { R = session(s, o); } catch (err) { return; }
      const e = R.entries.find(x => x.name === name || x.drivers.includes(name)); if (!e || e.pace == null) return;
      const paces = R.entries.map(x => x.pace).filter(x => x != null), bests = R.entries.map(x => x.best).filter(x => x != null);
      out.push({ s, kart: e.kart, pos: e.pos, n: R.n, laps: e.laps.length, best: e.best, bestRk: e.rk.best, pace: e.pace, paceRk: e.rk.pace, vsMed: e.pace - median(paces), vsBest: e.best - Math.min(...bests), sd: e.sd, pits: e.pits.length, isRace: R.isRace });
    });
    return out;
  }


  // ---------- 7. Vuelta a vuelta a fondo: rachas rápidas, tramos regulares, reparto de tiempos ----------
  // tramos de vueltas seguidas de verdad: se cortan en la salida, las paradas y las vueltas imposibles
  function segments(e) { const out = []; let cur = []; e.laps.forEach(l => { if (l.kind === 'clean' || l.kind === 'inc') cur.push(l); else { if (cur.length) out.push(cur); cur = []; } }); if (cur.length) out.push(cur); return out; }
  const runInfo = ls => { const t = ls.map(l => l.t); return { n: ls.length, n0: ls[0].n, n1: ls[ls.length - 1].n, min: Math.min(...t), max: Math.max(...t), avg: mean(t), range: Math.max(...t) - Math.min(...t) }; };
  const better = (a, b) => !b || a.n > b.n || (a.n === b.n && a.avg < b.avg);
  // racha más larga de vueltas seguidas en o por debajo de un tiempo
  function runBelow(e, thr) { let best = null, count = 0; segments(e).forEach(sg => { let cur = []; const close = () => { if (cur.length) { const r = runInfo(cur); if (better(r, best)) best = r; } cur = []; }; sg.forEach(l => { if (l.t <= thr + 1e-9) { cur.push(l); count++; } else close(); }); close(); }); return { best, count }; }
  // tramo más largo de vueltas seguidas que caben en un arco (máxima − mínima ≤ arco)
  function runWithin(e, arc) { let best = null; segments(e).forEach(sg => { let a = 0; for (let b = 0; b < sg.length; b++) { for (;;) { let mn = Infinity, mx = -Infinity; for (let i = a; i <= b; i++) { if (sg[i].t < mn) mn = sg[i].t; if (sg[i].t > mx) mx = sg[i].t; } if (mx - mn <= arc + 1e-9) break; a++; } if (b - a + 1 >= 2) { const r = runInfo(sg.slice(a, b + 1)); if (better(r, best)) best = r; } } }); return best; }
  // las k vueltas seguidas más clavadas (menor diferencia entre la más rápida y la más lenta)
  function tightest(e, k) { let best = null; segments(e).forEach(sg => { for (let i = 0; i + k <= sg.length; i++) { const r = runInfo(sg.slice(i, i + k)); if (!best || r.range < best.range - 1e-9 || (Math.abs(r.range - best.range) < 1e-9 && r.avg < best.avg)) best = r; } }); return best; }
  // ritmo de ataque y de confort, y la franja de 0,15 s donde más vueltas repite
  function paceProfile(e, bandW) {
    const t = e.laps.filter(l => l.kind === 'clean').map(l => l.t).sort((a, b) => a - b); if (t.length < 4) return null;
    const k = Math.max(3, Math.ceil(t.length * 0.2)), a = Math.floor(t.length * 0.25), b = Math.max(a + 1, Math.ceil(t.length * 0.75)), w = bandW || 0.15;
    let band = null; for (let i = 0, j = 0; i < t.length; i++) { if (j < i) j = i; while (j + 1 < t.length && t[j + 1] - t[i] <= w + 1e-9) j++; const n = j - i + 1; if (!band || n > band.n) band = { n, lo: t[i], hi: t[j], avg: mean(t.slice(i, j + 1)) }; }
    return { attack: mean(t.slice(0, k)), nAttack: k, comfort: mean(t.slice(a, b)), nComfort: b - a, band, bandW: w, n: t.length };
  }
  // tandas de ritmo: grupos de vueltas seguidas muy parecidas (caben en el arco) y de al menos minLen vueltas; sin solaparse, primero las más rápidas
  function tandas(e, arc, minLen) {
    const cands = []; segments(e).forEach(sg => { let a = 0; const st = [];
      for (let b = 0; b < sg.length; b++) { for (;;) { let mn = Infinity, mx = -Infinity; for (let i = a; i <= b; i++) { if (sg[i].t < mn) mn = sg[i].t; if (sg[i].t > mx) mx = sg[i].t; } if (mx - mn <= arc + 1e-9) break; a++; } st[b] = a; }
      for (let b = 0; b < sg.length; b++) if ((b === sg.length - 1 || st[b + 1] > st[b]) && b - st[b] + 1 >= minLen) cands.push(sg.slice(st[b], b + 1)); });
    const runs = cands.map(ls => Object.assign(runInfo(ls), { sd: sd(ls.map(l => l.t)), laps: ls.map(l => l.t) })).sort((x, y) => x.avg - y.avg), out = [];
    runs.forEach(r => { if (!out.some(o => !(r.n1 < o.n0 || r.n0 > o.n1))) out.push(r); });
    return out;
  }
  function lapDeep(e, o) {
    o = o || {}; const margin = o.margin == null ? 0.3 : o.margin, arc = o.arc == null ? 0.2 : o.arc, segs = segments(e), all = segs.flat(); if (all.length < 4 || e.best == null) return null;
    const thr = o.thr != null ? o.thr : e.best + margin, fast = runBelow(e, thr), reg = runWithin(e, arc);
    // escalera de tiempos: cuántas vueltas y qué racha por debajo de cada marca
    const step = e.best > 80 ? 0.2 : 0.1, base = Math.ceil((e.best + 1e-9) / step) * step, ladder = [];
    for (let i = 0; i < 7; i++) { const t = Math.round((base + i * step) * 1000) / 1000, r = runBelow(e, t - 0.0005); ladder.push({ t, count: r.count, run: r.best }); }
    const arcs = [0.1, 0.15, 0.2, 0.3, 0.5].map(a => ({ arc: a, run: runWithin(e, a) }));
    // reparto de tiempos en tramos de una décima (o dos)
    const b0 = Math.floor(e.best / step) * step, hist = []; for (let i = 0; i < 12; i++) hist.push({ a: b0 + i * step, b: b0 + (i + 1) * step, n: 0 }); let over = 0;
    all.forEach(l => { const i = Math.floor((l.t - b0) / step + 1e-9); if (i >= 0 && i < hist.length) hist[i].n++; else over++; });
    while (hist.length > 4 && hist[hist.length - 1].n === 0) hist.pop();
    // de una vuelta a la siguiente
    const jumps = []; segs.forEach(sg => { for (let i = 1; i < sg.length; i++) jumps.push({ n: sg[i].n, d: sg[i].t - sg[i - 1].t }); });
    const cleanJ = jumps.filter(j => Math.abs(j.d) < e.best * 0.03).map(j => Math.abs(j.d));
    // bloques de 5 vueltas
    const blocks = []; segs.forEach(sg => { for (let i = 0; i + 3 <= sg.length; i += 5) { const part = sg.slice(i, i + 5).filter(l => l.kind === 'clean'); if (part.length >= 3) blocks.push({ n0: sg[i].n, n1: sg[Math.min(i + 4, sg.length - 1)].n, avg: mean(part.map(l => l.t)), n: part.length }); } });
    const within = d => all.filter(l => l.t <= e.best + d + 1e-9).length;
    return { n: all.length, thr, margin, arc, fast, reg, ladder, arcs, hist, over, step, t5: tightest(e, 5), t10: tightest(e, 10), jumpMed: median(cleanJ), jumpMax: jumps.slice().sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0] || null,
      blocks, w02: within(0.2), w05: within(0.5), w10: within(1), segs, prof: paceProfile(e), tandas: tandas(e, arc, o.minLen || 5), minLen: o.minLen || 5, b3: e.b3, b5: e.b5, b10: e.b10 };
  }

  // dónde está la mejor media de k vueltas seguidas (qué vueltas son)
  function bestRunAt(e, k) { let best = null; segments(e).forEach(sg => { for (let i = 0; i + k <= sg.length; i++) { const r = runInfo(sg.slice(i, i + k)); if (!best || r.avg < best.avg) best = r; } }); return best; }
  // qué vueltas se usan y cuáles se descartan de un piloto
  function lapUse(e) { const c = { total: e.laps.length, clean: 0, inc: 0, pit: 0, start: 0, x: 0 }; e.laps.forEach(l => { c[l.kind] = (c[l.kind] || 0) + 1; }); c.seq = c.clean + c.inc; return c; }

  // ---------- 8. Fila de box: qué kart físico llevó cada uno ----------
  // En el box esperan N karts de reserva en fila. Quien para coge el primero de la fila y deja el suyo al final (el dorsal viaja con el piloto).
  // reserves = nombres de los karts de reserva, en orden de fila. override(e, k) = nº de kart que se sabe que cogió en esa parada (o null).
  function boxQueue(E, reserves, override) {
    const ev = []; E.forEach(e => { let cum = 0; const at = e.laps.map(l => (cum += l.t)); e.pits.forEach((p, k) => { const prev = e.laps[p.a - 1]; ev.push({ e, k, lap: p.lap, t: prev ? (prev.ts != null ? prev.ts : at[p.a - 1]) : 0, clock: !!(prev && prev.ts != null) }); }); });
    ev.sort((a, b) => a.t - b.t);
    const queue = reserves.slice(), cur = new Map(E.map(e => [e, String(e.kart)])), karts = new Map(E.map(e => [e, {}]));
    // el kart de cada relevo: se recorre la carrera de cada uno en orden
    const stintOf = (e, p) => e.stints.find(st => st.i0 > e.pits[p].b), first = e => e.stints.find(st => !e.pits.length || st.i1 < e.pits[0].a);
    E.forEach(e => { const f = first(e); if (f) karts.get(e)[f.idx] = cur.get(e); });
    ev.forEach((x, i) => { const left = cur.get(x.e), ov = override ? override(x.e, x.k) : null; let took;
      if (ov) { took = String(ov); const qi = queue.indexOf(took); if (qi >= 0) queue.splice(qi, 1); else if (queue.length) queue.shift(); x.manual = true; }
      else if (queue.length) took = queue.shift(); else took = left; // sin karts esperando: sigue con el suyo
      if (took !== left) queue.push(left);
      x.left = left; x.took = took; x.queue = queue.slice(); x.close = i > 0 && Math.abs(x.t - ev[i - 1].t) < 6;
      if (x.close) ev[i - 1].close = true;
      cur.set(x.e, took); const st = stintOf(x.e, x.k); if (st) karts.get(x.e)[st.idx] = took; });
    return { events: ev, karts, queueEnd: queue, reserves: reserves.slice() };
  }
  // Rendimiento de cada kart físico y de cada piloto, separados: ritmo del relevo frente al resto = nivel del piloto + kart.
  // Se resuelve cruzando los relevos (cada piloto lleva varios karts y cada kart lo llevan varios pilotos), con prudencia cuando hay pocas vueltas.
  function kartModel(E, karts) {
    const obs = []; E.forEach(e => e.stints.forEach(st => { const k = karts.get(e) && karts.get(e)[st.idx]; if (k != null && st.dField != null && st.nField >= 3) obs.push({ e, k, y: st.dField, w: st.nField, st }); }));
    const K = {}, D = new Map(); obs.forEach(o => { K[o.k] = 0; D.set(o.e, 0); });
    for (let it = 0; it < 60; it++) {
      D.forEach((_, e) => { let a = 0, b = 0; obs.forEach(o => { if (o.e === e) { a += o.w * (o.y - K[o.k]); b += o.w; } }); D.set(e, a / (b + 1)); });
      Object.keys(K).forEach(k => { let a = 0, b = 0; obs.forEach(o => { if (o.k === k) { a += o.w * (o.y - D.get(o.e)); b += o.w; } }); K[k] = a / (b + 8); });
      const m = mean(Object.values(K)); Object.keys(K).forEach(k => { K[k] -= m; }); D.forEach((v, e) => D.set(e, v + m));
    }
    const kl = Object.keys(K).map(k => { const o = obs.filter(x => x.k === k), laps = o.reduce((x, y) => x + y.w, 0), drv = [...new Set(o.map(x => x.e.name))];
      return { kart: k, effect: K[k], laps, stints: o.map(x => ({ name: x.e.name, n0: x.st.n0, n1: x.st.n1, pace: x.st.pace, d: x.y, resid: x.y - D.get(x.e) })), drivers: drv, conf: laps >= 25 && drv.length >= 2 ? 'buena' : laps >= 12 ? 'media' : 'baja' }; }).sort((a, b) => a.effect - b.effect);
    const dl = [...D.keys()].map(e => { const o = obs.filter(x => x.e === e), w = o.reduce((x, y) => x + y.w, 0); return { e, level: D.get(e), raw: e.dField, luck: w ? o.reduce((x, y) => x + y.w * K[y.k], 0) / w : 0, karts: o.map(x => x.k) }; }).sort((a, b) => a.level - b.level);
    return { karts: kl, drivers: dl, n: obs.length };
  }

  // ataque y confort con vueltas seguidas: de todas las series de k vueltas seguidas, la mejor media (ataque) y la media «normal», la mediana (confort)
  function seqPace(e, k) { const av = []; let best = null; segments(e).forEach(sg => { for (let i = 0; i + k <= sg.length; i++) { const r = runInfo(sg.slice(i, i + k)); av.push(r.avg); if (!best || r.avg < best.avg) best = r; } });
    return av.length ? { attack: best.avg, comfort: median(av), run: best, n: av.length, k } : null; }
  root.Analisis = { seqPace, boxQueue, kartModel, bestRunAt, lapUse, paceProfile, tandas, lapDeep, runBelow, runWithin, tightest, session, pitEffects, h2h, rolling, dayTrend, entries, median, mean, sd, quant, slope };
})(typeof window !== 'undefined' ? window : globalThis);
