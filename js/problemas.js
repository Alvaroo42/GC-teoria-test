/* Problemas del Tema 6 con corrección casilla a casilla (DDA, Bresenham, circunferencia y viewport) */
(function () {
  "use strict";

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fmt = v => { const r = Math.round(v * 1000) / 1000; return (Object.is(r, -0) ? 0 : r).toLocaleString("es-ES", { maximumFractionDigits: 3 }); };
  const sg = v => (v < 0 ? "− " + fmt(-v) : "+ " + fmt(v));
  // Lee «1,5», «−3», « 7/3 »… y devuelve un número (o NaN)
  function num(s) {
    s = String(s).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(",", ".");
    if (!s) return NaN;
    const m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) return Number(m[1]) / Number(m[2]);
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
  }
  // Redondeo al entero más cercano, con ,5 hacia arriba, hecho con enteros: round(a + k·d/N)
  const roundFrac = (a, k, d, N) => Math.floor((2 * (a * N + k * d) + N) / (2 * N));

  const TYPES = [
    { k: "dda", n: "DDA", d: "Línea con incrementos reales y redondeo" },
    { k: "bre", n: "Bresenham · línea", d: "Punto medio con 0 ≤ m ≤ 1" },
    { k: "cir", n: "Bresenham · circunferencia", d: "Primer octante, 1.ª o 2.ª diferencias" },
    { k: "vp", n: "Viewport", d: "De NDC a coordenadas de ventana" }
  ];

  // ——— Generadores: devuelven { enun, head, cols, rows, how } ———
  // Celda a rellenar: { c: { ans, type: "num" | "int" | "sel", opts } } · celda fija: { v: "texto" }
  let uid = 0;
  const cell = (ans, type = "int", opts) => ({ c: { id: "c" + uid++, ans, type, opts } });
  const fixed = v => ({ v: String(v) });

  function genDDA(o) {
    let x0, y0, x1, y1;
    if (o.preset) [x0, y0, x1, y1] = o.preset;
    else {
      const a = rnd(4, 8), b = rnd(1, a - 1);
      const steep = o.slope === "steep" || (o.slope === "any" && Math.random() < 0.5);
      let dx = steep ? b : a, dy = steep ? a : b;
      if (o.slope === "any") { if (Math.random() < 0.5) dy = -dy; if (Math.random() < 0.3) dx = -dx; }
      x0 = dx < 0 ? rnd(9, 16) : rnd(0, 10); y0 = dy < 0 ? rnd(9, 16) : rnd(0, 10);
      x1 = x0 + dx; y1 = y0 + dy;
    }
    const dx = x1 - x0, dy = y1 - y0, N = Math.max(Math.abs(dx), Math.abs(dy));
    const ix = dx / N, iy = dy / N;
    const head = [
      ["ΔX", cell(dx)], ["ΔY", cell(dy)], ["Pasos N = máx(|ΔX|, |ΔY|)", cell(N)],
      ["Incremento en x", cell(ix, "num")], ["Incremento en y", cell(iy, "num")]
    ];
    const rows = [];
    for (let k = 0; k <= N; k++) {
      const x = x0 + (k * dx) / N, y = y0 + (k * dy) / N;
      const px = roundFrac(x0, k, dx, N), py = roundFrac(y0, k, dy, N);
      if (k === 0) rows.push({ cells: [fixed(0), fixed(fmt(x)), fixed(fmt(y)), fixed(px), fixed(py)], why: "Punto inicial: se pinta tal cual." });
      else rows.push({ cells: [fixed(k), cell(x, "num"), cell(y, "num"), cell(px), cell(py)], why: `x = ${fmt(x0 + ((k - 1) * dx) / N)} ${sg(ix)} = ${fmt(x)} → ${px} · y = ${fmt(y0 + ((k - 1) * dy) / N)} ${sg(iy)} = ${fmt(y)} → ${py}` });
    }
    return {
      enun: `Rasteriza con el algoritmo <b>DDA</b> la línea que va de <b>(${x0}, ${y0})</b> a <b>(${x1}, ${y1})</b>. Escribe los valores reales de x e y en cada paso y el píxel que se pinta (redondeo al entero más cercano; con ,5, hacia arriba).`,
      head, cols: ["k", "x real", "y real", "píxel x", "píxel y"], rows,
      how: `<p><b>N = máx(|ΔX|, |ΔY|)</b> pasos; en cada paso x += ΔX/N e y += ΔY/N, de modo que uno de los dos incrementos vale ±1. Se pinta <code>(round(x), round(y))</code>, pero <b>los acumuladores siguen siendo reales</b>: no se redondea el valor que se arrastra.</p><p>Si |m| ≤ 1 el paso en x es ±1; si |m| > 1, el paso en y es ±1. Coste: una suma real y un redondeo por coordenada en cada paso.</p>`
    };
  }

  function genBre(o) {
    let x0, y0, x1, y1;
    if (o.preset) [x0, y0, x1, y1] = o.preset;
    else { const dx = rnd(6, 10), dy = rnd(1, dx - 1); x0 = rnd(0, 20); y0 = rnd(0, 20); x1 = x0 + dx; y1 = y0 + dy; }
    const dx = x1 - x0, dy = y1 - y0, dE = 2 * dy, dNE = 2 * (dy - dx);
    let d = 2 * dy - dx, x = x0, y = y0;
    const head = [["Δx", cell(dx)], ["Δy", cell(dy)], ["d₀ = 2Δy − Δx", cell(d)], ["ΔE = 2Δy", cell(dE)], ["ΔNE = 2(Δy − Δx)", cell(dNE)]];
    const rows = [];
    for (let k = 0; k < dx; k++) {
      const ne = d >= 0, nd = d + (ne ? dNE : dE);
      x++; if (ne) y++;
      rows.push({ cells: [fixed(k), cell(d), cell(ne ? "NE" : "E", "sel", ["E", "NE"]), cell(x), cell(y)], why: `d = ${d} ${ne ? "≥ 0 → NE" : "< 0 → E"} · siguiente d = ${d} ${sg(ne ? dNE : dE)} = ${nd}` });
      d = nd;
    }
    return {
      enun: `Rasteriza con el algoritmo de <b>Bresenham (punto medio)</b> la línea de <b>(${x0}, ${y0})</b> a <b>(${x1}, ${y1})</b>. El primer píxel, (${x0}, ${y0}), ya está pintado: para cada paso escribe la variable de decisión d<sub>k</sub>, la elección y el píxel que se pinta.`,
      head, cols: ["k", "dₖ", "elección", "x", "y"], rows,
      how: `<p>Con 0 ≤ m ≤ 1 se avanza siempre en x y se decide entre <b>E</b> (x+1, y) y <b>NE</b> (x+1, y+1) evaluando la recta en el punto medio M = (x+1, y+½).</p><p><b>d₀ = 2Δy − Δx</b>, <b>ΔE = 2Δy</b>, <b>ΔNE = 2(Δy − Δx)</b>. Si <b>d &lt; 0 → E</b> y d += ΔE; si <b>d ≥ 0 → NE</b> y d += ΔNE. Solo sumas, restas y comparaciones con enteros (se multiplica por 2 para quitar el ½).</p>`
    };
  }

  function genCir(o) {
    const R = o.preset ? o.preset[0] : rnd(5, 13);
    const second = o.diff === "2";
    let x = 0, y = R, d = 1 - R, dE = 3, dSE = 5 - 2 * R;
    const head = [["d₀ = 1 − R", cell(d)]];
    if (second) head.push(["ΔE₀ = 3", cell(dE)], ["ΔSE₀ = 5 − 2R", cell(dSE)]);
    const rows = [];
    let k = 0;
    while (y > x) {
      const se = d >= 0;
      const inc = se ? 2 * (x - y) + 5 : 2 * x + 3;
      const usedE = dE, usedSE = dSE;
      const nd = d + inc;
      const cs = [fixed(k), cell(d)];
      if (second) cs.push(cell(usedE), cell(usedSE)); else cs.push(cell(inc));
      x++; if (se) y--;
      cs.push(cell(se ? "SE" : "E", "sel", ["E", "SE"]), cell(x), cell(y));
      const whyInc = second
        ? `${se ? "SE: d += ΔSE" : "E: d += ΔE"} = ${d} ${sg(se ? usedSE : usedE)} = ${nd}; luego ΔE += 2 y ΔSE += ${se ? 4 : 2}`
        : `${se ? `SE: incremento 2(x − y) + 5 = 2(${x - 1} − ${y + 1}) + 5 = ${inc}` : `E: incremento 2x + 3 = 2·${x - 1} + 3 = ${inc}`} → d = ${nd}`;
      rows.push({ cells: cs, why: `d = ${d} ${se ? "≥ 0" : "< 0"} · ${whyInc}` });
      if (se) { dE += 2; dSE += 4; } else { dE += 2; dSE += 2; }
      d = nd; k++;
    }
    const cols = second ? ["k", "dₖ", "ΔEₖ", "ΔSEₖ", "elección", "x", "y"] : ["k", "dₖ", "incremento", "elección", "x", "y"];
    return {
      enun: `Rasteriza con <b>Bresenham para la circunferencia</b> (${second ? "2.ª diferencias" : "1.ª diferencias"}) el primer octante de la circunferencia de centro (0, 0) y <b>radio R = ${R}</b>. Se parte de (0, ${R}), que ya está pintado; sigue mientras y &gt; x. ${second ? "En ΔE y ΔSE escribe los valores que se usan en ese paso (antes de actualizarlos)." : "En «incremento» escribe lo que se suma a d en ese paso."}`,
      head, cols, rows,
      how: second
        ? `<p><b>d₀ = 1 − R</b>, <b>ΔE₀ = 3</b>, <b>ΔSE₀ = 5 − 2R</b>. Si <b>d &lt; 0 → E</b>: d += ΔE, x++, y luego ΔE += 2 y ΔSE += 2. Si <b>d ≥ 0 → SE</b>: d += ΔSE, x++, y−−, y luego ΔE += 2 y ΔSE += 4. Los incrementos ya no dependen de x ni de y.</p><p>Se recorre el octante de (0, R) hasta la diagonal y = x; los otros 7 octantes salen por simetría.</p>`
        : `<p><b>d₀ = 1 − R</b> (se redondea 5/4 − R porque R es entero). Si <b>d &lt; 0 → E</b>: d += <b>2x + 3</b> y x++. Si <b>d ≥ 0 → SE</b>: d += <b>2(x − y) + 5</b>, x++ e y−−. x e y son los del píxel actual, antes de avanzar.</p><p>Cuidado con el resumen de Wuolah: usa d = 3 − 2r, 4x + 6 y 4(x − y) + 10 (todo multiplicado por 2). En el examen, los valores de las diapositivas.</p>`
    };
  }

  function genVP(o) {
    let x0, y0, W, H, mn, mx, pts;
    if (o.preset) { [x0, y0, W, H, mn, mx] = o.preset; pts = [[-0.25, 0.5, -0.5], [1, -1, 1], [0, 0, 0]]; }
    else {
      x0 = pick([0, 50, 100, 200]); y0 = pick([0, 40, 50, 100]);
      [W, H] = pick([[640, 480], [800, 600], [1024, 768], [400, 300], [1280, 720]]);
      [mn, mx] = Math.random() < 0.7 ? [0, 1] : pick([[0.2, 0.8], [0, 0.5], [0.5, 1]]);
      const V = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
      pts = [0, 1, 2].map(() => [pick(V), pick(V), pick(V)]);
    }
    const head = [["W / 2", cell(W / 2, "num")], ["H / 2", cell(H / 2, "num")], ["(máxZ − mínZ) / 2", cell((mx - mn) / 2, "num")], ["(máxZ + mínZ) / 2", cell((mx + mn) / 2, "num")]];
    const rows = pts.map((p, i) => {
      const xw = x0 + (W / 2) * (p[0] + 1), yw = y0 + (H / 2) * (p[1] + 1), zw = ((mx - mn) / 2) * p[2] + (mx + mn) / 2;
      return { cells: [fixed("P" + (i + 1)), fixed(`(${p.map(fmt).join("; ")})`), cell(xw, "num"), cell(yw, "num"), cell(zw, "num")], why: `x = ${x0} + ${fmt(W / 2)}·(${fmt(p[0])} + 1) = ${fmt(xw)} · y = ${y0} + ${fmt(H / 2)}·(${fmt(p[1])} + 1) = ${fmt(yw)} · z = ${fmt((mx - mn) / 2)}·${fmt(p[2])} + ${fmt((mx + mn) / 2)} = ${fmt(zw)}` };
    });
    return {
      enun: `El viewport empieza en <b>(${x0}, ${y0})</b> y mide <b>${W} × ${H}</b> píxeles; el rango de profundidad es <b>[${fmt(mn)}, ${fmt(mx)}]</b>. Pasa a coordenadas de ventana los puntos en NDC de la tabla.`,
      head, cols: ["punto", "NDC (x; y; z)", "x ventana", "y ventana", "z ventana"], rows,
      how: `<p><b>x = x₀ + W/2 · (x_ndc + 1)</b> · <b>y = y₀ + H/2 · (y_ndc + 1)</b> · <b>z = (máxZ − mínZ)/2 · z_ndc + (máxZ + mínZ)/2</b>.</p><p>Las NDC van de −1 a 1 en los tres ejes: x_ndc = −1 cae en x₀ y x_ndc = 1 en x₀ + W. Con el rango por defecto [0, 1], z_ndc = −1 (plano cercano) da 0 y z_ndc = 1 (plano lejano) da 1.</p>`
    };
  }

  const GEN = { dda: genDDA, bre: genBre, cir: genCir, vp: genVP };
  const PRESETS = {
    dda: [["Diapositivas: (5, 4) → (12, 7)", [5, 4, 12, 7]], ["(3, 2) → (10, 6)", [3, 2, 10, 6]], ["|m| > 1: (1, 1) → (4, 8)", [1, 1, 4, 8]]],
    bre: [["Diapositivas: (20, 10) → (30, 18)", [20, 10, 30, 18]], ["(0, 0) → (8, 3)", [0, 0, 8, 3]], ["(2, 3) → (12, 9)", [2, 3, 12, 9]]],
    cir: [["Diapositivas: R = 10", [10]], ["R = 8", [8]], ["R = 6", [6]]],
    vp: [["(100, 50), 640 × 480, [0, 1]", [100, 50, 640, 480, 0, 1]]]
  };

  // ——— Estado de la pantalla ———
  let cur = null; // { type, opt, p, checked, counted, shown }
  const opts = { dda: { slope: "flat" }, bre: {}, cir: { diff: "1" }, vp: {} };
  let ctx = null;

  function newProblem(type, preset) {
    uid = 0;
    const o = Object.assign({}, opts[type], preset ? { preset } : {});
    cur = { type, p: GEN[type](o), checked: false, counted: false, shown: false };
  }

  function cellHTML(c, label) {
    const e = ctx.esc;
    if (c.type === "sel") return `<select class="pin sel" data-c="${c.id}" aria-label="${e(label)}"><option value="">—</option>${c.opts.map(x => `<option>${x}</option>`).join("")}</select>`;
    return `<input class="pin" data-c="${c.id}" inputmode="${c.type === "int" ? "numeric" : "decimal"}" autocomplete="off" spellcheck="false" aria-label="${e(label)}">`;
  }

  function render(main, c) {
    ctx = c;
    if (!cur) newProblem("dda");
    const e = c.esc, p = cur.p, st = c.state();
    const s = st[cur.type] || { n: 0, ok: 0 };
    const optRow = cur.type === "dda"
      ? `<div class="chips" role="radiogroup" aria-label="Pendiente">${[["flat", "|m| ≤ 1"], ["steep", "|m| > 1"], ["any", "Cualquiera, también negativas"]].map(([v, l]) => `<label class="chip"><input type="radio" name="po" value="${v}" ${opts.dda.slope === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>`
      : cur.type === "cir"
        ? `<div class="chips" role="radiogroup" aria-label="Diferencias">${[["1", "1.ª diferencias"], ["2", "2.ª diferencias"]].map(([v, l]) => `<label class="chip"><input type="radio" name="po" value="${v}" ${opts.cir.diff === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>`
        : "";
    main.innerHTML = `
      <div class="page-h"><h1>Problemas del Tema 6</h1><p>El problema del examen será casi seguro de rasterización. Elige el algoritmo, rellena la tabla paso a paso y corrige: cada casilla se pone en verde o en rojo. Se aceptan decimales con coma y fracciones como 3/7.</p></div>
      <div class="ptypes" role="tablist" aria-label="Tipo de problema">${TYPES.map(t => `<button type="button" role="tab" class="ptype" aria-selected="${cur.type === t.k}" data-t="${t.k}"><b>${e(t.n)}</b><span>${e(t.d)}</span><small>${st[t.k] && st[t.k].n ? `${st[t.k].ok} de ${st[t.k].n} bien` : "sin hacer"}</small></button>`).join("")}</div>
      <div class="pbar">
        ${optRow}
        <div class="row">
          <button class="btn" type="button" id="pnew">Nuevo problema</button>
          <label class="psel"><span class="sr">Ejemplos</span><select id="ppre"><option value="">Ejemplos resueltos…</option>${PRESETS[cur.type].map(([l], i) => `<option value="${i}">${e(l)}</option>`).join("")}</select></label>
        </div>
      </div>
      <article class="panel prob">
        <p class="penun">${p.enun}</p>
        <div class="phead">${p.head.map(([l, h]) => `<label class="ph"><span>${e(l)}</span>${cellHTML(h.c, l)}</label>`).join("")}</div>
        <div class="ptab-wrap"><table class="ptab ${cur.shown ? "shown" : ""}">
          <thead><tr>${p.cols.map(x => `<th scope="col">${e(x)}</th>`).join("")}<th scope="col" class="why-h">Cálculo</th></tr></thead>
          <tbody>${p.rows.map(r => `<tr>${r.cells.map((x, i) => x.c ? `<td>${cellHTML(x.c, p.cols[i] + " (fila " + r.cells[0].v + ")")}</td>` : `<td class="fx">${e(x.v)}</td>`).join("")}<td class="why">${e(r.why)}</td></tr>`).join("")}</tbody>
        </table></div>
        <div class="row pact">
          <button class="btn big" type="button" id="pchk">Corregir</button>
          <button class="btn ghost" type="button" id="psol">Ver solución</button>
          <button class="btn quiet" type="button" id="pclr">Borrar</button>
          <span class="pres" id="pres" aria-live="polite"></span>
        </div>
        <details class="how"><summary>Cómo se hace</summary>${p.how}</details>
      </article>
      <p class="muted small">Llevas ${s.n ? `${s.ok} de ${s.n} problemas de este tipo corregidos sin ningún fallo` : "0 problemas de este tipo"}. Un problema cuenta como bien si lo corriges entero sin fallos antes de ver la solución.</p>`;

    main.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { newProblem(b.dataset.t); render(main, c); });
    main.querySelectorAll("[name=po]").forEach(r => r.onchange = () => {
      if (cur.type === "dda") opts.dda.slope = r.value; else opts.cir.diff = r.value;
      newProblem(cur.type); render(main, c);
    });
    main.querySelector("#pnew").onclick = () => { newProblem(cur.type); render(main, c); main.querySelector(".pin").focus(); };
    main.querySelector("#ppre").onchange = ev => { const v = ev.target.value; if (v === "") return; newProblem(cur.type, PRESETS[cur.type][Number(v)][1]); render(main, c); };
    main.querySelector("#pchk").onclick = check;
    main.querySelector("#psol").onclick = showSolution;
    main.querySelector("#pclr").onclick = () => { main.querySelectorAll(".pin").forEach(i => { i.value = ""; i.classList.remove("ok", "ko", "sol"); }); main.querySelector("#pres").textContent = ""; };
    main.querySelectorAll(".pin").forEach(i => {
      i.addEventListener("input", () => i.classList.remove("ok", "ko"));
      i.addEventListener("keydown", ev => {
        if (ev.key !== "Enter") return;
        ev.preventDefault();
        const all = [...main.querySelectorAll(".pin")]; const n = all[all.indexOf(i) + 1];
        if (n) n.focus(); else check();
      });
    });

    function cells() {
      const out = [];
      p.head.forEach(([, h]) => out.push(h.c));
      p.rows.forEach(r => r.cells.forEach(x => { if (x.c) out.push(x.c); }));
      return out;
    }
    function isRight(cl, raw) {
      if (cl.type === "sel") return raw === cl.ans;
      const v = num(raw);
      if (Number.isNaN(v)) return false;
      return cl.type === "int" ? Math.abs(v - cl.ans) < 1e-9 : Math.abs(v - cl.ans) <= 0.011;
    }
    function check() {
      let ok = 0, ko = 0, empty = 0;
      cells().forEach(cl => {
        const el = main.querySelector(`[data-c="${cl.id}"]`);
        el.classList.remove("ok", "ko", "sol");
        if (!el.value.trim()) { empty++; return; }
        if (isRight(cl, el.value)) { ok++; el.classList.add("ok"); } else { ko++; el.classList.add("ko"); }
      });
      const total = ok + ko + empty;
      const msg = ko || empty
        ? `${ok} de ${total} casillas bien${ko ? `, ${ko} mal` : ""}${empty ? `, ${empty} vacías` : ""}.`
        : "Todo correcto.";
      main.querySelector("#pres").textContent = msg;
      const st2 = c.state();
      const rec = st2[cur.type] || (st2[cur.type] = { n: 0, ok: 0 });
      if (!cur.counted && !cur.shown && !empty) {
        cur.counted = true; rec.n++; if (!ko) rec.ok++;
        c.save();
      }
      const firstBad = main.querySelector(".pin.ko");
      if (firstBad) firstBad.focus();
    }
    function showSolution() {
      cur.shown = true;
      cells().forEach(cl => {
        const el = main.querySelector(`[data-c="${cl.id}"]`);
        if (el.value.trim() && isRight(cl, el.value)) { el.classList.remove("ko"); el.classList.add("ok"); return; }
        el.value = cl.type === "sel" ? cl.ans : fmt(cl.ans);
        el.classList.remove("ok", "ko"); el.classList.add("sol");
      });
      main.querySelector(".ptab").classList.add("shown");
      main.querySelector("#pres").textContent = "Solución a la vista: en azul, lo que faltaba o estaba mal. La columna «Cálculo» explica cada paso.";
    }
  }

  window.PROB = { render, _gen: GEN, _num: num };
})();
