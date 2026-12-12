// ===== Análisis de carrera: pantalla =====
// Dibuja la pestaña "Análisis de carrera" con lo que calcula analisis.js. index.html le pasa los datos y las utilidades (ctx).
(function (root) {
  const A = root.Analisis;
  const CSS = `
  .an{--an1:#338ced;--an2:#e76624;--an3:#00a888;--an4:#d28e05}
  html[data-fondo="claro"] .an{--an1:#257de0;--an2:#f47230;--an3:#00b894;--an4:#f2a600}
  .an h3{margin:0 0 2px;font:700 19px var(--f-tit,"Barlow Condensed");letter-spacing:.3px}
  .an .lead{color:var(--mute);font-size:12px;margin-bottom:10px;white-space:normal}
  .an .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:8px}
  .an .tile{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:9px 11px;min-width:0}
  .an .tile .l{font-size:11px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em}
  .an .tile .v{font:700 27px/1.1 var(--f-tit,"Barlow Condensed");white-space:nowrap}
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
  .an .story p{margin:0 0 8px;line-height:1.6;white-space:normal;font-size:14px}
  .an .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px}
  .an .pc{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-width:0}
  .an .pc .ph{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:2px}
  .an .pc .pt{font:700 17px var(--f-tit,"Barlow Condensed");letter-spacing:.3px}
  .an .pc .lv{font-size:11px;font-weight:600;border:1px solid var(--line);border-radius:999px;padding:2px 9px;white-space:nowrap;color:var(--mute)}
  .an .pc .lv.g{color:var(--fast);border-color:var(--fast)}.an .pc .lv.b{color:var(--slow);border-color:var(--slow)}
  .an .pc .pk{font:700 24px/1.15 var(--f-tit,"Barlow Condensed");margin-bottom:4px}
  .an .pc ul{margin:0;padding-left:17px;line-height:1.5;white-space:normal;font-size:13px}.an .pc li{margin:3px 0}
  .an .note{margin-top:8px;padding:8px 11px;border-left:3px solid var(--acc-line);background:var(--panel2);border-radius:0 8px 8px 0;font-size:13px;line-height:1.55;white-space:normal}
  .an .aw{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
  .an .aw>div{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:11px 13px;min-width:0;white-space:normal}
  .an .aw .at{font-size:11px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em}
  .an .aw .an1{font:700 23px/1.15 var(--f-tit,"Barlow Condensed");margin:2px 0;overflow-wrap:anywhere}
  .an .aw .av{font-family:"JetBrains Mono",monospace;color:var(--acc-txt);font-size:14px}
  .an .aw .ay{font-size:12px;color:var(--mute);margin-top:3px;line-height:1.45}
  .an .mvp{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--acc-bg);border:1px solid var(--acc-line);border-radius:12px;padding:10px 14px;margin:10px 0;white-space:normal}
  .an .mvp b{font:700 26px var(--f-tit,"Barlow Condensed");color:var(--acc-txt)}
  .an .pbar{height:8px;border-radius:4px;background:var(--acc-txt);min-width:3px}
  .an .hb{display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px;align-items:center;font-size:12px}
  .an .hb .hl{font-family:"JetBrains Mono",monospace;color:var(--mute);white-space:nowrap}
  .an .hb .ht{height:14px;border-radius:3px;background:var(--panel2);overflow:hidden}.an .hb .ht>i{display:block;height:100%;border-radius:3px;background:var(--acc-txt);min-width:2px}
  .an .hb .ht>i.o{background:var(--mute)}.an .hb .ht>i.g{background:var(--fast)}.an .hb .ht>i.r{background:var(--slow)}
  .an .hb .hv{font-family:"JetBrains Mono",monospace;white-space:nowrap}
  .an .lapg{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:4px;margin-top:8px}
  .an .lapg>div{border:1px solid var(--line);border-radius:6px;padding:3px 5px;font-size:11px;line-height:1.3;background:var(--panel2)}
  .an .lapg .ln{color:var(--mute);font-size:10px}.an .lapg .lt{font-family:"JetBrains Mono",monospace}
  .an .lapg .f{border-color:var(--fast);background:color-mix(in srgb,var(--fast) 14%,transparent)}.an .lapg .rg{box-shadow:0 0 0 2px var(--acc-line) inset}
  .an .lapg .sl{opacity:.75;border-color:var(--slow)}.an .lapg .pt{opacity:.5;border-style:dashed}.an .lapg .bst{border-color:var(--purple);background:color-mix(in srgb,var(--purple) 22%,transparent)}
  .an .hp{cursor:help;text-decoration:underline dotted;text-underline-offset:3px;text-decoration-color:var(--dim)}
  .an details.how{margin-top:12px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--panel2);white-space:normal}
  .an details.how summary{cursor:pointer;font-weight:600;font-size:13px}.an details.how dl{margin:8px 0 2px;font-size:13px;line-height:1.5}
  .an details.how dt{font-weight:700;color:var(--acc-txt);margin-top:7px}.an details.how dd{margin:0;color:var(--text)}
  .an .tnd{display:grid;gap:6px}.an .tnd>div{display:grid;grid-template-columns:34px minmax(110px,1.1fr) auto auto auto;gap:4px 14px;align-items:baseline;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 12px}
  .an .tnd>div.me{background:var(--acc-bg);border-color:var(--acc-line)}.an .tnd .tr{font:700 20px var(--f-tit,"Barlow Condensed");color:var(--mute)}
  .an .tnd .tm{font-family:"JetBrains Mono",monospace;font-size:16px;color:var(--acc-txt);white-space:nowrap}.an .tnd .tlp{grid-column:2/-1;font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--mute);white-space:normal;line-height:1.5}
  @media(max-width:640px){.an .tnd>div{grid-template-columns:28px 1fr auto}.an .tnd .tx{grid-column:2/-1}}
  .an .f2f{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
  .an .f2f>div{background:var(--panel2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;min-width:0;border-top:4px solid var(--line)}
  .an .f2f>div.me{background:var(--acc-bg);border-color:var(--acc-line)}
  .an .f2f .fn{font:700 21px var(--f-tit,"Barlow Condensed");overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.an .f2f .fl{font-size:11px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em;margin-top:9px}
  .an .f2f .fv{font:700 34px/1.05 var(--f-tit,"Barlow Condensed");white-space:nowrap}.an .f2f .fv.top{color:var(--acc-txt)}.an .f2f .fd{font-family:"JetBrains Mono",monospace;font-size:12px}
  .an .f2f .fs{font-size:12px;color:var(--mute);margin-top:8px;line-height:1.5;white-space:normal}
  .an .hero2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
  .an .hero2>div{border-radius:14px;padding:12px 16px;border:1px solid var(--acc-line);background:var(--acc-bg);min-width:0}
  .an .hero2 .hl2{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}.an .hero2 .hv2{font:700 44px/1.05 var(--f-tit,"Barlow Condensed");color:var(--acc-txt);white-space:nowrap}.an .hero2 .hs2{font-size:12px;color:var(--mute);white-space:normal}
  @media(max-width:520px){.an .hero2 .hv2{font-size:34px}}
  .an .lrn{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px}
  .an .lrn>div{background:var(--panel2);border:1px solid var(--line);border-left:4px solid var(--slow);border-radius:12px;padding:11px 14px;white-space:normal;font-size:13px;line-height:1.5;min-width:0}
  .an .lrn .lh{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.an .lrn .lt2{font:700 19px var(--f-tit,"Barlow Condensed")}.an .lrn .lg{font-family:"JetBrains Mono",monospace;color:var(--acc-txt);white-space:nowrap}
  .an .lrn .lk{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--mute);margin-top:7px}
  .an .okl{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}.an .okl>div{background:var(--panel2);border:1px solid var(--line);border-left:4px solid var(--fast);border-radius:10px;padding:8px 12px;white-space:normal;font-size:13px}
  .an .plan{counter-reset:p;display:grid;gap:8px;margin:0;padding:0;list-style:none}.an .plan li{background:var(--acc-bg);border:1px solid var(--acc-line);border-radius:12px;padding:10px 14px 10px 54px;position:relative;white-space:normal;font-size:14px;line-height:1.5}
  .an .plan li::before{counter-increment:p;content:counter(p);position:absolute;left:14px;top:8px;font:700 30px var(--f-tit,"Barlow Condensed");color:var(--acc-txt)}
  .an .duel{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px}
  .an .duel>div{background:var(--panel2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;min-width:0}
  .an .duel .dk{font:700 22px "Barlow Condensed";margin-bottom:2px}.an .duel table{width:100%}.an .duel td,.an .duel th{padding:5px 6px}
  .an .duel td.w{color:var(--acc-txt);font-weight:700}
  .an .vs{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:8px;margin-top:10px}
  .an .vs>div{text-align:left;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:9px 12px;font-size:13px;line-height:1.5;white-space:normal}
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


  // ---------- cómo se calcula cada cifra (ayuda al pasar por encima, glosario y lámina de exportación) ----------
  const DESC = 'Se descartan: la primera vuelta (salida), las vueltas de box y la de salida de box, las imposibles (atajos o fallos del crono) y las que son más de un 3 % más lentas que la mejor de su relevo (trompos, tráfico, adelantamientos)';
  const SEQ = 'Entran todas las vueltas seguidas, también las lentas; solo cortan la serie la salida, las vueltas de box y las imposibles';
  const HELP = {
    ritmo: ['Ritmo de carrera', 'La mediana de todas las vueltas limpias del piloto: la vuelta «normal» que repite. ' + DESC + '. El «mejor ritmo» es el piloto con la mediana más baja.'],
    limpias: ['Vueltas limpias', 'Todas las vueltas del piloto menos las descartadas. ' + DESC + '. El 3 % es el corte general de la app.'],
    vr: ['Vuelta rápida', 'La vuelta más rápida entre las limpias del piloto: una sola vuelta. ' + DESC + '.'],
    b3: ['Mejor media de 3, 5 y 10 vueltas', 'La media más baja que consigue en 3, 5 o 10 vueltas seguidas, sin saltarse ninguna: se cogen exactamente esas 3, 5 o 10 vueltas. ' + SEQ + '.'],
    ataque: ['Ritmo de ataque', 'La media de su 20 % de vueltas limpias más rápidas (mínimo 3 vueltas), estén seguidas o no. Solo se miran las vueltas limpias. ' + DESC + '.'],
    confort: ['Ritmo de confort', 'La media de la mitad central de sus vueltas limpias: se ordenan de rápida a lenta y se quitan el 25 % más rápido y el 25 % más lento. Solo se miran las vueltas limpias. ' + DESC + '.'],
    ataqueseq: ['Ataque con vueltas seguidas', 'La media más baja que consigue en una serie de vueltas seguidas (3, 5 o 10, las que elijas), sin saltarse ninguna. ' + SEQ + '.'],
    confortseq: ['Confort con vueltas seguidas', 'Se calculan las medias de todas sus series de vueltas seguidas (3, 5 o 10) y se coge la del medio (la mediana): lo que rueda normalmente cuando encadena esas vueltas. ' + SEQ + '.'],
    meta: ['Distancia en meta', 'Segundos entre los dos pilotos en la última vuelta que dieron ambos. Cuentan todas las vueltas, sin descartar ninguna.'],
    margen: ['Margen ataque–confort', 'Ritmo de confort menos ritmo de ataque: cuánto más rápido va cuando ataca. Se calcula con las mismas vueltas que esos dos ritmos. Un margen pequeño es un piloto que rueda siempre cerca de su límite.'],
    franja: ['Franja de 0,15 s más repetida', 'La franja de 0,15 s de ancho en la que caen más vueltas limpias suyas, estén seguidas o no, con cuántas son y su media. Solo se miran las vueltas limpias (sin salida, box, imposibles ni las más de un 3 % lentas).'],
    racha: ['Racha rápida', 'El mayor número de vueltas seguidas a menos del margen elegido (0,30 s por defecto) de su mejor vuelta. ' + SEQ + '; una vuelta por encima del margen termina la racha.'],
    regular: ['Tramo regular', 'El mayor número de vueltas seguidas que caben en el arco elegido: la más lenta menos la más rápida del tramo no supera ese arco. ' + SEQ + '.'],
    clavadas: ['5 y 10 vueltas más clavadas', 'Las 5 (o 10) vueltas seguidas con menos diferencia entre la más rápida y la más lenta; la cifra es esa diferencia. Se cogen exactamente 5 (o 10) vueltas. ' + SEQ + '.'],
    tanda: ['Tanda de ritmo', 'Un grupo de vueltas seguidas muy parecidas: todas caben en el arco elegido y son al menos el mínimo de vueltas elegido. Se usan todas las vueltas de la tanda, que se ven una a una. ' + SEQ + '. Se ordenan por su media; «±» es la desviación típica (cuánto se separa cada vuelta de la media) y «arco» la más lenta menos la más rápida.'],
    regularidad: ['Regularidad', 'Cuánto se separan sus vueltas limpias del ritmo de su relevo (desviación típica). Más bajo = más regular. Solo vueltas limpias. ' + DESC + '.'],
    resto: ['Frente al resto', 'Cada vuelta limpia del piloto menos la mediana de las vueltas limpias de toda la parrilla en esas mismas vueltas (dos antes y dos después). Negativo = más rápido que el conjunto. Así no influye que la pista mejore o empeore. Solo vueltas limpias.'],
    entre: ['De una vuelta a otra', 'Lo que suele cambiar su tiempo de una vuelta a la siguiente (mediana). Se comparan vueltas seguidas; no se cuentan los saltos de más del 3 % ni los cambios a través de una parada o la salida.'],
    lentas: ['Vueltas lentas', 'Las que son más de un 3 % más lentas que la mejor de su relevo. No entran en el ritmo; su coste es lo que exceden del ritmo del piloto. No incluyen la salida ni las de box.'],
    paradas: ['Perdido en paradas', 'El tiempo real (por reloj) de la vuelta de box y de la de salida de box, menos lo que habría tardado en esas vueltas a su ritmo. Se compara con la mediana del resto.'],
    tendencia: ['Tendencia', 'Cómo cambia su diferencia con la parrilla dentro de un relevo, del principio al final: a más, estable o a menos. Usa las vueltas limpias del relevo (mínimo 6).'],
    distancia: ['Distancia final y reparto', 'Segundos entre los dos en la última vuelta que dieron ambos; aquí cuentan todas las vueltas, sin descartar ninguna. Se reparte en salida, ritmo en pista, vueltas lentas y paradas; los cuatro trozos suman la distancia.'],
    ganadas: ['Vueltas ganadas', 'En cuántas vueltas fue más rápido cada uno. Solo se comparan las vueltas que fueron limpias para los dos.'],
    dist: ['Distinciones', 'Cada una premia al mejor de la sesión en una medida, con las mismas vueltas que usa esa medida. «El mejor en boxes» solo cuenta a quien hizo el número habitual de paradas; «Carrera más limpia» y «El más regular», a quien dio al menos el 80 % de las vueltas; «Mereció más», a quien tuvo un ritmo al menos dos puestos mejor que su resultado. Piloto de la carrera = el que más distinciones reúne.'],
    remontada: ['Mejor remontada', 'Puestos ganados entre la posición que marcaba Apex al final de la primera vuelta y la posición en meta.'],
    menosamas: ['De menos a más', 'Se parten sus vueltas limpias en dos mitades y se compara su diferencia con la parrilla en cada una. Gana quien más mejora en la segunda mitad (mínimo 10 vueltas limpias y el 80 % de la carrera).'],
    fila: ['Fila de box', 'En el box esperan los karts de reserva en fila. Quien para coge el primero de la fila y deja el suyo al final; el dorsal viaja con el piloto. El orden de las paradas sale de la hora de paso por meta justo antes de entrar a box. Así se sabe qué kart llevó cada uno en cada relevo.'],
    kartq: ['Rendimiento de cada kart', 'El ritmo de cada relevo frente al resto se reparte entre el nivel del piloto y el kart, cruzando todos los relevos (cada piloto lleva varios karts y cada kart lo llevan varios pilotos). Se usan las vueltas limpias de cada relevo (mínimo 3). Con pocas vueltas el valor se acerca a cero por prudencia. Negativo = kart más rápido que el kart medio de la carrera.'],
    suerte: ['Suerte con los karts', 'La calidad media de los karts que le tocaron, ponderada por las vueltas limpias que dio con cada uno. Negativo = le tocaron karts mejores que la media.'],
    mismokart: ['Mismo kart, distintos pilotos', 'Se comparan los relevos que dos pilotos hicieron con el mismo coche (en una carrera con paradas, según la fila de box). De cada relevo se usan sus vueltas limpias (mínimo 3). Como cada uno lo llevó en un momento distinto, el resultado se decide por «Frente al resto»: su ritmo menos lo que rodaba la parrilla en esas mismas vueltas. Menos de 0,05 s por vuelta es empate.'],
    sinkart: ['Ritmo sin el kart', 'Su ritmo frente al resto una vez descontada la calidad de los karts que llevó: lo que habría rodado con un kart medio. Es la mejor medida del piloto en una carrera con cambios de kart.'],
    escalera: ['Escalera de tiempos', 'Para cada marca, cuántas vueltas hizo por debajo y la racha más larga de vueltas seguidas por debajo de ella. ' + SEQ + '.'],
    bloques: ['Bloques de 5 vueltas', 'La media de las vueltas limpias de cada grupo de 5 vueltas seguidas; un bloque necesita al menos 3 limpias.']
  };
  // qué ayuda corresponde a cada rótulo de la pantalla
  const HELP_OF = [[/^mejor ritmo$|^ritmo|^dif\.$|al mejor ritmo/i, 'ritmo'], [/mejor media|\d+ ?v\b.*media/i, 'b3'], [/vuelta rápida|^mejor$|mejor vuelta|a la mejor/i, 'vr'], [/ataque/i, 'ataque'], [/confort/i, 'confort'], [/margen/i, 'margen'], [/franja/i, 'franja'],
    [/racha|vueltas en (ese )?margen|vueltas por debajo/i, 'racha'], [/tramo regular/i, 'regular'], [/clavadas/i, 'clavadas'], [/tanda/i, 'tanda'], [/regularidad|más regular/i, 'regularidad'], [/frente al resto|frente a la mediana/i, 'resto'], [/de una vuelta a otra|entre vueltas/i, 'entre'],
    [/lentas|carrera más limpia/i, 'lentas'], [/paradas|boxes/i, 'paradas'], [/de menos a más/i, 'menosamas'], [/tendencia/i, 'tendencia'], [/distancia final|^salida$|ritmo en pista/i, 'distancia'], [/vueltas ganadas/i, 'ganadas'], [/remontada/i, 'remontada'], [/ganador|mereció|distinciones/i, 'dist'], [/frente al kart medio|fiabilidad/i, 'kartq'], [/suerte con/i, 'suerte'], [/sin el kart/i, 'sinkart']];
  const helpFor = t => { const m = HELP_OF.find(x => x[0].test(t.trim())); return m ? HELP[m[1]] : null; };
  function applyHelp(el) { el.querySelectorAll('th, .tile .l, .aw .at, .pc .pt, h4').forEach(n => { if (n.title) return; const h = helpFor(n.textContent.replace(/[^\p{L}\p{N} .,–-]/gu, '').trim()); if (h) { n.title = h[0] + ': ' + h[1]; n.classList.add('hp'); } }); }
  const glossary = (keys, extra) => `<details class="how"><summary>ℹ️ Cómo se calcula cada cifra y qué vueltas se usan</summary><dl>${extra ? `<dt>En esta sesión</dt><dd>${extra}</dd>` : ''}${keys.map(k => `<dt>${HELP[k][0]}</dt><dd>${HELP[k][1]}</dd>`).join('')}</dl></details>`;

  // ---------- marcas de cambio de kart ----------
  // m = { '*': 1|0|null (toda la carrera), NOMBRE: [[cambio 1|0|null, nº de kart|null], …] una por parada }
  function changedOf(m, e) { if (S.bx) return e.pits.map((p, k) => { const x = S.bx.events.find(v => v.e === e && v.k === k); return x ? x.took !== x.left : null; });
    const a = m[e.name] || [], d = m['*']; return e.pits.map((p, k) => { const v = a[k] ? a[k][0] : null; return v != null ? !!v : d === 1 ? true : d === 0 ? false : null; }); } // '*': 1 todos cambian · 0 nadie · 2 parada a parada
  function kartsOf(m, e) {
    if (S.bx) { const o = {}, mk = S.bx.karts.get(e) || {}; e.stints.forEach(st => { o[st.idx] = { kart: mk[st.idx] != null ? mk[st.idx] : '?', sure: mk[st.idx] != null }; }); return o; }
    const ch = changedOf(m, e), a = m[e.name] || [], out = {}; let cur = String(e.kart), sure = true; let nth = 1;
    const order = [];
    e.stints.forEach(st => order.push({ t: 's', i: st.i0, st })); e.pits.forEach((p, k) => order.push({ t: 'p', i: p.a, k }));
    order.sort((x, y) => x.i - y.i).forEach(o => {
      if (o.t === 's') out[o.st.idx] = { kart: cur, sure };
      else if (ch[o.k] === true) { const k = a[o.k] && a[o.k][1]; nth++; cur = k ? String(k) : nth + 'º kart'; sure = true; } // sin número: «2º kart», «3º kart»…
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
  const chartBox = (c, legItems, title, sub, note) => { charts.push(c); S.notes[c.id] = note || ''; return `<div class="card"><h3>${title}</h3><div class="lead">${sub}</div>${legend(legItems)}<div class="cw" data-ch="${c.id}"></div>${note ? `<div class="note"><b>Qué dicen los datos:</b> ${note}</div>` : ''}</div>`; };


  // «66 vueltas limpias de 78 (fuera: la salida, 4 de box y 7 lentas)»
  function usedTxt(e) { const u = A.lapUse(e), out = []; if (u.start) out.push('la salida'); if (u.pit) out.push(u.pit + ' de box'); if (u.inc) out.push(u.inc + ' lenta' + (u.inc > 1 ? 's' : '')); if (u.x) out.push(u.x + ' imposible' + (u.x > 1 ? 's' : ''));
    return `${u.clean} vueltas limpias de ${u.total}${out.length ? ` (fuera: ${out.length > 1 ? out.slice(0, -1).join(', ') + ' y ' + out[out.length - 1] : out[0]})` : ' (no se descarta ninguna)'}`; }
  const runAtTxt = (e, k) => { const r = A.bestRunAt(e, k); return r ? `vueltas ${r.n0}–${r.n1}` : ''; };
  // ---------- la carrera en general: titulares, distinciones y mejores pilotos ----------
  function raceOverview(R, s) {
    const c = ctx, E = R.entries, N = E.length, e2 = x => c.esc(x.name), ok = E.filter(e => e.pace != null);
    if (ok.length < 3) return null;
    const maxL = Math.max(...E.map(e => e.laps.length)), full = ok.filter(e => e.laps.length >= maxL * 0.8), by = (a, f) => a.filter(e => f(e) != null && isFinite(f(e))).slice().sort((x, y) => f(x) - f(y));
    const halves = e => { const d = e.laps.filter(l => l.kind === 'clean' && l.d != null); if (d.length < 10) return null; const h = d.length >> 1; return A.median(d.slice(h).map(l => l.d)) - A.median(d.slice(0, h).map(l => l.d)); };
    const aw = [], add = (id, ico, t, e, val, why) => { if (e) aw.push({ id, ico, t, e, who: e.name, val, why }); };
    const P = by(ok, e => e.pace), B = by(ok, e => e.best), SDs = by(full, e => e.sd), B5 = by(ok, e => e.b5), race = R.isRace && E.some(e => e.pos != null);
    const win = race ? E.find(e => e.pos === 1) : null, sec = race ? E.find(e => e.pos === 2) : null, thr = race ? E.find(e => e.pos === 3) : null;
    // si los tiempos grabados no cuadran con la clasificación de Apex (vueltas que faltan), no se dan distancias
    const okH = h => h && h.final > 0 ? h : null, hw = okH(win && sec ? A.h2h(win, sec) : null), h3 = okH(win && thr ? A.h2h(win, thr) : null);
    if (win) add('win', '🏆', 'Ganador', win, hw ? '+' + secs(hw.final) : '', hw ? `Gana con ${secs(hw.final)} sobre ${e2(sec)}${win.posStart && win.posStart > 1 ? `, saliendo ${win.posStart}º de la primera vuelta` : ''}.` : 'Primero en la clasificación final.');
    if (B.length) add('best', '⚡', 'Vuelta rápida', B[0], f3(B[0].best), `Su mejor vuelta entre ${usedTxt(B[0])}.${B[1] ? ` ${secs(B[1].best - B[0].best)} mejor que la de ${e2(B[1])}.` : ''}`);
    if (P.length) add('pace', '🏁', 'Mejor ritmo', P[0], f3(P[0].pace), `La mediana más baja de la parrilla: la de sus ${usedTxt(P[0])}.${P[1] ? ` Le saca ${secs(P[1].pace - P[0].pace)} por vuelta a ${e2(P[1])}.` : ''}`);
    { const At = by(ok, e => e.attack), Co = by(ok, e => e.comfort);
      if (At.length) add('atk', '💥', 'Mejor ritmo de ataque', At[0], f3(At[0].attack), `La media de sus ${At[0].prof.nAttack} vueltas más rápidas de ${At[0].prof.n} limpias: nadie va más rápido cuando aprieta.${At[1] ? ` ${secs(At[1].attack - At[0].attack)} mejor que ${e2(At[1])}.` : ''}`);
      if (Co.length) add('conf', '🧘', 'Mejor ritmo de confort', Co[0], f3(Co[0].comfort), `La media de sus ${Co[0].prof.nComfort} vueltas centrales de ${Co[0].prof.n} limpias: el más rápido rodando sin forzar.${Co[1] ? ` ${secs(Co[1].comfort - Co[0].comfort)} mejor que ${e2(Co[1])}.` : ''}`); }
    if (SDs.length) add('sd', '🎯', 'El más regular', SDs[0], '±' + secs(SDs[0].sd), `Lo que menos se separan del ritmo de su relevo sus ${A.lapUse(SDs[0]).clean} vueltas limpias${SDs[1] ? ` (el siguiente, ${e2(SDs[1])}: ±${secs(SDs[1].sd)})` : ''}.`);
    if (race) { const g = E.filter(e => e.posStart && e.posEnd && e.posStart - e.posEnd > 0).sort((a, b) => (b.posStart - b.posEnd) - (a.posStart - a.posEnd))[0]; if (g) add('up', '🚀', 'Mejor remontada', g, '+' + (g.posStart - g.posEnd), `De ${g.posStart}º al final de la primera vuelta a ${g.posEnd}º en meta.`); }
    if (B5.length && B5[0].b5 != null) add('b5', '🔥', 'Mejor media de 5 vueltas', B5[0], f3(B5[0].b5), `La media más baja de 5 vueltas seguidas de toda la parrilla (${runAtTxt(B5[0], 5)}). Cuentan las 5, sin descartar ninguna.`);
    if (R.hasPits) { const cnt = {}; E.forEach(e => { cnt[e.pits.length] = (cnt[e.pits.length] || 0) + 1; }); const mode = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], pp = by(E.filter(e => e.pits.length === mode && mode > 0 && e.pits.every(p => p.loss != null && R.pitLossMed != null && p.loss >= 0.7 * R.pitLossMed)), e => e.pitLoss); // sin paradas «raras» (pasos por boxes sin parar, fallos del contador)
      if (pp.length >= 2) add('pit', '🔧', 'El mejor en boxes', pp[0], secs(pp[0].pitLoss), `Vuelta de box más vuelta de salida, por reloj, menos su ritmo. Lo que menos perdió en sus ${mode} parada${mode > 1 ? 's' : ''}: ${secs(pp[pp.length - 1].pitLoss - pp[0].pitLoss)} menos que el que más.`); }
    { const cl = by(full, e => e.incLoss); if (cl.length >= 2) add('clean', '🧼', 'Carrera más limpia', cl[0], cl[0].nInc ? secs(cl[0].incLoss) : '0 fallos', cl[0].nInc ? `Solo ${cl[0].nInc} vuelta${cl[0].nInc > 1 ? 's' : ''} lenta${cl[0].nInc > 1 ? 's' : ''} (más de un 3 % sobre la mejor de su relevo) en ${cl[0].laps.length} vueltas.` : `Ni una vuelta lenta en ${cl[0].laps.length} vueltas.`); }
    { const hv = full.map(e => ({ e, v: halves(e) })).filter(x => x.v != null && x.v < -0.1).sort((a, b) => a.v - b.v)[0]; if (hv) add('grow', '📈', 'De menos a más', hv.e, sg(hv.v) + ' s', `Mejoró ${secs(hv.v)} por vuelta frente al resto de la primera mitad de sus ${A.lapUse(hv.e).clean} vueltas limpias a la segunda.`); }
    if (race) { const un = ok.filter(e => e.pos != null && e.pos - e.rk.pace >= 2).sort((a, b) => (b.pos - b.rk.pace) - (a.pos - a.rk.pace))[0]; if (un) add('merit', '💎', 'Mereció más', un, ord(un.rk.pace) + ' en ritmo', `Tuvo el ${ord(un.rk.pace)} mejor ritmo pero acabó ${un.pos}º${un.incLoss > 15 ? `: perdió ${secs(un.incLoss)} en vueltas lentas` : ''}.`); }
    // piloto de la carrera: el que más distinciones reúne (a igualdad, el de mejor ritmo)
    const cnt = {}; aw.forEach(a => { cnt[a.who] = (cnt[a.who] || 0) + 1; });
    const mvpN = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || (E.find(e => e.name === a).rk.pace || 99) - (E.find(e => e.name === b).rk.pace || 99))[0], mvp = E.find(e => e.name === mvpN);
    // titulares
    const ins = [], med = A.median(ok.map(e => e.pace));
    if (hw) { const parts = [['la salida', hw.comp.start], ['el ritmo en pista', hw.comp.pace], ['los errores y vueltas lentas', hw.comp.inc], ['las paradas', hw.comp.pits]].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
      ins.push(`<b>Cómo se decidió:</b> ${e2(win)} ganó a ${e2(sec)} por ${secs(hw.final)}. Lo que más pesó fue ${parts[0][0]} (${sg(parts[0][1], 1)} s)${Math.abs(parts[1][1]) >= 1 ? ` y después ${parts[1][0]} (${sg(parts[1][1], 1)} s)` : ''}; vuelta a vuelta quedaron ${hw.won}–${hw.lost}.`); }
    { const At = by(ok, e => e.attack), Co = by(ok, e => e.comfort); if (At.length >= 2 && Co.length >= 2) { const mAll = A.median(ok.filter(e => e.attack != null).map(e => e.comfort - e.attack)), big = by(ok.filter(e => e.attack != null), e => -(e.comfort - e.attack))[0], small = by(ok.filter(e => e.attack != null), e => e.comfort - e.attack)[0];
      ins.push(`<b>Ataque y confort:</b> el más rápido atacando fue ${e2(At[0])} (${f3(At[0].attack)}) y el más rápido a ritmo de confort ${At[0] === Co[0] ? 'también él' : e2(Co[0])} (${f3(Co[0].comfort)}). De media, la parrilla gana ${secs(mAll)} por vuelta al atacar; quien más, ${e2(big)} (${secs(big.comfort - big.attack)}), y quien menos, ${e2(small)} (${secs(small.comfort - small.attack)}), que rueda siempre cerca de su límite.`); } }
    if (P.length >= 3) ins.push(`<b>Igualdad:</b> los tres mejores ritmos (${P.slice(0, 3).map(e2).join(', ')}) caben en ${secs(P[2].pace - P[0].pace)} por vuelta. Del más rápido al piloto medio hay ${secs(med - P[0].pace)} y al más lento ${secs(P[P.length - 1].pace - P[0].pace)}.`);
    if (race && P.length >= 3) { const pod = [win, sec, thr].filter(Boolean).map(e => e.name), pp = P.slice(0, 3).map(e => e.name), same = pod.every(n => pp.includes(n)), out = P.slice(0, 3).filter(e => !pod.includes(e.name)), inn = [win, sec, thr].filter(e => e && !pp.includes(e.name));
      ins.push(same ? '<b>Podio merecido:</b> los tres del podio fueron también los tres con mejor ritmo.' : `<b>Podio frente a ritmo:</b> ${out.map(e => `${e2(e)} tuvo el ${ord(e.rk.pace)} mejor ritmo y acabó ${e.pos != null ? e.pos + 'º' : 'fuera'}`).join('; ')}${inn.length ? `; ${inn.map(e => `${e2(e)} subió al podio con el ${ord(e.rk.pace)} ritmo`).join('; ')}` : ''}.`); }
    if (race) { const led = {}; E.forEach(e => { const n = e.laps.filter(l => l.pos === 1).length; if (n) led[e.name] = n; }); const L = Object.entries(led).sort((a, b) => b[1] - a[1]); if (L.length) ins.push(L.length === 1 ? `<b>Liderato:</b> ${c.esc(L[0][0])} lideró de principio a fin.` : `<b>Liderato:</b> ${L.length} pilotos pasaron primeros por meta en algún momento: ${L.slice(0, 5).map(([n, v]) => `${c.esc(n)} (${v} vuelta${v > 1 ? 's' : ''})`).join(', ')}.`); }
    { const F = R.field, ns = Object.keys(F.ref).map(Number).sort((a, b) => a - b); if (ns.length >= 12) { const t = Math.floor(ns.length / 3), a = A.median(ns.slice(0, t).map(n => F.ref[n])), b = A.median(ns.slice(-t).map(n => F.ref[n])), d = b - a; ins.push(Math.abs(d) < 0.1 ? '<b>Pista:</b> se mantuvo igual de rápida de principio a fin.' : `<b>Pista:</b> fue ${d < 0 ? 'a más' : 'a menos'}: la parrilla rodó ${secs(d)} por vuelta ${d < 0 ? 'más rápido' : 'más lento'} en el último tercio que en el primero.`); } }
    if (R.hasPits && R.pitLossMed != null) { const pl = E.filter(e => e.pits.length).map(e => e.pitLoss / e.pits.length); ins.push(`<b>Paradas:</b> cada parada costó unos ${secs(R.pitLossMed)} de mediana; entre el más rápido y el más lento en boxes hay ${secs(Math.max(...pl) - Math.min(...pl))} por parada.`); }
    { const tot = E.reduce((x, e) => x + (e.nInc || 0), 0), w = by(full, e => -e.incLoss)[0]; if (tot) ins.push(`<b>Errores:</b> ${tot} vueltas lentas en toda la parrilla (trompos, tráfico, adelantamientos)${w && w.incLoss > 5 ? `. Quien más tiempo se dejó fue ${e2(w)}: ${secs(w.incLoss)}` : ''}.`); }
    if (race) { let bestD = null; for (let i = 0; i + 1 < E.length; i++) { if (E[i].pos == null || E[i + 1].pos == null || E[i].laps.length !== E[i + 1].laps.length) continue; const h = A.h2h(E[i], E[i + 1]); if (h && h.final >= 0 && (!bestD || h.final < bestD.h.final)) bestD = { a: E[i], b: E[i + 1], h }; }
      if (bestD && bestD.a !== win) ins.push(`<b>Duelo más apretado:</b> ${e2(bestD.a)} y ${e2(bestD.b)} por el ${bestD.a.pos}º puesto, separados por ${secs(bestD.h.final)} en meta.`); }
    const top = (race ? E.filter(e => e.pace != null) : P).slice(0, 10), awOf = e => aw.filter(a => a.who === e.name);
    return { aw, ins, mvp, mvpN: cnt[mvpN] || 0, top, P, win, sec, thr, hw, h3, race, awOf, bestPace: P[0].pace, maxGap: Math.max(...top.map(e => e.pace)) - P[0].pace };
  }

  // ---------- aprendizajes del titular: qué mantener, qué mejorar y cómo, y en qué le han ganado ----------
  // Los segundos son estimaciones: lo que perdió frente a la mediana de la parrilla (o frente a su propio ritmo) en cada apartado.
  function learnings(o) {
    const { me, R, E, HA, LX, PE, h1, h2 } = o, c = ctx, e2 = x => c.esc(x.name), nC = me.nClean, d2 = v => v.toFixed(2).replace('.', ',');
    const oth = E.filter(e => e !== me && e.pace != null && e.laps.length >= me.laps.length * 0.8), N = oth.length + 1; if (oth.length < 2) return null;
    const med = f => A.median(oth.map(f).filter(v => v != null && isFinite(v))), bestOf = (f, hi) => oth.filter(e => f(e) != null && isFinite(f(e))).sort((a, b) => hi ? f(b) - f(a) : f(a) - f(b))[0];
    const imp = [], str = [], kart = [], lapsTxt = ls => ls.slice(0, 8).map(l => l.n).join(', ') + (ls.length > 8 ? '…' : '');
    const add = (key, ico, title, gain, what, how) => imp.push({ key, ico, title, gain, what, how });
    // 1 · vueltas lentas (errores y tráfico)
    { const inc = me.laps.filter(l => l.kind === 'inc'), m = med(e => e.incLoss), tr = inc.filter(l => l.gap != null && l.gap < 0.6), early = inc.filter(l => l.n <= Math.max(6, me.laps.length * 0.15));
      if (inc.length && me.incLoss > (m || 0) + 1) add('lentas', '⚠️', 'Vueltas lentas', me.incLoss - (m || 0),
        `${inc.length} vueltas lentas (la ${lapsTxt(inc)}) le costaron ${secs(me.incLoss)}; la parrilla perdió ${secs(m || 0)} de mediana. ${tr.length ? `${tr.length} fueron con un kart pegado delante (tráfico)` : 'En ninguna consta un kart pegado delante'}${early.length >= inc.length * 0.6 ? ' y la mayoría fueron al principio de la carrera' : ''}.`,
        tr.length >= inc.length * 0.5 ? 'Resolver los adelantamientos en una vuelta: preparar la salida de la curva anterior en vez de seguir al de delante varias vueltas. Si no hay hueco, dejar dos o tres karts de distancia para no perder el ritmo propio.' : early.length >= inc.length * 0.6 ? 'Casi todas llegan al principio: entrar en ritmo antes, con referencias de frenada claras desde la vuelta 2, y no pelear posiciones que cuestan más tiempo del que dan.' : 'Son fallos propios: mirar si se repiten en la misma zona de la carrera o tras un adelantamiento. Bajar un punto el ataque donde se falla vale más que lo que se gana apurando.');
      else if (me.incLoss <= (m || 0)) str.push(['Pocos errores', `${inc.length || 'Ninguna'} vuelta${inc.length === 1 ? '' : 's'} lenta${inc.length === 1 ? '' : 's'}: ${secs(me.incLoss)} perdidos frente a ${secs(m || 0)} de mediana en la parrilla.`]); }
    // 2 · primeras vueltas
    { const warm = e => { const ls = e.laps.filter(l => l.n >= 2 && l.n <= 6 && (l.kind === 'clean' || l.kind === 'inc')); return ls.length >= 3 && e.pace != null ? ls.reduce((x, l) => x + (l.t - e.pace), 0) : null; }, w = warm(me), m = med(warm);
      if (w != null && m != null && w > m + 0.5) add('inicio', '🚦', 'Primeras vueltas', w - m, `De la vuelta 2 a la 6 rodó ${secs(w)} por encima de su propio ritmo; la parrilla, ${secs(Math.max(0, m))} de mediana. Tardó más que el resto en llegar a su ritmo.`, 'Atacar desde la vuelta 2: en karts de alquiler la goma llega enseguida. Fijar las referencias de frenada antes de la salida y no esperar cuatro o cinco vueltas para rodar en ritmo.');
      else if (w != null && m != null && w < m - 0.5) str.push(['Arranque rápido', `En las vueltas 2 a 6 perdió ${secs(Math.max(0, w))} frente a su ritmo; la parrilla, ${secs(Math.max(0, m))}.`]); }
    // 3 · paradas y vueltas de salida de box
    if (me.pits.length && R.pitLossMed != null) { const dp = me.pitLoss - R.pitLossMed * me.pits.length, b = bestOf(e => e.pits.length === me.pits.length && e.pits.every(p => p.loss != null && p.loss >= 0.7 * R.pitLossMed) ? e.pitLoss : null);
      const after = e => { let x = 0, n = 0; e.pits.forEach(p => { e.laps.slice(p.b + 1, p.b + 4).forEach(l => { if (l.kind === 'clean' || l.kind === 'inc') { x += l.t - e.pace; n++; } }); }); return n ? x : null; }, a = after(me), am = med(after);
      if (dp > 1) add('paradas', '🔧', 'Paradas', dp, `Perdió ${secs(me.pitLoss)} en ${me.pits.length} parada${me.pits.length > 1 ? 's' : ''}, ${secs(dp)} más que la media${b && b.pitLoss < me.pitLoss ? `; ${e2(b)} perdió ${secs(b.pitLoss)}` : ''}.`, 'El tiempo se va en la entrada y la salida del pit lane y en el cambio de kart: apurar la frenada de entrada, tener ensayado el cambio (cinturón, pedales, volante) y salir a fondo desde parado.');
      else if (dp < -1) str.push(['Paradas rápidas', `${secs(-dp)} menos que la media en sus ${me.pits.length} parada${me.pits.length > 1 ? 's' : ''}.`]);
      if (a != null && am != null && a > am + 0.5) add('salidabox', '↩️', 'Vueltas tras la parada', a - am, `En las tres vueltas siguientes a cada parada perdió ${secs(a)} frente a su ritmo; la parrilla, ${secs(Math.max(0, am))}. Le cuesta coger el ritmo con el kart recién cogido.`, 'Tratar la vuelta de salida de box como una vuelta de ataque: el kart nuevo se conoce en dos curvas, no en tres vueltas. Probar el freno y el giro en la primera curva y atacar ya.'); }
    // 4 · sostener el ritmo: distancia entre ataque y confort
    if (me.attack != null) { const mg = me.comfort - me.attack, m = med(e => e.attack != null ? e.comfort - e.attack : null);
      if (m != null && mg > m + 0.05) add('sostener', '📏', 'Sostener su velocidad', (mg - m) * nC, `Cuando ataca rueda en ${f3(me.attack)}, pero su vuelta normal (confort) es ${f3(me.comfort)}: ${d2(mg)} s de margen, cuando en la parrilla lo normal son ${d2(m)} s. Tiene más velocidad de la que mantiene.`, `Trabajar la repetición, no la vuelta suelta: objetivo de tandas de 5 vueltas seguidas a ${f3(me.attack + 0.1)} o mejor (su mejor media de 5 v es ${f3(me.b5)}). En carrera, usar como referencia su ritmo de ataque, no su confort.`);
      else if (m != null && mg < m - 0.05) str.push(['Rueda cerca de su límite', `Solo ${d2(mg)} s entre su ataque y su confort (la parrilla: ${d2(m)} s): mantiene casi toda su velocidad vuelta tras vuelta.`]); }
    // 5 · regularidad
    if (me.sd != null) { const m = med(e => e.sd), t10 = LX && LX.LD.t10;
      if (m != null && me.sd > m + 0.02) add('regular', '🎯', 'Regularidad', (me.sd - m) * 0.4 * nC, `Sus vueltas limpias varían ±${secs(me.sd)}, frente a ±${secs(m)} de mediana (${ord(me.rk.sd)} de ${R.n})${t10 ? `. Sus 10 vueltas más clavadas se abren ${d2(t10.range)} s` : ''}.`, 'Una referencia fija por curva (frenada, vértice, gas) y repetirla. Objetivo medible: 10 vueltas seguidas dentro de 0,30 s; se ve en «Vuelta a vuelta a fondo».');
      else if (me.rk.sd <= Math.max(2, Math.ceil(R.n / 4))) str.push(['Regularidad', `±${secs(me.sd)} en sus vueltas limpias, ${ord(me.rk.sd)} de ${R.n}.`]); }
    // 6 · evolución. Si hubo cambio de kart con efecto claro, comparar mitades de carrera mezclaría piloto y kart: se mira dentro de cada relevo
    const kartMoved = PE.some(p => p.changed === true && p.clear);
    if (kartMoved) me.stints.forEach(st => { if (st.slopeField == null || st.nField < 8) return; const tot = st.slopeField * (st.n1 - st.n0);
      if (tot > 0.15) add('relevoabajo' + st.idx, '🔋', `A menos durante el relevo ${st.idx + 1}`, tot / 2 * st.nClean, `Dentro del relevo ${st.idx + 1} (vueltas ${st.n0}–${st.n1}, mismo kart) fue perdiendo ritmo frente al resto: acabó ${secs(tot)} por vuelta peor de lo que empezó.`, 'Con el mismo kart y frente a la misma parrilla, es desgaste del piloto o de la concentración: agarrar el volante más suelto, respirar en las rectas y marcarse un tiempo objetivo para las últimas vueltas del relevo.');
      else if (tot < -0.15) str.push([`A más en el relevo ${st.idx + 1}`, `Acabó el relevo ${secs(tot)} por vuelta mejor frente al resto de lo que lo empezó.`]); });
    else if (h1 != null && h2 != null) { const d = h2 - h1;
      if (d > 0.08) add('final', '🔋', 'Segunda mitad de carrera', d * nC / 2, `Fue de más a menos: ${sg(h1)} s por vuelta frente al resto en la primera mitad y ${sg(h2)} s en la segunda (${secs(d)} peor).`, 'Suele ser físico o de concentración: agarrar el volante más suelto, respirar en las rectas, hidratarse antes. Ponerse un objetivo de tiempo para el último tercio y no bajar de ahí.');
      else if (d < -0.08) { add('ritmoantes', '⏱️', 'Llegar antes a su ritmo', -d * nC / 2 * 0.5, `Fue de menos a más: ${sg(h1)} s por vuelta frente al resto en la primera mitad y ${sg(h2)} s en la segunda. El ritmo bueno llegó tarde.`, 'El nivel de la segunda mitad demuestra lo que puede hacer: el objetivo es rodar así desde el primer tercio. Calentar mejor antes de salir y atacar antes.'); str.push(['Acaba fuerte', `${secs(-d)} por vuelta mejor frente al resto en la segunda mitad.`]); } }
    // 7 · tráfico
    { const t = me.traffic; if (t && t.dIn != null && t.dFree != null && t.dIn - t.dFree > 0.08 && t.nIn >= 4) add('trafico', '🚧', 'Ritmo en tráfico', (t.dIn - t.dFree) * t.nIn, `Con un kart a menos de 0,6 s delante (${t.nIn} vueltas) rodó ${secs(t.dIn - t.dFree)} por vuelta más lento que con pista libre.`, 'Cuando se llega a un kart más lento, decidir pronto: o se pasa en una o dos vueltas, o se deja aire para rodar al ritmo propio y preparar una sola maniobra buena.'); }
    // 8 · relevos y karts
    PE.forEach(p => { if (p.delta == null || !p.clear || p.delta <= 0 || !p.after) return; const g = p.delta * p.after.nClean;
      if (p.changed === true) kart.push(`Tras la parada ${p.idx + 1} cogió un kart unos ${secs(p.delta)} por vuelta más lento (≈ ${secs(g)} en ese relevo). No es pilotaje: es el kart que tocó. En «Estrategia» se puede ver qué kart espera en el box antes de parar.`);
      else if (p.changed === false) add('relevo' + p.idx, '📉', `Bajón tras la parada ${p.idx + 1}`, g, `Con el mismo kart, después de la parada ${p.idx + 1} rodó ${secs(p.delta)} por vuelta más lento frente al resto.`, 'Al no cambiar de kart, es cosa del piloto, las gomas o el tráfico: revisar ese relevo en la gráfica de tendencia y ver si fue cansancio o si rodó detrás de alguien.'); });
    PE.forEach(p => { if (p.delta != null && p.clear && p.delta < 0 && p.changed === true) kart.push(`Tras la parada ${p.idx + 1} cogió un kart unos ${secs(p.delta)} por vuelta más rápido: parte de la mejora de ese relevo es del kart.`); });
    // puntos fuertes por puesto
    [['Vuelta rápida', me.rk.best, f3(me.best)], ['Ritmo de carrera', me.rk.pace, f3(me.pace)], ['Ritmo de ataque', me.rk.attack, f3(me.attack)], ['Ritmo de confort', me.rk.comfort, f3(me.comfort)], ['Mejor media de 5 vueltas', me.rk.b5, f3(me.b5)]].forEach(([l, rk, v]) => { if (rk === 1) str.unshift([l, `${v}: el mejor de ${R.n}.`]); else if (rk === 2 && R.n >= 6) str.push([l, `${v}: 2º de ${R.n}.`]); });
    // techo de velocidad
    let techo = null; if (me.attack != null && me.rk.attack > 1) { const b = bestOf(e => e.attack); if (b) techo = { who: b.name, gap: me.attack - b.attack, txt: `Su ritmo de ataque (${f3(me.attack)}) está a ${secs(me.attack - b.attack)} del mejor (${e2(b)}, ${f3(b.attack)}). Esa es la velocidad que falta aunque todo lo demás salga perfecto: se gana con trazada y frenadas, comparando su vuelta con una rápida (en «Ingeniero de pista», con el RaceBox, se ve en qué curvas).` }; }
    // en qué le han ganado
    const cx = LX ? x => LX.cmp.find(r => r.e === x) : () => null, M = [
      ['Vuelta rápida', e => e.best, false, f3, 'Buscar una vuelta limpia con pista libre: dejar hueco con el de delante antes de lanzarla.'],
      ['Ritmo de carrera', e => e.pace, false, f3, 'Es la suma de todo lo de arriba: sostener la velocidad y quitar vueltas lentas.'],
      ['Ritmo de ataque', e => e.attack, false, f3, 'Trazada y frenadas: comparar su vuelta rápida con la de quien le gana.'],
      ['Ritmo de confort', e => e.comfort, false, f3, 'Subir el ritmo «normal»: usar su ataque como referencia en carrera.'],
      ['Mejor media de 5 vueltas', e => e.b5, false, f3, 'Encadenar: cinco vueltas seguidas sin un fallo valen más que una vuelta rápida.'],
      ['Mejor media de 10 vueltas', e => e.b10, false, f3, 'Aguantar el ritmo de ataque el doble de vueltas.'],
      ['Regularidad', e => e.sd, false, v => '±' + secs(v), 'Mismas referencias en cada curva, vuelta tras vuelta.'],
      ['Tiempo perdido en vueltas lentas', e => e.incLoss, false, v => secs(v), 'Menos peleas largas y menos apurar donde se falla.'],
      ['Tiempo perdido en paradas', e => e.pits.length === me.pits.length && me.pits.length && e.pits.every(p => p.loss != null && R.pitLossMed != null && p.loss >= 0.7 * R.pitLossMed) ? e.pitLoss : null, false, v => secs(v), 'Entrada y salida de box y cambio de kart ensayado.'],
      ['Racha rápida más larga', e => { const r = cx(e); return r && r.own.fast.best ? r.own.fast.best.n : null; }, true, v => v + ' v', 'Mantener más vueltas seguidas cerca de su mejor vuelta.'],
      ['Tramo regular más largo', e => { const r = cx(e); return r && r.own.reg ? r.own.reg.n : null; }, true, v => v + ' v', 'Alargar los tramos sin altibajos.'],
      ['Mejor tanda de ritmo', e => { const r = cx(e); return r && r.own.tandas[0] ? r.own.tandas[0].avg : null; }, false, f3, 'Juntar vueltas rápidas y parecidas: la tanda es su ritmo real sostenido.']];
    const beaten = [], won = [];
    M.forEach(([label, f, hi, fmt, tip]) => { const mine = f(me); if (mine == null || !isFinite(mine)) return; const bet = oth.filter(e => { const v = f(e); return v != null && isFinite(v) && (hi ? v > mine + 1e-9 : v < mine - 1e-9); });
      if (!bet.length) { won.push(label); return; } const b = bet.slice().sort((x, y) => hi ? f(y) - f(x) : f(x) - f(y))[0];
      beaten.push({ label, mine: fmt(mine), best: b.name, bestV: fmt(f(b)), diff: hi ? '+' + (f(b) - mine) + ' v' : secs(mine - f(b)), n: bet.length, names: bet.slice(0, 4).map(e => e.name), tip }); });
    // quién acabó por delante y por qué
    const ahead = HA.filter(x => x.final < 0).sort((a, b) => b.final - a.final).slice(0, 3).map(x => { const parts = [['la salida', x.comp.start, 'ganar posiciones al principio o no perderlas'], ['el ritmo en pista', x.comp.pace, 'subir su ritmo normal: es donde más tiempo hay'], ['las vueltas lentas', x.comp.inc, 'quitar errores y vueltas perdidas en tráfico'], ['las paradas', x.comp.pits, 'paradas más rápidas']].filter(p => p[1] < -0.5).sort((a, b) => a[1] - b[1]);
      return { who: x.rival.name, gap: -x.final, txt: `<b>${c.esc(x.rival.name)}</b> acabó ${secs(x.final)} por delante. ${parts.length ? 'Se lo llevó en ' + parts.map(p => `${p[0]} (${secs(p[1])})`).join(', ') + `. Para darle la vuelta: ${parts[0][2]}.` : 'La diferencia está muy repartida.'}${x.paceDiff != null && x.paceDiff < 0 ? ` Ojo: en ritmo fue ${secs(x.paceDiff)} por vuelta más rápido que él; la carrera se perdió fuera del ritmo.` : ''}` }; });
    imp.sort((a, b) => b.gain - a.gain);
    const total = imp.reduce((x, i) => x + i.gain, 0), plan = imp.slice(0, 3).map((i, k) => ({ n: k + 1, title: i.title, gain: i.gain, how: i.how.split('. ')[0].replace(/\.$/, '') + '.' }));
    if (techo && plan.length < 3) plan.push({ n: plan.length + 1, title: 'Velocidad a una vuelta', gain: null, how: `Acercar su ataque al de ${c.esc(techo.who)} (${secs(techo.gap)} por vuelta).` });
    return { imp, str: str.slice(0, 6), kart, techo, beaten, won, ahead, plan, total, N: R.n };
  }


  // ---------- mismo kart, distintos pilotos: cada relevo con su kart real ----------
  // Devuelve una lista de relevos {ses, name, kart, st, ...cifras}. En la carrera analizada usa la fila de box si está marcada;
  // en el resto de sesiones, el número de Apex (y solo el primer relevo si hubo paradas y no se sabe qué kart se cogió).
  function kartStints(list, cur, Rcur) {
    const c = ctx, out = [];
    list.forEach(x => { let Rx; try { Rx = x === cur ? Rcur : A.session(x, { cutPct: c.cutPct, canon: c.canon }); } catch (err) { return; }
      const Mx = c.marksGet(x), cfg = Mx['#box'] && Mx['*'] === 1 && Rx.hasPits ? Mx['#box'] : null; let bq = null;
      if (cfg) { const n = Math.max(0, Math.min(12, parseInt(cfg[0] && cfg[0][1], 10) || 0)), names = Array.from({ length: n }, (_, i) => (cfg[i + 1] && cfg[i + 1][1]) || 'R' + (i + 1)); bq = A.boxQueue(Rx.entries, names, (e, k) => { const a = Mx[e.name]; return (a && a[k] && a[k][1]) || null; }); }
      Rx.entries.forEach(e => { if (e.team) return; e.stints.forEach(st => { if (st.nClean < 3 || st.pace == null) return; let kart = null;
        if (bq) kart = bq.karts.get(e)[st.idx]; else if (!e.pits.length || Mx['*'] === 0 || st.i0 < (e.pits[0] ? e.pits[0].a : 1e9)) kart = String(e.kart);
        if (kart == null || /^R\d+$/.test(kart) && !bq) return; const pf = A.paceProfile({ laps: st.laps });
        out.push({ ses: x, here: x === cur, name: e.name, e, kart: String(kart), st, n0: st.n0, n1: st.n1, n: st.n, nClean: st.nClean, best: st.best, pace: st.pace, attack: pf ? pf.attack : null, comfort: pf ? pf.comfort : null, b3: st.b3, b5: st.b5, sd: st.sd, d: st.dField, inc: st.inc }); }); }); });
    return out;
  }
  const SK_ROWS = [['Vuelta rápida', 'best', 3], ['Ritmo (mediana)', 'pace', 3], ['Ritmo de ataque', 'attack', 3], ['Ritmo de confort', 'comfort', 3], ['Mejor media 3 v', 'b3', 3], ['Mejor media 5 v', 'b5', 3], ['Regularidad', 'sd', 3], ['Frente al resto', 'd', 2]];

  // ---------- pantalla ----------
  function render(el, c) {
    ctx = c; host = el; charts = []; S.notes = {};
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
    const M = c.marksGet(s), bxCfg = M['#box'] && M['*'] === 1 && R.hasPits ? M['#box'] : null; S.bx = null;
    if (bxCfg) { const n = Math.max(0, Math.min(12, parseInt(bxCfg[0] && bxCfg[0][1], 10) || 0)), names = Array.from({ length: n }, (_, i) => (bxCfg[i + 1] && bxCfg[i + 1][1]) || 'R' + (i + 1));
      S.bx = A.boxQueue(E, names, (e, k) => { const a = M[e.name]; return (a && a[k] && a[k][1]) || null; }); S.bx.model = A.kartModel(E, S.bx.karts); S.bx.n = n; S.bx.names = names; }
    const ch = changedOf(M, me), PE = A.pitEffects(me, ch), H = rivals.map(r => A.h2h(me, r)).filter(Boolean);
    const lbl = e => c.esc(e.name);

    let h = `<div class="card">${daysRow}${sesRow}
      <div class="row" style="margin-bottom:8px"><b style="font-size:13px">Piloto titular:</b>${E.map(e => `<span class="chipd ${e === me ? 'on' : ''}" data-w="${c.esc(e.name)}">${e.pos != null ? e.pos + 'º ' : ''}${lbl(e)}</span>`).join('')}</div>
      <div class="row"><b style="font-size:13px">Rivales (hasta 4):</b>${E.filter(e => e !== me).map(e => `<span class="chipd ${rivals.includes(e) ? 'on' : ''}" data-r="${c.esc(e.name)}">${rivals.includes(e) ? `<span class="key" style="border-top-color:${colOf(e)}"></span>` : ''}${e.pos != null ? e.pos + 'º ' : ''}${lbl(e)}</span>`).join('')}</div>
      <div class="mini" style="margin-top:8px;white-space:normal">El titular es el piloto que se analiza y con el que se compara a todos los demás; se recuerda para la próxima vez. Los rivales marcados son los que se dibujan en las gráficas. Todo se calcula con las vueltas «limpias»: sin la salida, sin las vueltas de box y sin las que son más de un ${String(c.cutPct).replace('.', ',')} % más lentas que la mejor de su relevo (trompos, tráfico…).</div>
    </div>`;

    // ---- antes de nada: ¿se cambia de kart en las paradas? Sin esa respuesta no se enseña ningún análisis ----
    const rule = M['*'], own = M[me.name] || [], needRule = R.hasPits && rule == null, needOwn = R.hasPits && rule === 2 && me.pits.length > 0 && ch.some(v => v == null), gated = needRule || needOwn;
    const bindTop = () => {
      bindDays(el); bindSes(el);
      el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { S.who = b.dataset.w; S.edit = null; c.store.set('anaYo', S.who); c.rerender(); });
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const a = S.riv[rk], n = b.dataset.r, i = a.indexOf(n); if (i >= 0) a.splice(i, 1); else { a.push(n); if (a.length > 4) a.shift(); } c.rerender(); });
      const boxSet = (n, names) => { const v = [[1, String(n)]]; for (let i = 0; i < n; i++) v.push([null, (names[i] || '').replace(/[^\w-]/g, '').slice(0, 4) || null]); ctx.marksSet(s, '#box', v); c.store.set('anaBoxN', n); };
      el.querySelectorAll('#anAll button').forEach(b => b.onclick = () => { if (b.dataset.a === 'box') { ctx.marksSet(s, '*', 1); boxSet(+c.store.get('anaBoxN', 2), []); } else { ctx.marksSet(s, '*', +b.dataset.a); if (M['#box']) ctx.marksSet(s, '#box', null); } c.rerender(); });
      const curNames = () => [...el.querySelectorAll('input[data-bxn]')].map(i => i.value.trim());
      el.querySelectorAll('[data-bxstep]').forEach(b => b.onclick = () => { boxSet(Math.max(0, Math.min(12, (S.bx ? S.bx.n : 2) + (+b.dataset.bxstep))), curNames()); c.rerender(); });
      el.querySelectorAll('input[data-bxn]').forEach(i => i.onchange = () => { boxSet(S.bx.n, curNames()); c.rerender(); });
      el.querySelectorAll('.yn[data-gp] button').forEach(b => b.onclick = () => { const k = +b.parentNode.dataset.gp, v = +b.dataset.c, o = own[k] ? own[k][0] : null; setMark(s, me, k, o === v ? null : v); c.rerender(); });
      el.querySelectorAll('input[data-gk]').forEach(i => i.onchange = () => { setMark(s, me, +i.dataset.gk, undefined, i.value.trim().slice(0, 4)); c.rerender(); });
    };
    if (R.hasPits) {
      const npit = A.median(E.filter(e => e.pits.length).map(e => e.pits.length));
      h += `<div class="card" style="${gated ? 'border-color:var(--acc-line);box-shadow:0 0 0 1px var(--acc-line) inset' : ''}">
        <h3>${gated ? '① Antes de analizar: ' : ''}¿Se cambia de kart en las paradas?</h3>
        <div class="lead">Esta carrera tiene paradas (lo normal, ${npit} por piloto). Que se cambie o no de kart cambia la lectura de todo: con cambio, una subida o bajada de ritmo tras la parada se apunta al kart; sin cambio, al piloto, las gomas o el tráfico. ${gated ? '<b>Hasta que no lo marques no se enseña ningún análisis.</b>' : 'Puedes cambiarlo cuando quieras; el análisis se rehace solo.'}</div>
        <div class="row"><span class="yn" id="anAll" style="flex-wrap:wrap"><button data-a="box" class="${S.bx ? 'on' : ''}">Sí, por fila de box (se coge el primero que espera)</button><button data-a="1" class="${rule === 1 && !S.bx ? 'on' : ''}">Sí, todos cambian (sin saber qué kart)</button><button data-a="0" class="${rule === 0 ? 'on' : ''}">No, nadie cambia de kart</button><button data-a="2" class="${rule === 2 ? 'on' : ''}">Depende: lo marco parada a parada</button></span><span class="mini" data-ajst>${c.syncTxt()}</span></div>
        ${S.bx ? `<div style="margin-top:12px;white-space:normal"><div class="row"><b>Karts de reserva esperando en box al empezar:</b> <span class="yn"><button data-bxstep="-1">−</button></span> <b style="font:700 26px var(--f-tit,'Barlow Condensed');min-width:22px;text-align:center">${S.bx.n}</b> <span class="yn"><button data-bxstep="1">+</button></span></div>
          ${S.bx.n ? `<div class="row" style="margin-top:8px"><span class="mini">Su número, en orden de fila (opcional; si no lo sabes se llaman R1, R2…):</span>${S.bx.names.map((nmx, i) => `<span class="mini">${i + 1}º</span><input type="text" class="kn" inputmode="numeric" data-bxn="${i}" value="${/^R\d+$/.test(nmx) ? '' : c.esc(nmx)}" placeholder="R${i + 1}">`).join('')}</div>` : ''}
          <div class="mini" style="margin-top:8px">Cómo funciona: quien para coge el primer kart de la fila y deja el suyo al final; el dorsal viaja con el piloto. Con eso se sabe qué kart llevó cada uno en cada relevo (está más abajo, en «Fila de box»).</div></div>` : ''}
        ${rule === 2 && me.pits.length ? `<div style="margin-top:12px"><b>Paradas de ${c.esc(me.name)}</b> <span class="mini">${needOwn ? '· marca todas para ver el análisis' : '· las de los rivales se marcan más abajo, en «Relevos»'}</span>
          ${me.pits.map((p, k) => { const o = own[k] ? own[k][0] : null; return `<div class="row" style="margin-top:8px">🔧 <b>Parada ${k + 1}</b> <span class="mini">vuelta ${p.lap}</span> <span class="yn" data-gp="${k}"><button data-c="1" class="${o === 1 ? 'on' : ''}">Cambió de kart</button><button data-c="0" class="${o === 0 ? 'on' : ''}">Mismo kart</button></span>${o === 1 ? ` <span class="mini">Kart nuevo nº</span> <input type="text" class="kn" inputmode="numeric" data-gk="${k}" value="${c.esc(own[k] && own[k][1] || '')}" placeholder="¿?">` : ''}</div>`; }).join('')}</div>` : ''}
      </div>`;
    }
    if (gated) {
      h += `<div class="card empty" style="white-space:normal">${needRule ? 'Responde arriba si en esta carrera se cambia de kart en las paradas y aparecerá el análisis completo.' : `Marca arriba, parada a parada, si ${c.esc(me.name)} cambió de kart y aparecerá el análisis completo.`}</div>`;
      el.innerHTML = h; bindTop(); return;
    }

    if (root.AnaExport) h += `<div class="card" style="border-color:var(--acc-line)"><div class="row"><button class="btn" data-exp="">📤 Exportar (Instagram o PDF)</button><span style="white-space:normal;font-size:13px">Un único sitio para exportar: se abre una ventana donde <b>marcas qué bloques quieres</b> (resumen de la carrera, análisis del piloto, cara a cara con rivales, vuelta a vuelta y tandas, aprendizajes, karts de la carrera, mismo kart, ayuda), eliges el formato y guardas. Los botones «Exportar este bloque» de más abajo abren esa misma ventana con su bloque ya marcado.</span></div></div>`;
    // ---- la carrera en general ----
    const G = raceOverview(R, s);
    if (G) {
      h += `<div class="card"><h3>🏁 La carrera, en general · ${c.esc(s.title || s.type || '')}</h3><div class="lead">Lo más destacado de toda la parrilla, sin mirar a ningún piloto en particular: quién se llevó cada distinción, los titulares de la carrera y los mejores por ritmo.</div>
        ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="carrera,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre la ventana de exportar con «Resumen de la carrera» marcado; ahí puedes añadir más bloques.</span></div>' : ''}
        ${G.mvp ? `<div class="mvp"><span style="font-size:26px">⭐</span><div><div class="mini">Piloto de la carrera</div><b>${c.esc(G.mvp.name)}</b></div><div style="flex:1;min-width:200px">${G.mvpN} distinci${G.mvpN > 1 ? 'ones' : 'ón'}: ${G.awOf(G.mvp).map(a => a.t.toLowerCase()).join(', ')}.</div></div>` : ''}
        <h4 style="margin:12px 0 6px">Distinciones</h4><div class="aw">${G.aw.map(a => `<div><div class="at">${a.ico} ${a.t}</div><div class="an1">${c.esc(a.who)}</div><div class="av">${a.val}</div><div class="ay">${a.why}</div></div>`).join('')}</div>
        <h4 style="margin:14px 0 4px">Titulares de la carrera</h4><ul class="read">${G.ins.map(x => `<li>${x}</li>`).join('')}</ul>
        <h4 style="margin:14px 0 4px">Los mejores${G.race ? ', por orden de llegada' : ', por ritmo'}</h4><div class="scroll"><table><thead><tr><th class="l">Pos</th><th class="l">Piloto</th><th>Vuelta rápida</th><th>Ritmo</th><th class="l" title="Barra más larga = mejor ritmo">Al mejor ritmo</th><th>Ataque</th><th>Confort</th><th>Margen</th><th>Regularidad</th><th>Vueltas lentas</th><th class="l">Distinciones</th></tr></thead><tbody>
        ${G.top.map(e => `<tr><td class="l">${e.pos ?? ''}</td><td class="l"><b>${c.esc(e.name)}</b></td><td class="num ${e.rk.best === 1 ? 'purple' : ''}">${f3(e.best)} <span class="mini">${ord(e.rk.best)}</span></td><td class="num">${f3(e.pace)} <span class="mini">${ord(e.rk.pace)}</span></td><td class="l"><div style="display:flex;align-items:center;gap:8px"><div class="pbar" style="width:${Math.round(114 * (1 - 0.85 * (G.maxGap ? (e.pace - G.bestPace) / G.maxGap : 0)))}px"></div><span class="num mini">${e.pace - G.bestPace < 0.0005 ? 'el mejor' : '+' + (e.pace - G.bestPace).toFixed(3).replace('.', ',')}</span></div></td><td class="num ${e.rk.attack === 1 ? 'purple' : ''}">${f3(e.attack)} <span class="mini">${ord(e.rk.attack)}</span></td><td class="num ${e.rk.comfort === 1 ? 'purple' : ''}">${f3(e.comfort)} <span class="mini">${ord(e.rk.comfort)}</span></td><td class="num">${e.attack != null ? (e.comfort - e.attack).toFixed(2).replace('.', ',') : '–'}</td><td class="num">${e.sd != null ? '±' + secs(e.sd) : '–'} <span class="mini">${ord(e.rk.sd)}</span></td><td class="num">${e.nInc || 0}</td><td class="l">${G.awOf(e).map(a => `<span title="${a.t}">${a.ico}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>${glossary(['ritmo', 'vr', 'b3', 'regularidad', 'remontada', 'paradas', 'lentas', 'menosamas', 'dist', 'distancia'])}</div>`;
    }

    // ---- fila de box: qué kart llevó cada uno y cómo rinde cada kart ----
    if (S.bx && S.bx.events.length) {
      const B = S.bx, KM = B.model, kq = {}; KM.karts.forEach(k => { kq[k.kart] = k; });
      const kb = k => { const q = kq[k]; return `<span class="k" title="${q ? 'Kart ' + c.esc(k) + ': ' + sg(q.effect) + ' s por vuelta frente al kart medio' : ''}" style="display:inline-block;min-width:34px;text-align:center;border-radius:6px;padding:1px 6px;border:1px solid var(--line);${q ? (q.effect < -0.08 ? 'border-color:var(--fast);color:var(--fast)' : q.effect > 0.08 ? 'border-color:var(--slow);color:var(--slow)' : '') : ''}">${c.esc(k)}</span>`; };
      const mine = KM.drivers.find(d => d.e === me), seqOf = e => e.stints.map(st => B.karts.get(e)[st.idx]).filter(x => x != null), maxK = Math.max(0.05, ...KM.karts.map(k => Math.abs(k.effect)));
      const bestK = KM.karts[0], worstK = KM.karts[KM.karts.length - 1], lk = KM.drivers.slice().sort((a, b) => a.luck - b.luck), rkLvl = mine ? KM.drivers.indexOf(mine) + 1 : null;
      h += `<div class="card"><h3>🔄 Fila de box: qué kart llevó cada uno</h3><div class="lead">Con ${B.n} kart${B.n === 1 ? '' : 's'} de reserva en box y la regla de la fila (quien para coge el primero y deja el suyo al final), se reconstruye qué kart llevó cada piloto en cada relevo. Con eso se separa lo que es del kart de lo que es del piloto. Verde = kart mejor que la media; naranja = peor.</div>
        ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="karts,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre con «Karts de la carrera» marcado.</span></div>' : ''}
        <div class="note" style="margin:0 0 12px"><b>Qué dicen los datos:</b> el mejor kart de la carrera fue el <b>${c.esc(bestK.kart)}</b> (${sg(bestK.effect)} s por vuelta frente al kart medio; lo llevaron ${bestK.drivers.map(c.esc).join(', ')}) y el peor el <b>${c.esc(worstK.kart)}</b> (${sg(worstK.effect)} s; ${worstK.drivers.map(c.esc).join(', ')}): ${secs(worstK.effect - bestK.effect)} por vuelta entre uno y otro.
          Más suerte con los karts: ${c.esc(lk[0].e.name)} (${sg(lk[0].luck)} s por vuelta de media); menos: ${c.esc(lk[lk.length - 1].e.name)} (${sg(lk[lk.length - 1].luck)} s).
          ${mine ? `${c.esc(me.name)} llevó ${seqOf(me).map(c.esc).join(' → ')}: sus karts le ${Math.abs(mine.luck) < 0.03 ? 'dejaron ni mejor ni peor que la media' : mine.luck < 0 ? `dieron ${secs(mine.luck)} por vuelta` : `quitaron ${secs(mine.luck)} por vuelta`}. Descontando el kart, su ritmo es ${sg(mine.level)} s por vuelta frente al resto: ${ord(rkLvl)} de ${KM.drivers.length}${rkLvl !== me.rk.pace ? ` (sin descontar era ${ord(me.rk.pace)})` : ''}.` : ''}</div>
        <div>
          <div><h4 style="margin:0 0 6px">Rendimiento de cada kart</h4><div class="mini" style="white-space:normal;margin-bottom:6px">Segundos por vuelta frente al kart medio de esta carrera (negativo = más rápido), después de descontar el nivel de quien lo llevó. Barra hacia la izquierda = mejor.</div>
            <div class="scroll"><table id="anKarts"><thead><tr><th style="text-align:center">Kart</th><th>Frente al kart medio</th><th class="l"></th><th>Vueltas</th><th class="l">Lo llevaron</th><th class="l">Fiabilidad</th></tr></thead><tbody>
            ${KM.karts.map(k => `<tr><td class="k">${kb(k.kart)}</td><td class="num ${k.effect < -0.03 ? 'pos' : k.effect > 0.03 ? 'neg' : ''}">${sg(k.effect)} s</td><td class="l"><div style="position:relative;width:120px;height:10px;background:var(--panel2);border-radius:5px"><div style="position:absolute;top:0;bottom:0;left:50%;width:1px;background:var(--mute)"></div><div style="position:absolute;top:1px;bottom:1px;border-radius:4px;background:${k.effect < 0 ? 'var(--fast)' : 'var(--slow)'};${k.effect < 0 ? 'right:50%' : 'left:50%'};width:${Math.round(Math.abs(k.effect) / maxK * 58)}px"></div></div></td><td class="num">${k.laps}</td><td class="l mini" style="white-space:normal;min-width:300px">${k.stints.map(x => `${c.esc(x.name)} (v. ${x.n0}–${x.n1}, ${f3(x.pace)})`).join(' · ')}</td><td class="l mini">${k.conf}</td></tr>`).join('')}</tbody></table></div></div>
          <div style="margin-top:16px"><h4 style="margin:0 0 6px">Cada piloto: sus karts y su ritmo sin el kart</h4><div class="mini" style="white-space:normal;margin-bottom:6px">«Suerte con los karts» = calidad media de los karts que le tocaron. «Ritmo sin el kart» = su ritmo frente al resto si todos hubieran llevado un kart medio.</div>
            <div class="scroll"><table id="anKDrv"><thead><tr><th class="l">Pos</th><th class="l">Piloto</th><th class="l">Karts que llevó</th><th>Frente al resto</th><th>Suerte con los karts</th><th>Ritmo sin el kart</th><th>Puesto sin el kart</th></tr></thead><tbody>
            ${E.filter(e => KM.drivers.some(d => d.e === e)).map(e => { const d = KM.drivers.find(x => x.e === e); return `<tr class="${e === me ? 'me' : ''}"><td class="l">${e.pos ?? ''}</td><td class="l">${e === me ? '<b>' : ''}${c.esc(e.name)}${e === me ? '</b>' : ''}</td><td class="l">${seqOf(e).map(kb).join(' → ')}</td><td class="num">${sg(d.raw)}</td><td class="num ${d.luck < -0.03 ? 'pos' : d.luck > 0.03 ? 'neg' : ''}">${sg(d.luck)}</td><td class="num"><b>${sg(d.level)}</b></td><td class="num">${ord(KM.drivers.indexOf(d) + 1)}</td></tr>`; }).join('')}</tbody></table></div></div>
        </div>
        <details class="how"><summary>🔧 Orden de las paradas y cambios de kart, uno a uno (${B.events.length})</summary><div class="scroll" style="margin-top:8px"><table><thead><tr><th>Nº</th><th class="l">Piloto</th><th>Vuelta</th><th style="text-align:center">Dejó</th><th style="text-align:center">Cogió</th><th class="l">Fila que quedó en box</th><th class="l"></th></tr></thead><tbody>
          ${B.events.map((x, i) => `<tr class="${x.e === me ? 'me' : ''}"><td class="num">${i + 1}</td><td class="l">${c.esc(x.e.name)}</td><td class="num">${x.lap}</td><td class="k">${kb(x.left)}</td><td class="k">${kb(x.took)}</td><td class="l">${x.queue.map(kb).join(' ')}</td><td class="l mini" style="white-space:normal">${x.manual ? 'corregido a mano' : ''}${x.close ? ' casi a la vez que otro: el orden podría ser el contrario' : ''}</td></tr>`).join('')}</tbody></table></div>
          <div class="mini" style="margin-top:6px;white-space:normal">El orden sale de la hora a la que cada uno pasó por meta justo antes de entrar a box. Si dos entraron casi a la vez y sabes que fue al revés, corrige el kart que cogió uno de ellos en la tabla de «Relevos» (eligiéndolo arriba como titular o rival). Al final de la carrera quedaron en box: ${B.queueEnd.map(kb).join(' ') || 'ninguno'}.</div></details>
        ${glossary(['fila', 'kartq', 'suerte', 'sinkart', 'resto'])}
      </div>`;
    }

    // ---- cifras, explicación en texto y tarjetas de rendimiento ----
    const others = E.filter(e => e !== me && e.pace != null), nextPace = others.slice().sort((a, b) => a.pace - b.pace)[0];
    const HA = E.filter(e => e !== me).map(r => A.h2h(me, r)).filter(Boolean);
    const N = R.n, kk = kartsOf(M, me), nm = c.esc(me.name);
    const kn = k => /kart/.test(k) ? c.esc(k) : 'kart ' + c.esc(k);
    const lvl = (rk, inv) => rk == null ? ['', 'Sin datos'] : rk === 1 ? ['g', 'El mejor'] : rk <= Math.max(2, Math.ceil(N / 3)) ? ['g', 'Entre los mejores'] : rk <= Math.ceil(N * 2 / 3) ? ['', 'En la media'] : ['b', 'A mejorar'];
    const per = x => secs(x) + ' por vuelta';
    const bo = others.filter(e => e.best != null).sort((a, b) => a.best - b.best)[0];
    const bestLap = me.laps.filter(l => l.kind === 'clean').sort((a, b) => a.t - b.t)[0];
    const sts = me.stints.filter(x => x.dField != null && x.nClean >= 4), stO = sts.slice().sort((a, b) => a.dField - b.dField);
    const dl = me.laps.filter(l => l.kind === 'clean' && l.d != null), hf = dl.length >> 1, h1 = dl.length >= 10 ? A.median(dl.slice(0, hf).map(l => l.d)) : null, h2 = dl.length >= 10 ? A.median(dl.slice(hf).map(l => l.d)) : null;
    const worst = me.laps.filter(l => l.kind === 'inc').sort((a, b) => b.t - a.t)[0];
    const gapOwn = me.best != null && me.pace != null ? me.pace - me.best : null, gapFld = A.median(others.filter(e => e.best != null).map(e => e.pace - e.best));
    const pitD = me.pits.length && R.pitLossMed != null ? me.pitLoss - R.pitLossMed * me.pits.length : null;
    const peTxt = p => { if (p.delta == null) return null; const t = `${per(p.delta)} ${p.delta < 0 ? 'más rápido' : 'más lento'} frente al resto`;
      return p.changed === true ? (p.clear ? `Parada ${p.idx + 1}, con cambio de kart: después rodó ${t}. Lo más probable es que el kart nuevo fuera ${p.delta < 0 ? 'mejor' : 'peor'}.` : `Parada ${p.idx + 1}, con cambio de kart: el ritmo frente al resto casi no cambió (${sg(p.delta)} s): los dos karts eran parecidos.`)
        : p.changed === false ? (p.clear ? `Parada ${p.idx + 1}, mismo kart: después rodó ${t}. Al no cambiar de kart, es cosa del piloto, las gomas o el tráfico.` : `Parada ${p.idx + 1}, mismo kart: el ritmo frente al resto no cambió (${sg(p.delta)} s).`)
        : `Parada ${p.idx + 1}: después rodó ${t}. Marca si hubo cambio de kart para saber si fue el kart o el piloto.`; };
    // -- texto corrido --
    const story = [];
    if (me.pace != null) {
      let p1 = `<b>${nm}</b> ${me.pos != null ? `terminó <b>${me.pos}º de ${N}</b>` : `rodó con otros ${N - 1} participantes`} tras ${me.laps.length} vueltas${me.posStart && me.posEnd && me.posStart !== me.posEnd ? `, después de pasar ${me.posStart}º al final de la primera vuelta` : ''}. `;
      p1 += `Su ritmo de carrera (la vuelta «normal» que repite, sin contar salida, paradas ni vueltas con fallos) fue de <b>${f3(me.pace)}</b>, el ${ord(me.rk.pace)} mejor de la parrilla${me.dField != null ? `: ${per(me.dField)} ${me.dField < 0 ? 'más rápido' : 'más lento'} que lo que rodaba el conjunto en esas mismas vueltas` : ''}. `;
      if (nextPace) p1 += me.rk.pace === 1 ? `Nadie rodó más rápido: al siguiente, ${c.esc(nextPace.name)}, le sacó ${per(nextPace.pace - me.pace)}, que en ${me.laps.length} vueltas son unos ${secs((nextPace.pace - me.pace) * me.laps.length)}. ` : `El más rápido fue ${c.esc(nextPace.name)}, ${per(me.pace - nextPace.pace)} mejor: en ${me.laps.length} vueltas eso son unos ${secs((me.pace - nextPace.pace) * me.laps.length)}. `;
      if (bo) p1 += `A una vuelta marcó ${f3(me.best)} (${ord(me.rk.best)})${me.rk.best === 1 ? ', la mejor de la sesión' : `, a ${secs(me.best - bo.best)} de la mejor (${c.esc(bo.name)})`}.`;
      story.push(p1);
      let p2 = '';
      if (stO.length >= 2) p2 += `La carrera tuvo ${me.stints.length} relevos. El más fuerte fue el ${stO[0].idx + 1}º (${kn(kk[stO[0].idx].kart)}), con ${sg(stO[0].dField)} s por vuelta frente al resto, y el más flojo el ${stO[stO.length - 1].idx + 1}º (${kn(kk[stO[stO.length - 1].idx].kart)}), con ${sg(stO[stO.length - 1].dField)} s. `;
      PE.map(peTxt).filter(Boolean).forEach(t => { p2 += t + ' '; });
      if (h1 != null) p2 += Math.abs(h2 - h1) < 0.08 ? `El nivel se mantuvo de principio a fin (${sg(h1)} s frente al resto en la primera mitad y ${sg(h2)} s en la segunda). ` : `Fue ${h2 < h1 ? 'de menos a más' : 'de más a menos'}: ${sg(h1)} s frente al resto en la primera mitad y ${sg(h2)} s en la segunda. `;
      if (p2) story.push(p2);
      let p3 = '';
      if (me.sd != null) p3 += `En regularidad fue el ${ord(me.rk.sd)} de ${N}: sus vueltas limpias se mueven ±${secs(me.sd)} alrededor de su ritmo. `;
      p3 += me.nInc ? `Tuvo ${me.nInc} vuelta${me.nInc > 1 ? 's' : ''} lenta${me.nInc > 1 ? 's' : ''} (errores, tráfico o adelantamientos) que le costaron ${secs(me.incLoss)} en total${worst ? `; la peor, la vuelta ${worst.n} (${f3(worst.t)})` : ''}. ` : 'No tuvo ninguna vuelta lenta. ';
      if (pitD != null) p3 += `En las ${me.pits.length} parada${me.pits.length > 1 ? 's' : ''} perdió ${secs(me.pitLoss)}, ${Math.abs(pitD) < 0.5 ? 'lo mismo que la media' : `${secs(pitD)} ${pitD < 0 ? 'menos' : 'más'} que la media`}. `;
      const near = HA.slice().sort((a, b) => Math.abs(a.final) - Math.abs(b.final))[0];
      if (near) { const parts = [['la salida', near.comp.start], ['el ritmo en pista', near.comp.pace], ['las vueltas lentas', near.comp.inc], ['las paradas', near.comp.pits]].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
        p3 += `Su rival más cercano en meta fue ${c.esc(near.rival.name)}, que acabó ${secs(near.final)} ${near.final >= 0 ? 'por detrás' : 'por delante'}; la diferencia se explica sobre todo por ${parts[0][0]} (${sg(parts[0][1], 1)} s).`; }
      story.push(p3);
    }
    // -- tarjetas --
    const cards = [], cardsD = [], card = (ico, t, lv, key, items) => { items = items.filter(Boolean); if (items.length) cardsD.push({ t, lv, key, items }); if (items.length) cards.push(`<div class="pc"><div class="ph"><span class="pt">${ico} ${t}</span>${lv ? `<span class="lv ${lv[0]}">${lv[1]}</span>` : ''}</div><div class="pk num">${key}</div><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div>`); };
    if (me.pace != null) {
      card('⚡', 'Velocidad a una vuelta', lvl(me.rk.best), f3(me.best), [
        `${ord(me.rk.best)} mejor vuelta de ${N}${bo ? (me.rk.best === 1 ? `, ${secs(bo.best - me.best)} mejor que la de ${c.esc(bo.name)}` : `, a ${secs(me.best - bo.best)} de ${c.esc(bo.name)}`) : ''}.`,
        bestLap ? `La hizo en la vuelta ${bestLap.n}${me.stints.length > 1 && bestLap.st >= 0 ? `, en el relevo ${bestLap.st + 1} (${kn(kk[bestLap.st].kart)})` : ''}.` : '',
        me.b3 != null ? `Mejor media de 3 vueltas seguidas: ${f3(me.b3)} (${ord(me.rk.b3)}; ${runAtTxt(me, 3)}).` : '',
        gapOwn != null && gapFld != null ? `Entre su vuelta rápida y su ritmo hay ${secs(gapOwn)}; en la parrilla lo normal son ${secs(gapFld)}. ${gapOwn < gapFld - 0.05 ? 'Rueda muy cerca de su límite toda la carrera.' : gapOwn > gapFld + 0.05 ? 'Tiene más velocidad de la que mantiene: hay margen en ritmo.' : 'Proporción normal.'}` : '']);
      card('🏁', 'Ritmo de carrera', lvl(me.rk.pace), f3(me.pace), [
        `${ord(me.rk.pace)} mejor ritmo de ${N}${me.dField != null ? `: ${per(me.dField)} ${me.dField < 0 ? 'más rápido' : 'más lento'} que el conjunto` : ''}.`,
        nextPace ? (me.rk.pace === 1 ? `Le saca ${per(nextPace.pace - me.pace)} al siguiente (${c.esc(nextPace.name)}).` : `A ${per(me.pace - nextPace.pace)} del más rápido (${c.esc(nextPace.name)}).`) : '',
        me.attack != null ? `Ritmo de ataque ${f3(me.attack)} (${ord(me.rk.attack)}) y de confort ${f3(me.comfort)} (${ord(me.rk.comfort)}): al atacar gana ${secs(me.comfort - me.attack)} por vuelta.` : '',
        me.b5 != null ? `Mejor media de 5 vueltas seguidas: ${f3(me.b5)} (${ord(me.rk.b5)}; ${runAtTxt(me, 5)}).` : '',
        `${me.nClean} de ${me.laps.length} vueltas fueron limpias (${Math.round(me.nClean / me.laps.length * 100)} %).`,
        dl.length ? `Más rápido que la mediana de la parrilla en ${dl.filter(l => l.d < 0).length} de ${dl.length} vueltas limpias.` : '']);
      card('🎯', 'Regularidad y errores', lvl(me.rk.sd), me.sd != null ? '±' + secs(me.sd) : '–', [
        me.sd != null ? `${ord(me.rk.sd)} más regular de ${N}: así de poco varían sus vueltas limpias.` : '',
        me.nInc ? `${me.nInc} vuelta${me.nInc > 1 ? 's' : ''} lenta${me.nInc > 1 ? 's' : ''}, ${secs(me.incLoss)} perdidos en total (${secs(me.incLoss / me.nInc)} cada una de media).` : 'Ninguna vuelta lenta en toda la sesión.',
        worst ? `La peor: vuelta ${worst.n}, ${f3(worst.t)} (${secs(worst.t - me.pace)} más que su ritmo).` : '',
        (() => { const o = E.filter(e => e !== me).map(e => e.incLoss).filter(x => x != null), m = A.median(o); return m != null ? `El resto perdió ${secs(m)} de mediana en vueltas lentas: ${me.incLoss < m - 0.5 ? 'comete menos errores que la mayoría' : me.incLoss > m + 0.5 ? 'pierde más que la mayoría por errores o tráfico' : 'en la media'}.` : ''; })()]);
      if (me.stints.length > 1) card('🔄', 'Relevos y karts', null, me.stints.length + ' relevos', me.stints.map(x => x.pace == null ? '' : `Relevo ${x.idx + 1} (${kn(kk[x.idx].kart)}, ${x.n} v): ritmo ${f3(x.pace)}${x.dField != null ? `, ${sg(x.dField)} s frente al resto` : ''}.`).slice(0, 6).concat(PE.map(peTxt)));
      if (me.pits.length) card('🔧', 'Paradas', pitD == null ? null : pitD < -0.5 ? ['g', 'Gana tiempo'] : pitD > 0.5 ? ['b', 'Pierde tiempo'] : ['', 'En la media'], secs(me.pitLoss), me.pits.map(p => `Parada ${p.idx + 1} en la vuelta ${p.lap}: ${secs(p.loss)} perdidos${R.pitLossMed != null && p.loss != null ? ` (${sg(p.loss - R.pitLossMed, 1)} s frente a la media)` : ''}.`).slice(0, 5)
        .concat([pitD != null ? `En total, ${Math.abs(pitD) < 0.5 ? 'igual que la media del resto' : `${secs(pitD)} ${pitD < 0 ? 'menos' : 'más'} que la media del resto`}.` : '', `Tiempo total en vueltas de parada: ${clock(me.pits.reduce((x, p) => x + p.time, 0))}.`]));
      card('📈', 'Evolución durante la carrera', h1 == null ? null : Math.abs(h2 - h1) < 0.08 ? ['', 'Estable'] : h2 < h1 ? ['g', 'De menos a más'] : ['b', 'De más a menos'], h1 != null ? sg(h2 - h1) + ' s' : '–', [
        h1 != null ? `Primera mitad: ${sg(h1)} s por vuelta frente al resto · segunda mitad: ${sg(h2)} s.` : 'Pocas vueltas para medir la evolución.']
        .concat(me.stints.map(x => { if (x.slopeField == null || x.nField < 6) return ''; const tot = x.slopeField * (x.n1 - x.n0); return `Relevo ${x.idx + 1}: ${Math.abs(tot) < 0.1 ? 'ritmo estable de principio a fin' : tot < 0 ? `a más, ganó ${secs(tot)} por vuelta frente al resto durante el relevo` : `a menos, perdió ${secs(tot)} por vuelta frente al resto durante el relevo`}.`; }).slice(0, 5)));
      if (!me.pits.length) card('🚦', 'Posición y tráfico', null, me.posEnd ? me.posEnd + 'º' : (me.pos != null ? me.pos + 'º' : '–'), [
        me.posStart && me.posEnd ? `${me.posStart}º al final de la primera vuelta y ${me.posEnd}º en meta${me.posBest ? ` · mejor posición: ${me.posBest}º` : ''}.` : '',
        me.traffic ? `Pegado a otro kart (a menos de 0,6 s) en el ${Math.round(me.traffic.share * 100)} % de las vueltas medidas.` : '',
        me.traffic && me.traffic.dIn != null && me.traffic.dFree != null ? `En tráfico rodó ${per(me.traffic.dIn - me.traffic.dFree)} ${me.traffic.dIn > me.traffic.dFree ? 'más lento' : 'más rápido'} que con pista libre.` : '',
        HA.length ? `Acabó por delante de ${HA.filter(x => x.final > 0).length} de ${HA.length} pilotos, y fue más rápido en ritmo que ${others.filter(e => e.pace > me.pace).length}.` : '']);
    }
    const tile = (l, v, s2) => `<div class="tile"><div class="l">${l}</div><div class="v num">${v}</div><div class="s">${s2 || ''}</div></div>`;
    h += `<div class="card"><h3>${c.esc(me.name)} · ${c.esc(s.title || s.type || '')}</h3><div class="lead">${c.fmtD(s.date)} ${c.esc(s.time)} · ${R.n} participantes${me.team && me.drivers.length ? ' · pilotos: ' + me.drivers.map(c.esc).join(', ') : ''}</div>
      ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="piloto,cara,vueltas,aprende,ayuda">📤 Exportar el análisis del piloto</button><span class="mini">Completo: análisis, cara a cara, vuelta a vuelta y aprendizajes. En la ventana puedes quitar o añadir bloques.</span></div>' : ''}
      <div class="tiles">${tile('Posición', me.pos != null ? me.pos + 'º' : '–', `de ${R.n} · ${me.laps.length} vueltas${me.posStart && me.posEnd ? ` · de ${me.posStart}º a ${me.posEnd}º` : ''}`)}
      ${tile('Vuelta rápida', f3(me.best), ord(me.rk.best) + ' de ' + R.n + (bestLap ? ' · vuelta ' + bestLap.n : ''))}${tile('Ritmo (mediana)', f3(me.pace), ord(me.rk.pace) + ' de ' + R.n + ' · ' + A.lapUse(me).clean + ' vueltas limpias de ' + me.laps.length)}
      ${tile('Mejor media 5 v', f3(me.b5), ord(me.rk.b5) + ' de ' + R.n + ' · ' + runAtTxt(me, 5) + ' · 3 v: ' + f3(me.b3))}${tile('Frente al resto', me.dField != null ? sg(me.dField) + ' s' : '–', 'por vuelta, contra la parrilla')}
      ${tile('Regularidad', me.sd != null ? '±' + secs(me.sd) : '–', ord(me.rk.sd) + ' más regular')}${me.pits.length ? tile('En paradas', clock(me.pits.reduce((x, p) => x + p.time, 0)), `${me.pits.length} parada${me.pits.length > 1 ? 's' : ''} · ${secs(me.pitLoss)} perdidos`) : ''}</div>
      ${me.attack != null ? `<div class="hero2"><div><div class="hl2 hp" title="${HELP.ataque[0]}: ${HELP.ataque[1]}">💥 Ritmo de ataque</div><div class="hv2 num">${f3(me.attack)}</div><div class="hs2">${ord(me.rk.attack)} de ${R.n} · media de sus ${me.prof.nAttack} vueltas más rápidas de ${me.prof.n} limpias</div></div>
        <div><div class="hl2 hp" title="${HELP.confort[0]}: ${HELP.confort[1]}">🧘 Ritmo de confort</div><div class="hv2 num">${f3(me.comfort)}</div><div class="hs2">${ord(me.rk.comfort)} de ${R.n} · media de sus ${me.prof.nComfort} vueltas centrales · al atacar gana ${secs(me.comfort - me.attack)} por vuelta</div></div></div>` : ''}
      ${story.length ? `<h4 style="margin:14px 0 6px">Qué pasó, explicado</h4><div class="story">${story.map(x => `<p>${x}</p>`).join('')}</div>` : ''}</div>`;
    if (cards.length) h += `<div class="card"><h3>Rendimiento de ${nm}, en ${cards.length} tarjetas</h3><div class="lead">Cada tarjeta resume un aspecto. La etiqueta de arriba a la derecha lo sitúa dentro de la parrilla de esta sesión.</div><div class="cards">${cards.join('')}</div>${glossary(['ritmo', 'limpias', 'vr', 'b3', 'resto', 'regularidad', 'lentas', 'paradas', 'tendencia'], `De ${nm} se usan ${usedTxt(me)}.`)}</div>`;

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
          ${S.bx ? (() => { const x = S.bx.events.find(v => v.e === ed && v.k === k); return x ? ` &nbsp; <b>Fila de box:</b> dejó el kart ${c.esc(x.left)} y cogió el <b>${c.esc(x.took)}</b>${x.close ? ' <span class="mini">(entró casi a la vez que otro: el orden podría ser el contrario)</span>' : ''} &nbsp;<span class="mini">¿No cuadra? Kart que cogió:</span> <input type="text" class="kn" inputmode="numeric" data-kn="${k}" value="${c.esc(mE[k] && mE[k][1] || '')}" placeholder="${c.esc(x.took)}">` : ''; })() : ` &nbsp; <b>¿Cambio de kart?</b> <span class="yn" data-pit="${k}"><button data-c="1" class="${own === 1 ? 'on' : ''}">Sí</button><button data-c="0" class="${own === 0 ? 'on' : ''}">No</button></span>${own == null && (M['*'] === 1 || M['*'] === 0) ? ` <span class="mini">(${M['*'] === 1 ? 'sí' : 'no'}, por la regla de la carrera)</span>` : ''}
          ${cur === true ? ` &nbsp;Kart nuevo nº <input type="text" class="kn" inputmode="numeric" data-kn="${k}" value="${c.esc(mE[k] && mE[k][1] || '')}" placeholder="¿?">` : ''}`}${eff}</div></td></tr>`); }
    });
    h += `<div class="card scroll"><h3>Relevos, paradas y cambio de kart</h3>
      <div class="lead">Cada parada parte la carrera en relevos. Marca en cada parada si hubo cambio de kart: así el análisis sabe si una mejora o una caída de ritmo viene del kart o del piloto. «Frente al resto» = tus vueltas comparadas con lo que rodaba la parrilla en esas mismas vueltas (negativo = más rápido), para que no influya cómo cambia la pista.</div>
      <div class="row" style="margin-bottom:8px"><span class="mini">Relevos de:</span>${[me].concat(rivals).map(e => `<span class="chipd ${e === ed ? 'on' : ''}" data-e="${c.esc(e.name)}">${e === me ? '' : `<span class="key" style="border-top-color:${colOf(e)}"></span>`}${c.esc(e.name)}</span>`).join('')}</div>
      <table><thead><tr><th class="l">Relevo</th><th>Vueltas</th><th style="text-align:center">Kart</th>${ed.team ? '<th class="l">Piloto</th>' : ''}<th>Mejor</th><th>Ritmo</th><th>Mejor media 5 v</th><th>Frente al resto</th><th class="l">Tendencia</th><th>Regularidad</th><th>Lentas</th></tr></thead><tbody>${rowsS.join('')}</tbody></table>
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
        'Vuelta a vuelta', 'Tiempo de cada vuelta. Las franjas grises verticales son las paradas del titular; un triángulo arriba marca una vuelta suya que se sale de la escala. Pasa el dedo o el ratón para leer los tiempos.',
        (() => { const below = dl.filter(l => l.d < 0).length; return `${nm} rodó por debajo de la mediana de la parrilla en ${below} de ${dl.length} vueltas limpias (${dl.length ? Math.round(below / dl.length * 100) : 0} %)${bestLap ? `. Su mejor vuelta fue la ${bestLap.n} (${f3(bestLap.t)})` : ''}${worst ? ` y la más lenta sin contar paradas, la ${worst.n} (${f3(worst.t)})` : ''}. ` + rivals.map(r => { const mm = new Map(me.laps.map(l => [l.n, l])); let w = 0, t = 0; r.laps.forEach(l => { const a = mm.get(l.n); if (a && a.kind === 'clean' && l.kind === 'clean') { t++; if (a.t < l.t) w++; } }); return t ? `Frente a ${c.esc(r.name)} fue más rápido en ${w} de ${t} vueltas comparables` : ''; }).filter(Boolean).join('; ') + '.'; })());
      // ---- gráfica 2: tendencia frente al resto ----
      const rol = shown.map(e => ({ e, r: A.rolling(e, 5) })), vals = rol.flatMap(x => x.r.map(p => p.v));
      if (vals.length > 3) { const a = Math.max(0.3, Math.max(...vals.map(Math.abs)) * 1.1);
        h += chartBox({ id: 'trend', title: 'Tendencia frente al resto', zero: 0, y0: -a, y1: a, invert: true, yFmt: v => ctx.fmt(v, 1), tipFmt: v => ctx.fmt(v, 2) + ' s',
          series: rol.filter(x => x.e !== me).map(x => ({ name: x.e.name, color: colOf(x.e), w: 1.6, pts: x.r.map(p => [p.n, p.v, '', p.st]), gapMax: 4 })).concat([{ name: me.name, color: 'var(--text)', w: 2.6, pts: rol[0].r.map(p => [p.n, p.v, '', p.st]), gapMax: 4 }]),
          marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) })) },
          [{ name: me.name, color: 'var(--text)' }].concat(rivals.map(e => ({ name: e.name, color: colOf(e) })), [{ name: 'Parrilla (línea de 0)', color: 'var(--mute)', dash: 1 }]),
          'Tendencia: ritmo frente al resto', 'Segundos por vuelta de diferencia con la mediana de la parrilla, suavizado con 5 vueltas limpias. <b>Hacia arriba = más rápido que el resto.</b> Como todos ruedan con la misma pista, aquí no engaña que la pista mejore o empeore: si tu línea sube, estás yendo a más de verdad.',
          (() => { const r0 = rol[0].r; if (!r0.length) return ''; const bst = r0.slice().sort((a, b) => a.v - b.v)[0], wst = r0.slice().sort((a, b) => b.v - a.v)[0]; return `el mejor momento de ${nm} fue alrededor de la vuelta ${bst.n} (${sg(bst.v)} s frente al resto) y el más flojo alrededor de la ${wst.n} (${sg(wst.v)} s). ` + (sts.length > 1 ? 'Por relevos: ' + sts.map(x => `${x.idx + 1}º ${sg(x.dField)} s`).join(' · ') + '. ' : '') + (h1 != null ? (Math.abs(h2 - h1) < 0.08 ? 'El nivel se mantuvo igual en las dos mitades.' : h2 < h1 ? `Fue de menos a más: mejoró ${secs(h2 - h1)} por vuelta de la primera mitad a la segunda.` : `Fue de más a menos: cedió ${secs(h2 - h1)} por vuelta de la primera mitad a la segunda.`) : ''); })());
      }
    }

    // ---- vuelta a vuelta a fondo ----
    const mg = +c.store.get('anaMargin', 0.3), arc = +c.store.get('anaArc', 0.2), minLen = +c.store.get('anaMinLen', 5), LD = me.best != null ? A.lapDeep(me, { margin: mg, arc, minLen }) : null;
    let LX = null;
    if (LD) {
      const d2 = x => x.toFixed(2).replace('.', ','), rng = r => r ? `${r.n0}–${r.n1}` : '–', pct = n => Math.round(n / LD.n * 100);
      const runTxt = r => r ? `<b>${r.n} vueltas</b> seguidas (de la ${r.n0} a la ${r.n1}), media ${f3(r.avg)}, entre ${f3(r.min)} y ${f3(r.max)}` : 'ninguna';
      const maxLad = Math.max(1, ...LD.ladder.map(x => x.count)), maxH = Math.max(1, ...LD.hist.map(x => x.n), LD.over), maxArc = Math.max(1, ...LD.arcs.map(x => x.run ? x.run.n : 0));
      const bl = LD.blocks, bMin = bl.length ? Math.min(...bl.map(b => b.avg)) : 0, bMax = bl.length ? Math.max(...bl.map(b => b.avg)) : 1;
      const inRun = (l, r) => r && l.n >= r.n0 && l.n <= r.n1;
      // lo mismo para toda la parrilla, con la misma vara de medir
      const cmp = E.filter(e => e.best != null).map(e => ({ e, own: A.lapDeep(e, { margin: mg, arc, minLen }), abs: A.runBelow(e, LD.thr) })).filter(x => x.own);
      const PF = LD.prof, allT = cmp.flatMap(x => x.own.tandas.map(t => Object.assign({ e: x.e }, t))).sort((a, b) => a.avg - b.avg), topT = allT.slice(0, 15);
      const rkP = f => { const v = f(cmp.find(x => x.e === me)); return v == null ? null : cmp.filter(x => { const o = f(x); return o != null && o < v - 1e-9; }).length + 1; };
      const rkAtk = rkP(x => x.own.prof ? x.own.prof.attack : null), rkConf = rkP(x => x.own.prof ? x.own.prof.comfort : null);
      const tRow = (t, i, showName) => `<div class="${t.e === me ? 'me' : ''}"><span class="tr">${i + 1}</span><span><b>${showName ? c.esc(t.e.name) : 'Vueltas ' + t.n0 + '–' + t.n1}</b> <span class="mini">${showName ? 'v. ' + t.n0 + '–' + t.n1 + ' · ' : ''}${t.n} vueltas</span></span><span class="tm">${f3(t.avg)}</span><span class="num mini tx">±${t.sd.toFixed(3).replace('.', ',')} · arco ${d2(t.range)} s</span><span class="num mini tx">de ${f3(t.min)} a ${f3(t.max)}</span><span class="tlp">${t.laps.map(x => f3(x)).join(' · ')}</span></div>`;
      const rkOf = (f, desc) => { const v = f(cmp.find(x => x.e === me)); return v == null ? null : cmp.filter(x => { const o = f(x); return o != null && (desc ? o > v : o < v); }).length + 1; };
      const rkFast = rkOf(x => x.own.fast.best ? x.own.fast.best.n : 0, true), rkReg = rkOf(x => x.own.reg ? x.own.reg.n : 0, true), rkT5 = rkOf(x => x.own.t5 ? x.own.t5.range : null, false);
      const note = [
        `La racha rápida más larga de ${nm}: ${runTxt(LD.fast.best)}, todas a menos de ${d2(mg)} s de su mejor vuelta (${f3(me.best)})${rkFast ? `; es la ${ord(rkFast)} más larga de la parrilla, cada uno medido contra su propia mejor vuelta` : ''}. En total rodó ${LD.fast.count} de ${LD.n} vueltas (${pct(LD.fast.count)} %) en ese margen.`,
        LD.reg ? `Su tramo más regular: ${runTxt(LD.reg)}: ${LD.reg.n} vueltas en un arco de solo ${f3(LD.reg.range).replace(/^0:/, '')} s${rkReg ? ` (${ord(rkReg)} de la parrilla con un arco de ${d2(arc)} s)` : ''}.` : '',
        LD.t5 ? `Sus 5 vueltas seguidas más clavadas fueron de la ${LD.t5.n0} a la ${LD.t5.n1}: solo ${d2(LD.t5.range)} s entre la más rápida y la más lenta${rkT5 ? ` (${ord(rkT5)} de la parrilla)` : ''}${LD.t10 ? `; y las 10 más clavadas, de la ${LD.t10.n0} a la ${LD.t10.n1}, en ${d2(LD.t10.range)} s` : ''}.` : '',
        LD.jumpMed != null ? `De una vuelta a la siguiente suele variar ${d2(LD.jumpMed)} s${LD.jumpMax ? `; el salto más grande fue en la vuelta ${LD.jumpMax.n} (${sg(LD.jumpMax.d)} s respecto a la anterior)` : ''}.` : '',
        PF ? `Ritmo de ataque ${f3(PF.attack)} (media de sus ${PF.nAttack} vueltas más rápidas${rkAtk ? `, ${ord(rkAtk)} de la parrilla` : ''}) y ritmo de confort ${f3(PF.comfort)} (${rkConf ? ord(rkConf) + ' de la parrilla; ' : ''}la mitad central de sus vueltas): cuando ataca va ${d2(PF.comfort - PF.attack)} s por vuelta más rápido. Su franja de 0,15 s más repetida reúne ${PF.band.n} vueltas con media ${f3(PF.band.avg)}.` : '',
        LD.tandas.length ? `Su mejor tanda de ritmo: ${LD.tandas[0].n} vueltas seguidas (${LD.tandas[0].n0}–${LD.tandas[0].n1}) a ${f3(LD.tandas[0].avg)} de media, ±${LD.tandas[0].sd.toFixed(3).replace('.', ',')} s${allT.length ? `; es la ${ord(allT.indexOf(allT.find(t => t.e === me)) + 1)} mejor tanda de toda la parrilla` : ''}.` : `No tiene ninguna tanda de ${minLen} o más vueltas seguidas dentro de ${d2(arc)} s.`,
        bl.length >= 3 ? (() => { const b = bl.slice().sort((x, y) => x.avg - y.avg); return `Por bloques de 5 vueltas, el mejor fue el de las vueltas ${b[0].n0}–${b[0].n1} (${f3(b[0].avg)}) y el más lento el de las ${b[b.length - 1].n0}–${b[b.length - 1].n1} (${f3(b[b.length - 1].avg)}): ${d2(b[b.length - 1].avg - b[0].avg)} s de diferencia.`; })() : ''].filter(Boolean);
      h += `<div class="card"><h3>🔬 Vuelta a vuelta a fondo · ${nm}</h3>
        <div class="lead">Las vueltas del titular, una a una: sus rachas rápidas, sus tramos más regulares, sus ritmos de ataque y de confort y cómo se reparten sus tiempos. Solo cuentan vueltas seguidas de verdad: una parada, la salida o una vuelta imposible cortan la racha.</div>
        ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="vueltas,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre con «Vuelta a vuelta y tandas» marcado.</span></div>' : ''}
        <div class="row" style="margin-bottom:6px"><span class="mini">Racha rápida = vueltas seguidas a menos de</span><span class="yn" id="anMg">${[0.2, 0.3, 0.5, 0.75].map(v => `<button data-v="${v}" class="${v === mg ? 'on' : ''}">${d2(v)} s</button>`).join('')}</span><span class="mini">de su mejor vuelta</span></div>
        <div class="row" style="margin-bottom:10px"><span class="mini">Tramo regular = vueltas seguidas dentro de un arco de</span><span class="yn" id="anArc">${[0.1, 0.15, 0.2, 0.3, 0.5].map(v => `<button data-v="${v}" class="${v === arc ? 'on' : ''}">${d2(v)} s</button>`).join('')}</span></div>
        <div class="tiles">
          ${tile('Racha rápida más larga', LD.fast.best ? LD.fast.best.n + ' v' : '–', LD.fast.best ? `vueltas ${rng(LD.fast.best)} · media ${f3(LD.fast.best.avg)}` : 'ninguna vuelta en ese margen')}
          ${tile('Vueltas en ese margen', LD.fast.count + ' de ' + LD.n, pct(LD.fast.count) + ' % · por debajo de ' + f3(LD.thr))}
          ${tile('Tramo regular más largo', LD.reg ? LD.reg.n + ' v' : '–', LD.reg ? `vueltas ${rng(LD.reg)} · arco real ${d2(LD.reg.range)} s` : '')}
          ${tile('5 vueltas más clavadas', LD.t5 ? d2(LD.t5.range) + ' s' : '–', LD.t5 ? `vueltas ${rng(LD.t5)} · media ${f3(LD.t5.avg)}` : '')}
          ${tile('10 vueltas más clavadas', LD.t10 ? d2(LD.t10.range) + ' s' : '–', LD.t10 ? `vueltas ${rng(LD.t10)} · media ${f3(LD.t10.avg)}` : 'no hay 10 seguidas')}
          ${tile('De una vuelta a otra', LD.jumpMed != null ? '±' + d2(LD.jumpMed) + ' s' : '–', 'variación habitual entre vueltas seguidas')}
        </div>
        <h4 style="margin:14px 0 6px">Sus ritmos</h4>
        <div class="tiles">
          ${tile('Ritmo de ataque', PF ? f3(PF.attack) : '–', PF ? `sus ${PF.nAttack} vueltas más rápidas de ${PF.n} limpias${rkAtk ? ' · ' + ord(rkAtk) + ' de ' + cmp.length : ''}` : '')}
          ${tile('Ritmo de confort', PF ? f3(PF.comfort) : '–', PF ? `las ${PF.nComfort} vueltas centrales de ${PF.n} limpias${rkConf ? ' · ' + ord(rkConf) + ' de ' + cmp.length : ''}` : '')}
          ${tile('Mejor media 3 v seguidas', f3(me.b3), ord(me.rk.b3) + ' de ' + R.n + ' · ' + runAtTxt(me, 3))}
          ${tile('Mejor media 5 v seguidas', f3(me.b5), ord(me.rk.b5) + ' de ' + R.n + ' · ' + runAtTxt(me, 5))}
          ${tile('Mejor media 10 v seguidas', f3(me.b10), me.b10 != null ? runAtTxt(me, 10) : 'no hay 10 seguidas')}
          ${tile('Franja de 0,15 s más repetida', PF ? PF.band.n + ' v' : '–', PF ? `media ${f3(PF.band.avg)} · de ${f3(PF.band.lo)} a ${f3(PF.band.hi)}` : '')}
        </div>
        <div class="note"><b>Qué dicen los datos:</b><ul class="read" style="margin-top:4px">${note.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <h4 style="margin:14px 0 4px">Sus tandas de ritmo</h4><div class="mini" style="white-space:normal;margin-bottom:6px">Grupos de vueltas seguidas muy parecidas (dentro de ${d2(arc)} s) y de al menos <span class="yn" id="anMin">${[3, 5, 8, 10].map(v => `<button data-v="${v}" class="${v === minLen ? 'on' : ''}">${v}</button>`).join('')}</span> vueltas, de la más rápida a la más lenta. Debajo, el tiempo de cada vuelta.</div>
        ${LD.tandas.length ? `<div class="tnd">${LD.tandas.slice(0, 6).map((t, i) => tRow(Object.assign({ e: me }, t), i, false)).join('')}</div>` : `<div class="mini">Ninguna tanda con esos ajustes: prueba con un arco mayor o con menos vueltas.</div>`}
        <div class="two" style="margin-top:14px">
          <div><h4 style="margin:0 0 6px">Escalera de tiempos</h4><div class="mini" style="white-space:normal;margin-bottom:6px">Cuántas vueltas hizo por debajo de cada marca, y la racha más larga de vueltas seguidas por debajo de ella.</div>
            <div class="hb">${LD.ladder.map(x => `<span class="hl">&lt; ${f3(x.t).replace(/,(\d)00$/, ',$1')}</span><span class="ht"><i style="width:${x.count / maxLad * 100}%"></i></span><span class="hv">${x.count} v <span class="mini">· racha ${x.run ? x.run.n + ' (' + rng(x.run) + ')' : '0'}</span></span>`).join('')}</div></div>
          <div><h4 style="margin:0 0 6px">Tramos regulares según el arco</h4><div class="mini" style="white-space:normal;margin-bottom:6px">El mayor número de vueltas seguidas que caben en cada arco (diferencia entre la más rápida y la más lenta del tramo).</div>
            <div class="hb">${LD.arcs.map(x => `<span class="hl">≤ ${d2(x.arc)} s</span><span class="ht"><i class="g" style="width:${(x.run ? x.run.n : 0) / maxArc * 100}%"></i></span><span class="hv">${x.run ? x.run.n + ' v <span class="mini">· ' + rng(x.run) + ' · media ' + f3(x.run.avg) + '</span>' : '–'}</span>`).join('')}</div></div>
        </div>
        <div class="two" style="margin-top:14px">
          <div><h4 style="margin:0 0 6px">Dónde caen sus vueltas</h4><div class="mini" style="white-space:normal;margin-bottom:6px">Número de vueltas en cada tramo de ${LD.step === 0.1 ? 'una décima' : 'dos décimas'}. A ${d2(0.2)} s de su mejor: ${LD.w02} (${pct(LD.w02)} %) · a 0,50 s: ${LD.w05} (${pct(LD.w05)} %) · a 1,00 s: ${LD.w10} (${pct(LD.w10)} %).</div>
            <div class="hb">${LD.hist.map(x => `<span class="hl">${f3(x.a).replace(/,(\d)\d\d$/, ',$1')}–${f3(x.b).replace(/,(\d)\d\d$/, ',$1').replace(/^\d+:/, '')}</span><span class="ht"><i style="width:${x.n / maxH * 100}%"></i></span><span class="hv">${x.n}</span>`).join('')}${LD.over ? `<span class="hl">más lentas</span><span class="ht"><i class="o" style="width:${LD.over / maxH * 100}%"></i></span><span class="hv">${LD.over}</span>` : ''}</div></div>
          <div><h4 style="margin:0 0 6px">Bloques de 5 vueltas</h4><div class="mini" style="white-space:normal;margin-bottom:6px">Media de las vueltas limpias de cada bloque. Barra más larga = bloque más rápido.</div>
            <div class="hb">${bl.map(b => `<span class="hl">${b.n0}–${b.n1}</span><span class="ht"><i class="${b.avg === bMin ? 'g' : b.avg === bMax ? 'r' : ''}" style="width:${Math.round(100 - 75 * (bMax > bMin ? (b.avg - bMin) / (bMax - bMin) : 0))}%"></i></span><span class="hv">${f3(b.avg)} <span class="mini">${b.avg === bMin ? 'el mejor' : '+' + d2(b.avg - bMin)}</span></span>`).join('')}</div></div>
        </div>
        <h4 style="margin:16px 0 2px">Todas sus vueltas</h4><div class="mini" style="white-space:normal">Verde = dentro de la racha rápida más larga · borde amarillo = tramo regular más largo · morado = su mejor vuelta · naranja = vuelta lenta · discontinuo = box o salida. Debajo de cada tiempo, la diferencia con la vuelta anterior.</div>
        <div class="lapg">${me.laps.map((l, i) => { const prev = i && (me.laps[i - 1].kind === 'clean' || me.laps[i - 1].kind === 'inc') && (l.kind === 'clean' || l.kind === 'inc') ? l.t - me.laps[i - 1].t : null, run = l.kind === 'clean' || l.kind === 'inc';
          const cls = [l.kind === 'pit' || l.kind === 'start' || l.kind === 'x' ? 'pt' : '', l.kind === 'inc' ? 'sl' : '', run && inRun(l, LD.fast.best) ? 'f' : '', run && inRun(l, LD.reg) ? 'rg' : '', bestLap && l === bestLap ? 'bst' : ''].join(' ');
          return `<div class="${cls}"><div class="ln">V${l.n}${l.kind === 'pit' ? ' · box' : l.kind === 'start' ? ' · salida' : ''}</div><div class="lt">${f3(l.t)}</div><div class="ln ${prev == null ? '' : prev < -0.005 ? 'pos' : prev > 0.005 ? 'neg' : ''}">${prev == null ? '&nbsp;' : sg(prev)}</div></div>`; }).join('')}</div>
        ${glossary(['ritmo', 'ataque', 'confort', 'margen', 'b3', 'franja', 'racha', 'regular', 'clavadas', 'tanda', 'entre', 'escalera', 'bloques'], `De ${nm} se usan ${usedTxt(me)}. Para rachas, tandas y mejores medias cuentan sus ${A.lapUse(me).seq} vueltas en pista (limpias y lentas).`)}
      </div>`;
      h += `<div class="card"><h3>🏎️ Top tandas de ritmo de la parrilla</h3><div class="lead">Las mejores tandas de todos los pilotos, por media: grupos de al menos ${minLen} vueltas seguidas dentro de ${d2(arc)} s. Cada fila da la media de la tanda, su variación (± = desviación típica; arco = la más lenta menos la más rápida) y el tiempo de cada vuelta. Las de ${nm} van resaltadas.</div>
        ${topT.length ? `<div class="tnd">${topT.map((t, i) => tRow(t, i, true)).join('')}</div>` : '<div class="mini">Nadie tiene tandas con esos ajustes.</div>'}</div>`;
      LX = { LD, cmp, topT, allT, PF, mg, arc, minLen, note, rkAtk, rkConf };
      h += `<div class="card scroll"><h3>Rachas y regularidad de toda la parrilla</h3><div class="lead">Las mismas medidas para todos, con los ajustes de arriba. «Racha rápida propia» mide a cada uno contra su mejor vuelta; «por debajo de ${f3(LD.thr)}» usa la misma marca para todos (la mejor vuelta de ${nm} + ${d2(mg)} s), así que ahí manda quién es más rápido de verdad.</div>
        <table id="anRuns"><thead><tr><th class="l">Pos</th><th class="l">Piloto</th><th>Mejor vuelta</th><th>Racha rápida propia</th><th>Vueltas en margen</th><th>Racha por debajo de ${f3(LD.thr)}</th><th>Vueltas por debajo</th><th>Tramo regular (${d2(arc)} s)</th><th>5 más clavadas</th><th>10 más clavadas</th><th>Entre vueltas</th><th>Ataque</th><th>Confort</th><th>Margen</th><th>Mejor media 3 v</th><th>Mejor media 5 v</th><th>Mejor media 10 v</th><th>Franja 0,15 s</th></tr></thead><tbody>
        ${cmp.map(x => { const o = x.own; return `<tr class="${x.e === me ? 'me' : ''}"><td class="l">${x.e.pos ?? ''}</td><td class="l">${x.e === me ? '<b>' : ''}${c.esc(x.e.name)}${x.e === me ? '</b>' : ''}</td><td class="num">${f3(x.e.best)}</td><td class="num">${o.fast.best ? o.fast.best.n + ' <span class="mini">' + rng(o.fast.best) + '</span>' : '0'}</td><td class="num">${o.fast.count} <span class="mini">${Math.round(o.fast.count / o.n * 100)} %</span></td><td class="num">${x.abs.best ? x.abs.best.n + ' <span class="mini">' + rng(x.abs.best) + '</span>' : '0'}</td><td class="num">${x.abs.count}</td><td class="num">${o.reg ? o.reg.n + ' <span class="mini">' + rng(o.reg) + '</span>' : '–'}</td><td class="num">${o.t5 ? d2(o.t5.range) : '–'}</td><td class="num">${o.t10 ? d2(o.t10.range) : '–'}</td><td class="num">${o.jumpMed != null ? '±' + d2(o.jumpMed) : '–'}</td><td class="num">${o.prof ? f3(o.prof.attack) : '–'}</td><td class="num">${o.prof ? f3(o.prof.comfort) : '–'}</td><td class="num">${o.prof ? d2(o.prof.comfort - o.prof.attack) : '–'}</td><td class="num">${f3(x.e.b3)}</td><td class="num">${f3(x.e.b5)}</td><td class="num">${f3(x.e.b10)}</td><td class="num">${o.prof ? o.prof.band.n + ' <span class="mini">' + f3(o.prof.band.avg) + '</span>' : '–'}</td></tr>`; }).join('')}</tbody></table></div>`;
    }

    // ---- cara a cara: ataque y confort del titular y sus rivales (hasta 4) ----
    const f2fK = +c.store.get('anaF2Fk', 0);
    if (me.attack != null && rivals.some(r => r.attack != null)) {
      // con vueltas sueltas (las mejores, estén donde estén) o con series de K vueltas seguidas
      const val = e => { if (!f2fK) return { attack: e.attack, comfort: e.comfort }; const q = A.seqPace(e, f2fK); return q || { attack: null, comfort: null }; };
      const all = [me].concat(rivals.filter(r => r.attack != null)).map(e => ({ e, v: val(e) })), grp = all.filter(x => x.v.attack != null), mv = val(me), d2 = x => x.toFixed(2).replace('.', ',');
      const minOf = f => grp.length ? Math.min(...grp.map(f)) : null, bA = minOf(x => x.v.attack), bC = minOf(x => x.v.comfort), bM = minOf(x => x.v.comfort - x.v.attack), b5m = Math.min(...all.map(x => x.e.b5 ?? 1e9)), bP = Math.min(...all.map(x => x.e.pace));
      const dv = (v, ref) => v == null || ref == null ? '' : Math.abs(v - ref) < 0.0005 ? '<span class="fd mini">= titular</span>' : `<span class="fd ${v < ref ? 'neg' : 'pos'}">${sg(v - ref, 3)} s</span>`;
      const fa = grp.slice().sort((a, b) => a.v.attack - b.v.attack), fc = grp.slice().sort((a, b) => a.v.comfort - b.v.comfort), fm = grp.slice().sort((a, b) => (a.v.comfort - a.v.attack) - (b.v.comfort - b.v.attack));
      h += `<div class="card"><h3>⚔️ Cara a cara: ritmo de ataque y de confort</h3><div class="lead">${nm} frente a sus rivales marcados (hasta 4). ${f2fK ? `Con <b>${f2fK} vueltas seguidas</b>: ataque = la mejor media de ${f2fK} vueltas seguidas; confort = la media normal (mediana) de todas sus series de ${f2fK} vueltas seguidas.` : 'Con las mejores vueltas, estén donde estén: ataque = media del 20 % de vueltas limpias más rápidas; confort = media de la mitad central.'} Margen = confort menos ataque. Debajo de cada cifra, la diferencia con el titular (rojo = ese rival es más rápido). En amarillo, el mejor del grupo.</div>
        <div class="row" style="margin-bottom:10px"><span class="mini"><b style="color:var(--text)">Vueltas que cuentan:</b></span><span class="yn" id="anF2F" style="flex-wrap:wrap">${[[0, 'Las mejores, estén donde estén'], [3, '3 seguidas'], [5, '5 seguidas'], [10, '10 seguidas']].map(([k, t]) => `<button data-v="${k}" class="${k === f2fK ? 'on' : ''}">${t}</button>`).join('')}</span></div>
        ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="cara,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre con «Cara a cara con rivales» marcado; sale con las vueltas que tengas elegidas aquí.</span></div>' : ''}
        <div class="f2f">${all.map(({ e, v }) => `<div class="${e === me ? 'me' : ''}" style="border-top-color:${e === me ? 'var(--text)' : colOf(e)}"><div class="fn">${e.pos != null ? e.pos + 'º ' : ''}${c.esc(e.name)}</div>
          ${v.attack == null ? `<div class="fs">No tiene ${f2fK} vueltas seguidas.</div>` : `<div class="fl">💥 Ataque${f2fK ? ` · ${f2fK} seguidas` : ''}</div><div class="fv num ${v.attack === bA ? 'top' : ''}">${f3(v.attack)}</div>${e === me ? '<span class="fd mini">titular</span>' : dv(v.attack, mv.attack)}${f2fK && v.run ? `<div class="mini">vueltas ${v.run.n0}–${v.run.n1}</div>` : ''}
          <div class="fl">🧘 Confort${f2fK ? ` · ${f2fK} seguidas` : ''}</div><div class="fv num ${v.comfort === bC ? 'top' : ''}">${f3(v.comfort)}</div>${e === me ? '<span class="fd mini">titular</span>' : dv(v.comfort, mv.comfort)}
          <div class="fl">↔️ Margen</div><div class="fv num ${Math.abs(v.comfort - v.attack - bM) < 1e-9 ? 'top' : ''}" style="font-size:28px">${d2(v.comfort - v.attack)} s</div>`}
          <div class="fs">Ritmo: <b class="${e.pace === bP ? 'pos' : ''}">${f3(e.pace)}</b> · Media 5 v: <b class="${e.b5 === b5m ? 'pos' : ''}">${f3(e.b5)}</b><br>Vuelta rápida: <b>${f3(e.best)}</b></div></div>`).join('')}</div>
        ${fa.length >= 2 ? `<div class="note"><b>Qué dicen los datos:</b> atacando, el orden del grupo es ${fa.map(x => c.esc(x.e.name)).join(' › ')} (${secs(fa[fa.length - 1].v.attack - fa[0].v.attack)} entre el primero y el último); a ritmo de confort, ${fc.map(x => c.esc(x.e.name)).join(' › ')} (${secs(fc[fc.length - 1].v.comfort - fc[0].v.comfort)}). ${fa[0].e === fc[0].e ? `${c.esc(fa[0].e.name)} es el más rápido en los dos.` : `${c.esc(fa[0].e.name)} tiene más velocidad punta y ${c.esc(fc[0].e.name)} más ritmo sostenido.`} El margen más pequeño es el de ${c.esc(fm[0].e.name)} (${d2(fm[0].v.comfort - fm[0].v.attack)} s): es quien rueda más cerca de su límite; el mayor, el de ${c.esc(fm[fm.length - 1].e.name)} (${d2(fm[fm.length - 1].v.comfort - fm[fm.length - 1].v.attack)} s).</div>` : ''}
        ${glossary(f2fK ? ['ataqueseq', 'confortseq', 'margen', 'ritmo', 'b3'] : ['ataque', 'confort', 'margen', 'ritmo', 'b3'])}</div>`;
    }

    // ---- mismo kart, distintos pilotos ----
    let SKX = null;
    { const scope = c.store.get('anaSkScope', 'race'), listSk = scope === 'days' ? all : [s], KS = kartStints(listSk, s, R), byK = {}; KS.forEach(i => { (byK[i.kart] = byK[i.kart] || []).push(i); });
      const shared = Object.keys(byK).filter(k => new Set(byK[k].map(i => i.name)).size >= 2).sort((a, b) => (isNaN(a) - isNaN(b)) || a - b || a.localeCompare(b));
      if (shared.length) {
        const d2 = x => x.toFixed(2).replace('.', ','), mineK = shared.filter(k => byK[k].some(i => i.name === me.name)), bestOf = (k, n) => byK[k].filter(i => i.name === n).sort((a, b) => b.nClean - a.nClean)[0];
        const mates = [...new Set(mineK.flatMap(k => byK[k].map(i => i.name)).filter(n => n !== me.name))];
        // resumen del titular frente a cada piloto con el que compartió kart
        const vsAll = mates.map(n => { const ks = mineK.filter(k => byK[k].some(i => i.name === n)), rows = ks.map(k => ({ k, a: bestOf(k, me.name), b: bestOf(k, n) })); const w = f => { const v = rows.filter(r => r.a[f] != null && r.b[f] != null); return v.length ? A.mean(v.map(r => r.a[f] - r.b[f])) : null; };
          return { n, ks, rows, pace: w('pace'), best: w('best'), d: w('d'), attack: w('attack') }; }).sort((a, b) => (a.d ?? a.pace ?? 0) - (b.d ?? b.pace ?? 0));
        let vs = c.store.get('anaSkVs', null); if (!mates.includes(vs)) vs = (vsAll.slice().sort((a, b) => b.rows.reduce((x, r) => x + r.b.nClean, 0) - a.rows.reduce((x, r) => x + r.b.nClean, 0))[0] || {}).n || null;
        const duel = vsAll.find(v => v.n === vs), sesLbl = i => scope === 'days' ? ` · ${c.esc(i.ses.time)}${i.here ? '' : ' ' + c.esc((i.ses.title || '').slice(0, 14))}` : '';
        const duelCard = r => { let wa = 0, wb = 0; const trs = SK_ROWS.map(([lab, f, dec]) => { const a = r.a[f], b = r.b[f]; if (a == null || b == null) return ''; const df = a - b, aw = df < -0.0005, bw = df > 0.0005; if (aw) wa++; if (bw) wb++;
            const fm = v => f === 'sd' ? '±' + v.toFixed(3).replace('.', ',') : f === 'd' ? sg(v) : f3(v); return `<tr><td class="l">${lab}</td><td class="num ${aw ? 'w' : ''}">${fm(a)}</td><td class="num ${bw ? 'w' : ''}">${fm(b)}</td><td class="num ${cT(df)}">${sg(df, dec)}</td></tr>`; }).join('');
          const fair = r.a.d != null && r.b.d != null ? r.a.d - r.b.d : null;
          return `<div><div class="dk">Kart ${c.esc(r.k)}</div><div class="mini" style="white-space:normal;margin-bottom:6px">${c.esc(me.name)}: vueltas ${r.a.n0}–${r.a.n1} (${r.a.nClean} limpias)${sesLbl(r.a)} · ${c.esc(duel.n)}: vueltas ${r.b.n0}–${r.b.n1} (${r.b.nClean} limpias)${sesLbl(r.b)}</div>
            <table><thead><tr><th class="l"></th><th>${c.esc(me.name)}</th><th>${c.esc(duel.n)}</th><th>Dif.</th></tr></thead><tbody>${trs}<tr><td class="l">Vueltas lentas</td><td class="num">${r.a.inc}</td><td class="num">${r.b.inc}</td><td></td></tr></tbody></table>
            <div class="note" style="margin-top:8px">${c.esc(me.name)} gana en ${wa} de ${wa + wb} medidas. ${fair == null ? '' : Math.abs(fair) < 0.05 ? `Descontando cómo estaba la pista en cada momento, <b>empate técnico</b> (${sg(fair)} s por vuelta).` : `Descontando cómo estaba la pista en cada momento, <b>${c.esc(fair < 0 ? me.name : duel.n)} fue ${secs(fair)} por vuelta más rápido</b> con este kart.`}${Math.min(r.a.nClean, r.b.nClean) < 8 ? ` Ojo: ${c.esc(r.a.nClean < r.b.nClean ? me.name : duel.n)} solo dio ${Math.min(r.a.nClean, r.b.nClean)} vueltas limpias con él.` : ''}</div></div>`; };
        // duelos de toda la parrilla con el mismo kart (por ritmo frente al resto)
        const tally = {}; shared.forEach(k => { const names = [...new Set(byK[k].map(i => i.name))]; for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = bestOf(k, names[i]), b = bestOf(k, names[j]); if (a.d == null || b.d == null) continue; const df = a.d - b.d; [names[i], names[j]].forEach(n => { tally[n] = tally[n] || { w: 0, t: 0, l: 0, sum: 0, cnt: 0 }; }); const A1 = tally[names[i]], B1 = tally[names[j]]; A1.sum += df; B1.sum -= df; A1.cnt++; B1.cnt++; if (Math.abs(df) < 0.05) { A1.t++; B1.t++; } else if (df < 0) { A1.w++; B1.l++; } else { A1.l++; B1.w++; } } });
        const tl = Object.entries(tally).map(([n, t]) => ({ n, w: t.w, t: t.t, l: t.l, avg: t.sum / t.cnt })).sort((a, b) => a.avg - b.avg);
        SKX = { duel, vsAll, tl, scope, d2 };
        h += `<div class="card"><h3>🤝 Mismo kart, distintos pilotos</h3><div class="lead">Comparación de pilotos que han llevado el mismo coche${S.bx ? ' (según la fila de box)' : ''}. Cada uno lo llevó en un momento distinto de la carrera, así que además de los tiempos se da «Frente al resto»: su ritmo comparado con lo que rodaba la parrilla en esas mismas vueltas, que es la comparación más justa. Solo cuentan relevos con al menos 3 vueltas limpias.</div>
          <div class="row" style="margin-bottom:10px"><span class="mini"><b style="color:var(--text)">Qué sesiones:</b></span><span class="yn" id="anSkScope"><button data-v="race" class="${scope === 'race' ? 'on' : ''}">Solo esta sesión</button><button data-v="days" class="${scope === 'days' ? 'on' : ''}">Todas las de los días elegidos</button></span></div>
          ${root.AnaExport && duel ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="mismo,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre con «Mismo kart» marcado; sale el duelo que tengas elegido aquí.</span></div>' : ''}
          ${mates.length ? `<div class="row" style="margin-bottom:10px"><span class="mini"><b style="color:var(--text)">${c.esc(me.name)} frente a:</b></span>${vsAll.map(v => `<span class="chipd ${v.n === vs ? 'on' : ''}" data-skvs="${c.esc(v.n)}">${c.esc(v.n)} <span class="mini">· kart ${v.ks.map(c.esc).join(', ')}</span></span>`).join('')}</div>
            <div class="duel">${duel.rows.map(duelCard).join('')}</div>
            <h4 style="margin:16px 0 4px">${c.esc(me.name)} frente a todos los que llevaron alguno de sus karts</h4><div class="scroll"><table id="anSkVs"><thead><tr><th class="l">Piloto</th><th class="l">Kart compartido</th><th>Vuelta rápida</th><th>Ritmo</th><th>Ataque</th><th>Frente al resto</th><th class="l">Resultado</th></tr></thead><tbody>
            ${vsAll.map(v => `<tr><td class="l"><b>${c.esc(v.n)}</b></td><td class="l">${v.ks.map(c.esc).join(', ')}</td><td class="num ${cT(v.best)}">${sg(v.best, 3)}</td><td class="num ${cT(v.pace)}">${sg(v.pace, 3)}</td><td class="num ${cT(v.attack)}">${sg(v.attack, 3)}</td><td class="num ${cT(v.d)}">${sg(v.d)}</td><td class="l">${v.d == null ? '–' : Math.abs(v.d) < 0.05 ? 'Empate técnico' : v.d < 0 ? `<span class="pos">Gana ${c.esc(me.name)}</span>` : `<span class="neg">Gana ${c.esc(v.n)}</span>`}</td></tr>`).join('')}</tbody></table></div>
            <div class="mini" style="margin-top:4px;white-space:normal">Diferencias «${c.esc(me.name)} menos el otro» con el mismo kart (verde = ${c.esc(me.name)} más rápido). El resultado se decide por «Frente al resto»; menos de 0,05 s por vuelta se da como empate.</div>` : `<div class="note">${c.esc(me.name)} no compartió kart con nadie en ${scope === 'race' ? 'esta sesión' : 'estas sesiones'}${!S.bx && R.hasPits ? '. Para saber quién llevó cada kart en una carrera con paradas, marca arriba «Sí, por fila de box»' : ''}.</div>`}
          ${tl.length >= 3 ? `<h4 style="margin:16px 0 4px">Duelos con el mismo kart: toda la parrilla</h4><div class="mini" style="white-space:normal;margin-bottom:6px">Cada pareja de pilotos que llevó el mismo kart es un duelo; gana quien fue más rápido frente al resto con ese kart. Es una forma directa de ver quién es más rápido a igualdad de coche.</div>
            <div class="scroll"><table id="anSkTl"><thead><tr><th class="l">Piloto</th><th>Duelos</th><th>Ganados</th><th>Empates</th><th>Perdidos</th><th>Diferencia media</th></tr></thead><tbody>${tl.map(t => `<tr class="${t.n === me.name ? 'me' : ''}"><td class="l">${t.n === me.name ? '<b>' : ''}${c.esc(t.n)}${t.n === me.name ? '</b>' : ''}</td><td class="num">${t.w + t.t + t.l}</td><td class="num pos">${t.w}</td><td class="num">${t.t}</td><td class="num neg">${t.l}</td><td class="num ${cT(t.avg)}">${sg(t.avg)} s</td></tr>`).join('')}</tbody></table></div>` : ''}
          <details class="how"><summary>🛞 Todos los karts compartidos, relevo a relevo (${shared.length})</summary>${shared.map(k => `<h4 style="margin:12px 0 4px">Kart ${c.esc(k)}</h4><div class="scroll"><table><thead><tr><th class="l">Piloto</th><th>Vueltas</th><th>Vuelta rápida</th><th>Ritmo</th><th>Ataque</th><th>Confort</th><th>Mejor media 5 v</th><th>Regularidad</th><th>Frente al resto</th><th>Lentas</th></tr></thead><tbody>
            ${byK[k].slice().sort((a, b) => (a.d ?? 9) - (b.d ?? 9)).map(i => `<tr class="${i.name === me.name ? 'me' : ''}"><td class="l">${c.esc(i.name)}${sesLbl(i)}</td><td class="num">${i.n0}–${i.n1} <span class="mini">(${i.nClean})</span></td><td class="num">${f3(i.best)}</td><td class="num">${f3(i.pace)}</td><td class="num">${f3(i.attack)}</td><td class="num">${f3(i.comfort)}</td><td class="num">${f3(i.b5)}</td><td class="num">${i.sd != null ? '±' + secs(i.sd) : '–'}</td><td class="num ${cT(i.d)}">${sg(i.d)}</td><td class="num">${i.inc || 0}</td></tr>`).join('')}</tbody></table></div>`).join('')}</details>
          ${glossary(['mismokart', 'resto', 'ritmo', 'vr', 'ataque', 'confort', 'b3', 'regularidad'])}
        </div>`;
      } else if (S.bx || !R.hasPits) h += `<div class="card"><h3>🤝 Mismo kart, distintos pilotos</h3><div class="row" style="margin-bottom:8px"><span class="yn" id="anSkScope"><button data-v="race" class="${scope === 'race' ? 'on' : ''}">Solo esta sesión</button><button data-v="days" class="${scope === 'days' ? 'on' : ''}">Todas las de los días elegidos</button></span></div><div class="mini" style="white-space:normal">Ningún kart lo llevaron dos pilotos distintos en ${scope === 'race' ? 'esta sesión' : 'estas sesiones'}. ${scope === 'race' ? 'Prueba con «Todas las de los días elegidos».' : ''}</div></div>`;
    }

    // ---- todos los pilotos frente al titular ----
    if (HA.length) {
      const vsTxt = x => { const r = x.rival, parts = [['la salida', x.comp.start], ['el ritmo en pista', x.comp.pace], ['las vueltas lentas', x.comp.inc], ['las paradas', x.comp.pits]].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
        const win = [], lose = []; [['ritmo', x.paceDiff, 0.02], ['ritmo de ataque', x.atkDiff, 0.02], ['ritmo de confort', x.confDiff, 0.02], ['vuelta rápida', x.bestDiff, 0.02], ['mejor media de 5 vueltas', x.b5Diff, 0.02], ['regularidad', x.sdDiff, 0.015]].forEach(([n, v, th]) => { if (v == null) return; if (v < -th) win.push(n); else if (v > th) lose.push(n); });
        if (x.comp.pits > 1) win.push('paradas'); else if (x.comp.pits < -1) lose.push('paradas');
        return `<div><span class="key" style="border-top-color:${colOf(r)}"></span><b>${r.pos != null ? r.pos + 'º ' : ''}${c.esc(r.name)}</b> · acabó <b class="${cG(x.final)}">${secs(x.final)} ${x.final >= 0 ? 'por detrás' : 'por delante'}</b> de ${nm}${x.lapDiff ? ` (${Math.abs(x.lapDiff)} vuelta${Math.abs(x.lapDiff) > 1 ? 's' : ''} ${x.lapDiff > 0 ? 'menos' : 'más'})` : ''}. ` +
          (x.paceDiff != null ? `En ritmo, ${nm} fue ${Math.abs(x.paceDiff) < 0.02 ? 'igual de rápido' : per(x.paceDiff) + (x.paceDiff < 0 ? ' más rápido' : ' más lento')}${x.bestDiff != null ? ` y a una vuelta ${Math.abs(x.bestDiff) < 0.02 ? 'igual' : secs(x.bestDiff) + (x.bestDiff < 0 ? ' más rápido' : ' más lento')}` : ''}. ` : '') +
          `Lo que más pesó: ${parts[0][0]} (${sg(parts[0][1], 1)} s)${Math.abs(parts[1][1]) >= 1 ? ` y ${parts[1][0]} (${sg(parts[1][1], 1)} s)` : ''}. ` +
          `Vuelta a vuelta: ${x.won}–${x.lost}. ${lose.length ? `<span class="neg">${c.esc(r.name)} fue mejor en: ${lose.join(', ')}.</span>` : `<span class="pos">${nm} fue mejor en todo lo medido.</span>`}${win.length && lose.length ? ` ${nm} fue mejor en: ${win.join(', ')}.` : ''}</div>`; };
      const ahead = HA.filter(x => x.final < 0).length, faster = HA.filter(x => x.paceDiff != null && x.paceDiff > 0).length;
      h += `<div class="card scroll"><h3>Todos los pilotos frente a ${nm}</h3><div class="lead">Cada fila compara a un piloto con el titular. En los tiempos, la cifra es «titular menos él» (verde = a favor del titular). Las cuatro últimas columnas reparten la distancia final en segundos a favor (+) o en contra (−) del titular: salida, ritmo en pista, vueltas lentas y paradas; la suma es la distancia final. Las filas con una rayita de color son los rivales de las gráficas.</div>
      ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="cara,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre con «Cara a cara con rivales» marcado.</span></div>' : ''}
      <div class="note" style="margin:0 0 10px"><b>Qué dicen los datos:</b> ${nm} acabó por delante de ${HA.length - ahead} de ${HA.length} pilotos y ${faster ? `${faster} rodaron con mejor ritmo que él` : 'nadie rodó con mejor ritmo'}. ${(() => { const b = HA.filter(x => x.final < 0 && x.paceDiff != null && x.paceDiff < 0); return b.length ? `Ojo: ${b.map(x => c.esc(x.rival.name)).join(', ')} acab${b.length > 1 ? 'aron' : 'ó'} por delante con peor ritmo; ahí la diferencia no estuvo en la velocidad sino en la salida, los errores o las paradas.` : ''; })()} ${(() => { const b = HA.filter(x => x.final > 0 && x.paceDiff != null && x.paceDiff > 0.02); return b.length ? `${b.map(x => c.esc(x.rival.name)).join(', ')} ${b.length > 1 ? 'fueron' : 'fue'} más rápido${b.length > 1 ? 's' : ''} en ritmo y aun así acab${b.length > 1 ? 'aron' : 'ó'} por detrás.` : ''; })()}</div>
      <table id="anVs"><thead><tr><th class="l">Pos</th><th class="l">Piloto</th><th>Distancia final</th><th>Ritmo</th><th>Ataque</th><th>Confort</th><th>Vuelta rápida</th><th>Mejor media 5 v</th><th>Regularidad</th><th>Vueltas ganadas</th><th>Salida</th><th>Ritmo en pista</th><th>Vueltas lentas</th><th>Paradas</th></tr></thead><tbody>
      ${HA.map(x => `<tr><td class="l">${x.rival.pos ?? ''}</td><td class="l">${rivals.includes(x.rival) ? `<span class="key" style="border-top-color:${colOf(x.rival)}"></span>` : ''}<b>${c.esc(x.rival.name)}</b></td><td class="num ${cG(x.final)}">${x.final >= 0 ? 'detrás ' : 'delante '}${secs(x.final)}${x.lapDiff ? ` <span class="mini">${x.lapDiff > 0 ? '−' : '+'}${Math.abs(x.lapDiff)} v</span>` : ''}</td>
        <td class="num ${cT(x.paceDiff)}">${sg(x.paceDiff, 3)}</td><td class="num ${cT(x.atkDiff)}">${sg(x.atkDiff, 3)}</td><td class="num ${cT(x.confDiff)}">${sg(x.confDiff, 3)}</td><td class="num ${cT(x.bestDiff)}">${sg(x.bestDiff, 3)}</td><td class="num ${cT(x.b5Diff)}">${sg(x.b5Diff, 3)}</td><td class="num ${cT(x.sdDiff)}">${sg(x.sdDiff, 3)}</td><td class="num">${x.won}–${x.lost}</td>
        <td class="num ${cG(x.comp.start)}">${sg(x.comp.start, 1)}</td><td class="num ${cG(x.comp.pace)}">${sg(x.comp.pace, 1)}</td><td class="num ${cG(x.comp.inc)}">${sg(x.comp.inc, 1)}</td><td class="num ${cG(x.comp.pits)}">${sg(x.comp.pits, 1)}</td></tr>`).join('')}</tbody></table>
      ${HA.some(x => !x.useTs) ? '<div class="mini" style="margin-top:6px">En las sesiones sin la hora de cada paso por meta (PDF), la distancia se calcula sumando vueltas desde la primera, sin contar la parrilla de salida.</div>' : ''}
      <h4 style="margin:14px 0 0">Piloto a piloto, en palabras</h4><div class="vs">${HA.map(vsTxt).join('')}</div>${glossary(['distancia', 'ritmo', 'vr', 'b3', 'regularidad', 'ganadas', 'lentas', 'paradas'])}</div>`;
    }
    if (H.length) {
      const ga = H.flatMap(x => x.gapAdj.map(p => Math.abs(p[1]))), lim = Math.max(3, Math.min(Math.max(...ga) * 1.1, A.quant(ga, 0.97) * 1.3));
      const thirds = x => { const g = x.gapAdj, n = g.length, a = g[Math.floor(n / 3)][1], b = g[Math.floor(2 * n / 3)][1], e = g[n - 1][1]; return `frente a ${c.esc(x.rival.name)}, ${sg(a - g[0][1], 1)} s en el primer tercio, ${sg(b - a, 1)} s en el segundo y ${sg(e - b, 1)} s en el último`; };
      h += chartBox({ id: 'gap', title: 'Distancia con cada rival', zero: 0, y0: -lim, y1: lim, yFmt: v => ctx.fmt(v, 0), tipFmt: v => (v >= 0 ? 'delante ' : 'detrás ') + secs(v),
        series: H.map(x => ({ name: x.rival.name, color: colOf(x.rival), w: 2, pts: x.gapAdj.map(p => [p[0], Math.max(-lim * 1.5, Math.min(lim * 1.5, p[1]))]), gapMax: 99 })),
        marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) })) },
        H.map(x => ({ name: x.rival.name, color: colOf(x.rival) })), 'Distancia con cada rival, vuelta a vuelta (sin contar las paradas)', 'Segundos entre tú y cada rival al pasar por meta, descontando lo que cada uno pierde en sus paradas para que no haya saltos cuando uno ha parado y el otro no. <b>Por encima de 0 vas por delante</b>; cuando la línea sube le estás ganando tiempo rodando.',
        'tiempo ganado (+) o perdido (−) rodando, por tercios de carrera: ' + H.map(thirds).join('; ') + '.');
    }
    // ---- posiciones ----
    const posS = shown.filter(e => e.laps.some(l => l.pos));
    if (posS.length && R.isRace) { const mx = Math.max(...posS.flatMap(e => e.laps.map(l => l.pos || 0)), 2);
      h += chartBox({ id: 'pos', title: 'Posición vuelta a vuelta', invert: true, y0: 0.5, y1: mx + 0.5, h: Math.min(280, 90 + mx * 16), yTicks: Array.from({ length: mx }, (_, i) => i + 1).filter(v => mx <= 12 || v === 1 || v % 2 === 0), yFmt: v => v + 'º',
        series: posS.filter(e => e !== me).map(e => ({ name: e.name, color: colOf(e), w: 1.6, pts: e.laps.filter(l => l.pos).map(l => [l.n, l.pos]), gapMax: 99 })).concat(posS.includes(me) ? [{ name: me.name, color: 'var(--text)', w: 2.6, pts: me.laps.filter(l => l.pos).map(l => [l.n, l.pos]), gapMax: 99 }] : []),
        marks: me.pits.map((p, k) => ({ x0: me.laps[p.a].n, x1: me.laps[p.b].n, label: 'P' + (k + 1) })) },
        shown.filter(e => posS.includes(e)).map(e => ({ name: e.name, color: colOf(e) })), 'Posición vuelta a vuelta', 'La posición que marcaba Apex en cada paso por meta. Al parar se pierden puestos que luego se recuperan cuando paran los demás.',
        me.posStart && me.posEnd ? `${nm} pasó ${me.posStart}º al final de la primera vuelta, llegó a ir ${me.posBest}º y acabó ${me.posEnd}º: ${me.posStart > me.posEnd ? 'ganó ' + (me.posStart - me.posEnd) : me.posStart < me.posEnd ? 'perdió ' + (me.posEnd - me.posStart) : 'ni ganó ni perdió'} ${Math.abs(me.posStart - me.posEnd) === 1 ? 'puesto' : 'puestos'} desde la primera vuelta.` : ''); }

    // ---- toda la parrilla ----
    h += `<div class="card scroll"><h3>Ritmo de toda la parrilla</h3><div class="lead">Ordenable pulsando en cada título. «Dif.» = su ritmo menos el tuyo.</div>
      <table id="anField"><thead><tr><th class="l">Pos</th><th class="l">Piloto</th><th style="text-align:center">Kart</th><th>Vueltas</th><th>Vuelta rápida</th><th>Ritmo</th><th>Dif.</th><th>Mejor media 3 v</th><th>Mejor media 5 v</th><th>Frente al resto</th><th>Regularidad</th><th>Lentas</th><th>Paradas</th><th>Perdido en paradas</th></tr></thead><tbody>
      ${E.map(e => `<tr class="${e === me ? 'me' : ''}"><td class="l">${e.pos ?? ''}</td><td class="l">${rivals.includes(e) ? `<span class="key" style="border-top-color:${colOf(e)}"></span>` : ''}${e === me ? '<b>' : ''}${c.esc(e.name)}${e === me ? '</b>' : ''}</td><td class="k">${c.esc(e.kart)}</td><td class="num">${e.laps.length}</td><td class="num ${e.rk.best === 1 ? 'purple' : ''}">${f3(e.best)}</td><td class="num">${f3(e.pace)}</td><td class="num ${e === me ? '' : cT(me.pace != null && e.pace != null ? me.pace - e.pace : null)}">${e === me || e.pace == null || me.pace == null ? '' : sg(e.pace - me.pace, 3)}</td><td class="num">${f3(e.b3)}</td><td class="num">${f3(e.b5)}</td><td class="num">${e.dField != null ? sg(e.dField) : '–'}</td><td class="num">${e.sd != null ? e.sd.toFixed(3).replace('.', ',') : '–'}</td><td class="num">${e.nInc || 0}</td><td class="num">${e.pits.length || ''}</td><td class="num">${e.pits.length ? e.pitLoss.toFixed(1).replace('.', ',') : ''}</td></tr>`).join('')}</tbody></table></div>`;

    // ---- aprendizajes: qué mantener, qué mejorar y cómo, y en qué le han ganado ----
    const LRN = me.pace != null ? learnings({ me, R, E, HA, LX, PE, h1, h2 }) : null;
    if (LRN) {
      const L = LRN;
      h += `<div class="card"><h3>🎓 Aprendizajes de ${nm}</h3><div class="lead">Lo que deja esta sesión para la próxima: qué mantener, qué mejorar y cómo, y en qué le han ganado. Los segundos son estimaciones de lo que perdió en cada apartado frente a la mediana de la parrilla (o frente a su propio ritmo); sirven para ordenar prioridades, no como cifra exacta.</div>
        ${root.AnaExport ? '<div class="row" style="margin-bottom:10px"><button class="btn" data-exp="aprende,ayuda">📤 Exportar este bloque</button><span class="mini">Se abre con «Aprendizajes» marcado.</span></div>' : ''}
        ${L.plan.length ? `<h4 style="margin:4px 0 6px">🎯 Plan para la próxima carrera</h4><ol class="plan">${L.plan.map(p => `<li><b>${p.title}</b>${p.gain != null ? ` <span class="mini">· vale unos ${secs(p.gain)} en una carrera como esta</span>` : ''}<br>${p.how}</li>`).join('')}</ol>${L.total > 0.5 ? `<div class="mini" style="margin-top:6px;white-space:normal">En total hay unos <b style="color:var(--text)">${secs(L.total)}</b> sobre la mesa sumando todos los apartados de «Qué mejorar».</div>` : ''}` : `<div class="note">No hay ningún apartado en el que ${nm} haya perdido tiempo claro frente a la parrilla en esta sesión. Lo que queda es subir el techo: mira «En qué le han ganado».</div>`}
        ${L.imp.length ? `<h4 style="margin:16px 0 6px">🔧 Qué mejorar y cómo</h4><div class="lrn">${L.imp.map(i => `<div><div class="lh"><span class="lt2">${i.ico} ${i.title}</span><span class="lg">≈ ${secs(i.gain)}</span></div><div class="lk">Qué pasó</div>${i.what}<div class="lk">Cómo mejorarlo</div>${i.how}</div>`).join('')}</div>` : ''}
        ${L.techo ? `<div class="note" style="margin-top:10px"><b>Techo de velocidad:</b> ${L.techo.txt}</div>` : ''}
        ${L.kart.length ? `<div class="note" style="margin-top:10px"><b>Lo que fue del kart y no del piloto:</b> ${L.kart.join(' ')}</div>` : ''}
        ${L.ahead.length ? `<h4 style="margin:16px 0 6px">🏁 Quién acabó por delante y cómo darle la vuelta</h4><div class="vs" style="margin-top:0">${L.ahead.map(a => `<div>${a.txt}</div>`).join('')}</div>` : ''}
        <h4 style="margin:16px 0 4px">🥊 En qué le han ganado</h4>
        ${L.beaten.length ? `<div class="scroll"><table><thead><tr><th class="l">Medida</th><th>${nm}</th><th class="l">El mejor</th><th>Su marca</th><th>Diferencia</th><th>Le superan</th><th class="l">Cómo cambiarlo</th></tr></thead><tbody>${L.beaten.map(b => `<tr><td class="l"><b>${b.label}</b></td><td class="num">${b.mine}</td><td class="l">${c.esc(b.best)}</td><td class="num">${b.bestV}</td><td class="num neg">${b.diff}</td><td class="num" title="${c.esc(b.names.join(', '))}">${b.n} de ${L.N - 1}</td><td class="wrapc" style="min-width:240px">${b.tip}</td></tr>`).join('')}</tbody></table></div>` : `<div class="mini">Nadie le superó en ninguna de las medidas.</div>`}
        ${L.won.length ? `<div class="mini" style="margin-top:6px;white-space:normal">Nadie le ganó en: ${L.won.join(', ').toLowerCase()}.</div>` : ''}
        ${L.str.length ? `<h4 style="margin:16px 0 6px">✅ Puntos fuertes: mantener</h4><div class="okl">${L.str.map(x => `<div><b>${x[0]}</b><br><span class="mini" style="white-space:normal">${x[1]}</span></div>`).join('')}</div>` : ''}
        ${glossary(['ritmo', 'ataque', 'confort', 'margen', 'lentas', 'paradas', 'regularidad', 'resto', 'distancia'], `De ${nm} se usan ${usedTxt(me)}.`)}
      </div>`;
    }

    // ---- el día, sesión a sesión ----
    const who1 = me.team ? null : me.name, DT = who1 ? A.dayTrend(all, who1, { cutPct: c.cutPct, canon: c.canon }) : [];
    if (DT.length >= 2) h += `<div class="card scroll"><h3>${c.esc(me.name)}, sesión a sesión</h3><div class="lead">Todas las sesiones de los días elegidos en las que aparece. «Frente a la mediana» compara su ritmo con el del participante mediano de cada sesión, para ver si va a más o a menos durante el día sin que influya la pista.</div>
      <table><thead><tr><th class="l">Sesión</th><th style="text-align:center">Kart</th><th>Pos</th><th>Vueltas</th><th>Vuelta rápida</th><th>A la mejor</th><th>Ritmo</th><th>Frente a la mediana</th><th>Regularidad</th></tr></thead><tbody>
      ${DT.map(d => `<tr class="click ${c.sid(d.s) === S.ses ? 'me' : ''}" data-s="${c.esc(c.sid(d.s))}"><td class="l">${c.daysOn.size > 1 ? c.fmtD(d.s.date) + ' ' : ''}${c.esc(d.s.time)} ${c.esc((d.s.title || '').slice(0, 30))}</td><td class="k" title="${c.keff[d.kart] != null ? 'Calidad en el ranking del día: ' + sg(c.keff[d.kart]) + ' s' : ''}">${c.esc(d.kart)}</td><td class="num">${d.pos ?? ''}<span class="mini">/${d.n}</span></td><td class="num">${d.laps}</td><td class="num">${f3(d.best)} <span class="mini">${ord(d.bestRk)}</span></td><td class="num">${sg(d.vsBest, 3)}</td><td class="num">${f3(d.pace)} <span class="mini">${ord(d.paceRk)}</span></td><td class="num ${cT(d.vsMed)}">${sg(d.vsMed)} s</td><td class="num">${d.sd != null ? '±' + secs(d.sd) : '–'}</td></tr>`).join('')}</tbody></table></div>`;

    el.innerHTML = h;
    bindTop();
    el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { S.edit = b.dataset.e; c.rerender(); });
    el.querySelectorAll('.yn[data-pit] button').forEach(b => b.onclick = () => { const k = +b.parentNode.dataset.pit, v = +b.dataset.c, own = mE[k] ? mE[k][0] : null; setMark(s, ed, k, own === v ? null : v); c.rerender(); });
    el.querySelectorAll('input[data-kn]').forEach(i => i.onchange = () => { setMark(s, ed, +i.dataset.kn, undefined, i.value.trim().slice(0, 4)); c.rerender(); });
    // exportar: una sola ventana para todo; cada botón la abre con su bloque ya marcado y ahí se puede cambiar
    const openExport = preset => {
      const hl = [];
      if (me.pace != null) hl.push(`${ord(me.rk.pace)} mejor ritmo de ${R.n}${me.dField != null ? `: ${secs(me.dField)} por vuelta ${me.dField < 0 ? 'más rápido' : 'más lento'} que la parrilla` : ''}.`);
      PE.map(peTxt).filter(Boolean).slice(0, 1).forEach(t => hl.push(t));
      if (h1 != null) hl.push(Math.abs(h2 - h1) < 0.08 ? 'Mismo nivel de principio a fin de la carrera.' : h2 < h1 ? `De menos a más: ${secs(h2 - h1)} por vuelta mejor en la segunda mitad.` : `De más a menos: ${secs(h2 - h1)} por vuelta peor en la segunda mitad.`);
      if (me.sd != null) hl.push(`${ord(me.rk.sd)} más regular: vueltas limpias en ±${secs(me.sd)}${me.nInc ? `, con ${me.nInc} vuelta${me.nInc > 1 ? 's' : ''} lenta${me.nInc > 1 ? 's' : ''}` : ' y ninguna vuelta lenta'}.`);
      root.AnaExport.open({ name: me.name, title: s.title || s.type || '', circuit: s.circuit || c.circuit || '', date: s.date.split('-').reverse().join('/'), dateIso: s.date, time: s.time || '', esc: c.esc, fmtT: c.fmtT, f3, sg, secs, ord, HELP,
        me: me.pace != null ? me : null, R, G, rivals, HA, cards: cardsD, story, notes: Object.assign({}, S.notes), kk, PE, highlights: hl, lapx: LX, learn: LRN, bx: S.bx && S.bx.events.length ? S.bx : null, f2fK, sk: SKX && SKX.duel ? SKX : null, skRows: SK_ROWS,
        used: `De ${me.name} se usan ${usedTxt(me)}. Para rachas, tandas y mejores medias cuentan sus ${A.lapUse(me).seq} vueltas en pista (limpias y lentas).` },
        { box: document.getElementById('kmbox'), show: () => { document.getElementById('kmodal').hidden = false; } }, preset);
    };
    el.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => openExport(b.dataset.exp ? b.dataset.exp.split(',') : null));
    el.querySelectorAll('#anSkScope button').forEach(b => b.onclick = () => { c.store.set('anaSkScope', b.dataset.v); c.rerender(); });
    el.querySelectorAll('[data-skvs]').forEach(b => b.onclick = () => { c.store.set('anaSkVs', b.dataset.skvs); c.rerender(); });
    el.querySelectorAll('#anF2F button').forEach(b => b.onclick = () => { c.store.set('anaF2Fk', +b.dataset.v); c.rerender(); });
    el.querySelectorAll('#anMin button').forEach(b => b.onclick = () => { c.store.set('anaMinLen', +b.dataset.v); c.rerender(); });
    el.querySelectorAll('#anMg button').forEach(b => b.onclick = () => { c.store.set('anaMargin', +b.dataset.v); c.rerender(); });
    el.querySelectorAll('#anArc button').forEach(b => b.onclick = () => { c.store.set('anaArc', +b.dataset.v); c.rerender(); });
    if (c.sortable) { c.sortable(el.querySelector('#anSkVs'), 'anSkVs'); c.sortable(el.querySelector('#anSkTl'), 'anSkTl'); c.sortable(el.querySelector('#anKarts'), 'anKarts'); c.sortable(el.querySelector('#anKDrv'), 'anKDrv'); c.sortable(el.querySelector('#anRuns'), 'anRuns'); c.sortable(el.querySelector('#anField'), 'anField'); c.sortable(el.querySelector('#anVs'), 'anVs'); }
    applyHelp(el);
    charts.forEach(drawChart);
    if (!rsz) { rsz = true; let t = null, w = root.innerWidth; root.addEventListener('resize', () => { if (root.innerWidth === w) return; w = root.innerWidth; clearTimeout(t); t = setTimeout(() => { if (host && host.offsetParent) charts.forEach(drawChart); }, 200); }); }
  }
  function bindDays(el) { el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => ctx.toggleDay(b.dataset.d)); }
  function bindSes(el) { el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.ses = b.dataset.s; S.edit = null; ctx.store.set('anaSes', S.ses); ctx.rerender(); }); }

  HELP._desc = DESC; HELP._seq = SEQ;
  root.AnaUI = { HELP, render, CSS, redraw: () => charts.forEach(drawChart) };
})(typeof window !== 'undefined' ? window : globalThis);
