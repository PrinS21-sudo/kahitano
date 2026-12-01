/* ------------------------------------------------------------------
   Interactive coding book: HTML, CSS, JavaScript, Python.
   Left page  = lesson (code, prediction, "lift the flag" answer)
   Right page = interactive 3D demo
   Bottom bar = previous / chapter tabs / next
------------------------------------------------------------------- */
const SPREADS = [
  {
    id: "html", short: "HTML", lang: "HTML", n: "01", ac: "#e0562b", ai: "#b83f1a",
    title: "Structure",
    sub: "HTML is the skeleton of a web page. Tags wrap your content and tell the browser what each piece is.",
    code: [
      ["h1", "<h1>Hello!</h1>"],
      ["p", "<p>I build small games.</p>"],
      ["im", '<img src="me.jpg">'],
      ["bt", "<button>Play</button>"]
    ],
    pred: {
      q: "You place an <h1> and then a <p>. Where does the paragraph appear?",
      a: "Under the heading. Browsers read tags from top to bottom, so each block stacks below the one before it."
    },
    fig: "Tap a tag to drop it onto the page."
  },
  {
    id: "css", short: "CSS", lang: "CSS", n: "02", ac: "#2f7de1", ai: "#1d5fbd",
    title: "Style",
    sub: "CSS decides how things look. A rule picks an element, then sets properties like color, shape and shadow.",
    code: [
      [null, ".card {"],
      ["color", "  background: #2f7de1;"],
      ["radius", "  border-radius: 24px;"],
      ["shadow", "  box-shadow: 0 12px 18px #0004;"],
      ["tilt", "  transform: rotate(-6deg);"],
      [null, "}"]
    ],
    pred: {
      q: "You add transform: rotate(-6deg). Which way does the card lean?",
      a: "To the left (counter-clockwise). Negative angles turn left, positive angles turn right."
    },
    fig: "Tap a property to restyle the card. Dashed box = original."
  },
  {
    id: "js", short: "JS", lang: "JavaScript", n: "03", ac: "#e8b923", ai: "#7d5f00",
    title: "Behavior",
    sub: "JavaScript makes a page react. A variable remembers something, and a function runs when the user acts.",
    code: [
      [null, "let count = 0;"],
      [null, "btn.onclick = function () {"],
      [null, "  count = count + 1;"],
      [null, "};"]
    ],
    pred: {
      q: "You press the button 3 times. What does count hold?",
      a: "3. Each press runs the function once, and the function adds 1 to count."
    },
    fig: "Push the button. Each click runs the function once."
  },
  {
    id: "py", short: "PY", lang: "Python", n: "04", ac: "#2f9e6f", ai: "#1f7a53",
    title: "Logic",
    sub: "Python reads like plain English. A loop repeats a block of code, and indentation shows what belongs inside.",
    code: [
      [null, "total = 0"],
      [null, "for i in range(3):"],
      [null, "    total = total + i"],
      [null, "    print(i)"]
    ],
    pred: {
      q: "What does this print, and what is total at the end?",
      a: "It prints 0, 1, 2 and total ends at 3. range(3) counts 0, 1, 2, and 0 + 1 + 2 = 3."
    },
    fig: "Variables are jars. Each line of code changes what is inside."
  }
];

/* Step-by-step trace for the Python demo (matches the code on the page). */
const PY = (() => {
  const t = [{ line: 0, total: null, i: null, out: [] }];
  let total = 0, out = [];
  t.push({ line: 1, total: 0, i: null, out: [] });
  for (let i = 0; i < 3; i++) {
    t.push({ line: 2, total, i, out: out.slice() });
    total += i;
    t.push({ line: 3, total, i, out: out.slice() });
    out = out.concat(i);
    t.push({ line: 4, total, i, out: out.slice() });
  }
  t.push({ line: 2, total, i: 2, out: out.slice(), done: true });
  return t;
})();

(function () {
  const stage = document.getElementById("pbStage");
  const book = document.getElementById("pbBook");
  if (!stage || !book) return;

  const W = 408, H = 360, SL = 6, SW = W / SL;
  const BEND = 6.5;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tiny syntax colouring for the code blocks ---------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const PATS = {
    html: [["t", /<\/?[a-zA-Z][a-zA-Z0-9]*|\/?>/y], ["a", /[a-z-]+(?==)/y], ["s", /"[^"]*"/y]],
    css: [["f", /[.#][\w-]+(?=\s*\{)/y], ["k", /[a-z-]+(?=\s*:)/y], ["s", /#[0-9a-fA-F]{3,8}\b/y], ["n", /-?\d+(?:\.\d+)?(?:px|deg|%|s|em|rem)?/y]],
    js: [["c", /\/\/.*/y], ["s", /(["'`])(?:(?!\1).)*\1/y], ["k", /\b(?:let|const|var|function|return|if|else|for|while)\b/y], ["f", /[A-Za-z_$][\w$.]*(?=\s*\()/y], ["n", /\b\d+\b/y]],
    py: [["c", /#.*/y], ["s", /(["'])(?:(?!\1).)*\1/y], ["k", /\b(?:for|in|if|elif|else|def|return|while|and|or|not|import)\b/y], ["f", /[A-Za-z_]\w*(?=\()/y], ["n", /\b\d+\b/y]]
  };
  function colorize(line, pats) {
    let out = "", i = 0;
    while (i < line.length) {
      let hit = null;
      for (const [cls, re] of pats) {
        re.lastIndex = i;
        const m = re.exec(line);
        if (m && m.index === i && m[0]) { hit = [cls, m[0]]; break; }
      }
      if (hit) { out += `<i class="${hit[0]}">${esc(hit[1])}</i>`; i += hit[1].length; }
      else { out += esc(line[i]); i++; }
    }
    return out;
  }

  /* ---------- page content ---------- */
  const flower = '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 18C16 10 10 8 7 11C4 14 6 20 14 22C7 24 5 30 8 33C11 36 17 33 20 26C23 33 29 36 32 33C35 30 33 24 26 22C34 20 36 14 33 11C30 8 24 10 20 18Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="20" cy="22" r="2.5" fill="currentColor"/></svg>';
  const flag = '<svg class="fl-svg" viewBox="0 0 30 38" aria-hidden="true"><path class="fl-pole" d="M7 36V3"/><g class="fl-cloth"><path d="M7 4h18l-5 6 5 6H7z"/></g><circle cx="7" cy="3" r="2.2"/></svg>';

  const textPage = (sp, idx) => {
    const lines = sp.code.map((c, i) =>
      `<span class="cl"${c[0] ? ` data-k="${c[0]}"` : ""} data-ln="${i + 1}"><b>${i + 1}</b>${colorize(c[1], PATS[sp.id])}</span>`).join("");
    return `<div class="pb-txt" data-pg="${sp.id}" data-flag="0" style="--ac:${sp.ac};--ai:${sp.ai}">
      <div class="tx-head" style="--i:0"><h3 class="tx-title">${sp.title}</h3><span class="tx-tag">${sp.n} · ${sp.lang}</span></div>
      <div class="tx-sub" style="--i:1">${esc(sp.sub)}</div>
      <div class="tx-code" style="--i:2">${lines}</div>
      <div class="tx-pred" style="--i:3">
        <div class="tx-q"><b>Predict</b>${esc(sp.pred.q)}</div>
        <div class="tx-flag" data-act="flag"><span class="fl-wrap">${flag}</span><span class="tx-ph">Lift the flag to see the answer</span><span class="tx-ans">${esc(sp.pred.a)}</span></div>
      </div>
    </div>`;
  };

  const chip = (k, label) => `<span class="chip" data-act="tog" data-k="${k}">${esc(label)}</span>`;
  const tube = name => `<div class="tb" data-var="${name}"><div class="tube"><i class="lq"></i><b class="val">–</b></div><span class="tb-n">${name}</span></div>`;

  const ART = {
    html: () => `
      <div class="a3d"><div class="pl win">
        <div class="wb"><i></i><i></i><i></i><span></span></div>
        <div class="gh h1" data-act="tog" data-k="h1"></div>
        <div class="rl h1" data-act="tog" data-k="h1">Hello!</div>
        <div class="gh p" data-act="tog" data-k="p"></div>
        <div class="rl p" data-act="tog" data-k="p"><i></i><i></i><i></i></div>
        <div class="gh im" data-act="tog" data-k="im"></div>
        <div class="rl im" data-act="tog" data-k="im"><svg viewBox="0 0 112 58" preserveAspectRatio="none" aria-hidden="true"><circle class="sun" cx="88" cy="15" r="8"/><path d="M0 58L32 22l20 22 14-14 46 28z"/></svg></div>
        <div class="gh bt" data-act="tog" data-k="bt"></div>
        <div class="rl bt" data-act="tog" data-k="bt">Play</div>
      </div></div>
      <div class="chips">${chip("h1", "<h1>")}${chip("p", "<p>")}${chip("im", "<img>")}${chip("bt", "<button>")}</div>`,
    css: () => `
      <div class="a3d"><div class="pl sheet">
        <div class="gh cd"></div>
        <div class="sd"></div>
        <div class="cd"><i class="av"></i><i class="b1"></i><i class="b2"></i></div>
      </div></div>
      <div class="chips">${chip("color", "background")}${chip("radius", "border-radius")}${chip("shadow", "box-shadow")}${chip("tilt", "transform")}</div>`,
    js: () => `
      <div class="lamps">${'<i class="lamp"></i>'.repeat(5)}</div>
      <div class="lamp-cap">one lamp lights per click</div>
      <div class="bb" data-act="js-click"><i class="cap"><span>PUSH</span></i><i class="base"></i></div>
      <div class="cons"><span class="pr">&gt;</span> count = <b data-bind="count">0</b></div>
      <div class="chips"><span class="chip" data-act="js-reset">reset</span></div>`,
    py: () => `
      <div class="tubes">${tube("total")}${tube("i")}</div>
      <div class="cons term"><div class="tm-bar"><i></i><i></i><i></i><span>output</span></div><div class="tm-out"></div></div>
      <div class="stat" data-bind="stat">press the button to run line 1</div>
      <div class="chips"><span class="chip go" data-act="py-step">Run first line →</span><span class="chip" data-act="py-reset">reset</span></div>`
  };

  const artPage = (sp, idx) => `<div class="pb-art a-${sp.id}" data-pg="${sp.id}" data-on="" style="--ac:${sp.ac};--ai:${sp.ai}">
      ${ART[sp.id]()}
      <div class="ar-fig"><b>Fig. ${idx + 1}</b>${esc(sp.fig)}</div>
    </div>`;

  const left = (sp, k) => textPage(sp, k);
  const right = (sp, k) => artPage(sp, k);
  const cover = `<div class="pb-cover"><span>${flower}PRINS<small>HTML · CSS · JS · PYTHON</small></span><i class="c-shine"></i></div>`;

  const lights = '<i class="pb-sh"></i><i class="pb-sp"></i>';
  const flat = (front, back) =>
    `<div class="pb-ff" data-side="f"><div class="pb-pg">${front}</div><i class="pb-gut"></i>${lights}</div>` +
    (back ? `<div class="pb-fb" data-side="b"><div class="pb-pg">${back}</div><i class="pb-gut"></i>${lights}</div>` : "");
  function chain(front, back) {
    let inner = "";
    for (let k = SL - 1; k >= 0; k--) {
      const f = front ? `<div class="pb-part pb-f"><div class="pb-pg" style="left:${-k * SW}px">${front}</div><i class="pb-gut"></i>${lights}</div>` : "";
      const b = back ? `<div class="pb-part pb-b"><div class="pb-pg" style="left:${-(W - (k + 1) * SW)}px">${back}</div><i class="pb-gut"></i>${lights}</div>` : "";
      inner = `<div class="pb-sl" data-k="${k}">${f}${b}${inner}</div>`;
    }
    return inner;
  }

  const n = SPREADS.length;
  const N = n + 1;
  const leaves = [], flatEl = [], flatOv = [], slices = [], chainOv = [], chainParts = [], casts = [];

  book.insertAdjacentHTML("beforeend", '<div class="pb-shadow l"></div><div class="pb-slab l"></div><div class="pb-slab r"></div>');
  const shadowL = book.querySelector(".pb-shadow.l"), slabL = book.querySelector(".pb-slab.l");
  const ov = el => (el ? { sh: el.querySelector(".pb-sh"), sp: el.querySelector(".pb-sp") } : null);

  for (let i = 0; i < N; i++) {
    const el = document.createElement("div");
    el.className = "pb-leaf";
    const front = i === 0 ? cover : right(SPREADS[i - 1], i - 1);
    const back = i < n ? left(SPREADS[i], i) : "";
    el.innerHTML = flat(front, back) + chain(front, back);
    book.appendChild(el);
    leaves.push(el);
    const ff = el.querySelector(".pb-ff"), fb = el.querySelector(".pb-fb");
    flatEl.push({ f: ff, b: fb });
    flatOv.push({ f: ov(ff), b: ov(fb) });
    const sl = [...el.querySelectorAll(".pb-sl")];
    slices.push(sl);
    chainOv.push(sl.map(s => ({ f: ov(s.querySelector(":scope>.pb-f")), b: ov(s.querySelector(":scope>.pb-b")) })));
    chainParts.push({ f: [...el.querySelectorAll(".pb-f")], b: [...el.querySelectorAll(".pb-b")] });
    const c = document.createElement("div");
    c.className = "pb-cast";
    book.appendChild(c);
    casts.push(c);
  }

  const table = stage.querySelector(".pb-table"), desk = stage.querySelector(".pb-desk");
  const pool = document.createElement("div"); pool.className = "pb-pool";
  if (desk) desk.insertAdjacentElement("afterend", pool);
  const glare = document.createElement("div"); glare.className = "pb-glare";
  stage.appendChild(glare);

  /* screen-reader copy of every chapter (the book itself is decorative) */
  const fitEl = stage.querySelector(".pb-fit");
  if (fitEl) fitEl.setAttribute("aria-hidden", "true");
  stage.insertAdjacentHTML("afterend", '<div class="pb-sr">' + SPREADS.map(sp =>
    `<h3>${sp.lang}: ${sp.title}</h3><p>${esc(sp.sub)}</p><pre>${esc(sp.code.map(c => c[1]).join("\n"))}</pre><p>Predict: ${esc(sp.pred.q)}</p><p>Answer: ${esc(sp.pred.a)}</p>`).join("") + "</div>");

  /* ---------- chapter bar (like the textbook in the reference) ---------- */
  stage.insertAdjacentHTML("beforeend", `<div class="pb-bar" role="group" aria-label="Book chapters">
    <button class="pb-bb" type="button" data-bar="prev" aria-label="Previous chapter"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="pb-tabs">${SPREADS.map((sp, j) => `<button class="pb-tab" type="button" data-bar="${j + 1}" aria-label="Chapter ${j + 1}: ${sp.lang}">${sp.short}</button>`).join("")}</div>
    <button class="pb-bb" type="button" data-bar="next" aria-label="Open the book"><svg class="i-next" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg><svg class="i-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>`);
  const bar = stage.querySelector(".pb-bar");
  const prevBtn = bar.querySelector('[data-bar="prev"]'), nextBtn = bar.querySelector('[data-bar="next"]');
  const tabs = [...bar.querySelectorAll(".pb-tab")];

  /* ---------- demo state (shared by every copy of a page) ---------- */
  const S = { html: new Set(), css: new Set(), js: 0, py: 0, flag: { html: 0, css: 0, js: 0, py: 0 } };
  const qa = id => book.querySelectorAll(`[data-pg="${id}"]`);
  const restart = (el, cls, off) => {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    if (off) setTimeout(() => el.classList.remove(cls), off);
  };

  function renderSet(id) {
    const set = S[id], val = [...set].join(" ");
    qa(id).forEach(r => {
      r.dataset.on = val;
      r.querySelectorAll("[data-k]").forEach(el => el.classList.toggle("on", set.has(el.dataset.k)));
    });
  }
  function renderFlag(id) {
    qa(id).forEach(r => { r.dataset.flag = S.flag[id] ? "1" : "0"; });
  }
  function renderJS(pulse) {
    const c = S.js;
    qa("js").forEach(r => {
      r.querySelectorAll("[data-bind=count]").forEach(b => { b.textContent = c; });
      r.querySelectorAll(".lamp").forEach((l, i) => l.classList.toggle("lit", i < c));
      if (pulse) {
        const ln = r.querySelector('.cl[data-ln="3"]'); if (ln) restart(ln, "pulse");
        const bb = r.querySelector(".bb"); if (bb) restart(bb, "press", 170);
      }
    });
  }
  const pyCode = SPREADS[3].code.map(c => c[1].trim());
  function renderPY() {
    const t = PY[S.py], last = S.py === PY.length - 1;
    const stat = t.done ? "range(3) is used up, so the loop ends"
      : t.line ? `line ${t.line}:  ${pyCode[t.line - 1]}` : "press the button to run line 1";
    const label = last ? "Run again ↺" : S.py === 0 ? "Run first line →" : "Run next line →";
    qa("py").forEach(r => {
      r.querySelectorAll(".cl[data-ln]").forEach(l => l.classList.toggle("cur", +l.dataset.ln === t.line));
      r.querySelectorAll(".tb").forEach(tb => {
        const v = t[tb.dataset.var];
        tb.querySelector(".val").textContent = v == null ? "–" : v;
        tb.querySelector(".lq").style.setProperty("--lv", v == null ? 0 : Math.min(1, v / 3));
      });
      const out = r.querySelector(".tm-out");
      if (out) out.innerHTML = t.out.map(o => `<div>${o}</div>`).join("") + (last ? '<div class="dim">done</div>' : "");
      const st = r.querySelector("[data-bind=stat]"); if (st) st.textContent = stat;
      const go = r.querySelector(".chip.go"); if (go) go.textContent = label;
    });
  }

  function cycle(id, keys) {
    const set = S[id], next = keys.find(k => !set.has(k));
    if (next) set.add(next); else set.clear();
    renderSet(id);
  }
  function act(kind, id, el) {
    if (kind === "tog") { const set = S[id], k = el.dataset.k; if (set.has(k)) set.delete(k); else set.add(k); renderSet(id); }
    else if (kind === "flag") { S.flag[id] = S.flag[id] ? 0 : 1; renderFlag(id); }
    else if (kind === "js-click") { S.js++; renderJS(true); }
    else if (kind === "js-reset") { S.js = 0; renderJS(false); }
    else if (kind === "py-step") { S.py = S.py >= PY.length - 1 ? 0 : S.py + 1; renderPY(); }
    else if (kind === "py-reset") { S.py = 0; renderPY(); }
  }
  /* capture phase: demo clicks must not turn the page */
  book.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("[data-act]");
    if (!a) return;
    e.stopPropagation();
    const root = a.closest("[data-pg]");
    if (root) act(a.dataset.act, root.dataset.pg, a);
  }, true);

  ["html", "css"].forEach(renderSet);
  Object.keys(S.flag).forEach(renderFlag);
  renderJS(false); renderPY();

  /* ---------- 3D engine (page turning, lighting, shadows) ---------- */
  let s = 0;
  const st = leaves.map(() => ({ a: 0, cur: 0, tw: null, pa: NaN, pb: NaN, pz: NaN, fly: false }));
  const hov = leaves.map(() => null), aut = leaves.map(() => null), autoT = [];
  const tar = { lx: 0, ly: 0, tx: 0, ty: 0, gx: 50, gy: 40 };
  const cur = { lx: 0, ly: 0, tx: 0, ty: 0, gx: 50, gy: 40 };
  let raf = 0, last = 0, needIntro = false, closingAll = false;

  const ease = p => (p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2);
  const restZ = (i, flipped) => (flipped ? i + 1 : N - i) * 3;
  const RAD = Math.PI / 180;

  function lightOf(front, deg) {
    const p = deg * RAD, sn = Math.sin(p), cs = Math.cos(p);
    const il = front ? -0.5 * sn + 0.85 * cs : 0.5 * sn - 0.85 * cs;
    const r = front ? (-0.27 * sn + 0.9 * cs) / 0.94 : (0.27 * sn - 0.9 * cs) / 0.94;
    const r2 = r * r, r4 = r2 * r2, r8 = r4 * r4, r16 = r8 * r8;
    return [Math.min(0.6, Math.max(0, 0.85 - il) * 0.85), 0.3 * r16 * r16];
  }
  function paint(o, front, l0, l1) {
    if (!o) return;
    const d = front ? "90deg" : "270deg";
    o.sh.style.background = `linear-gradient(${d},rgba(0,0,0,${l0[0].toFixed(3)}),rgba(0,0,0,${l1[0].toFixed(3)}))`;
    o.sp.style.background = `linear-gradient(${d},rgba(255,255,255,${l0[1].toFixed(3)}),rgba(255,255,255,${l1[1].toFixed(3)}))`;
  }
  function lightFlat(i, a) {
    const front = Math.cos(a * RAD) >= 0, l = lightOf(front, a);
    paint(flatOv[i][front ? "f" : "b"], front, l, l);
  }
  function lightChain(i, a, b) {
    for (let k = 0; k < SL; k++) {
      const front = Math.cos((a + k * b) * RAD) >= 0;
      paint(chainOv[i][k][front ? "f" : "b"], front, lightOf(front, a + (k - 0.5) * b), lightOf(front, a + (k + 0.5) * b));
    }
  }

  /* "hot" = the page being looked at; "intro" = the short entrance animation after a turn */
  function paintHot(i) {
    ["f", "b"].forEach(sd => {
      const el = flatEl[i][sd];
      if (!el) return;
      el.classList.toggle("hot", hov[i] === sd || aut[i] === sd);
      el.classList.toggle("intro", aut[i] === sd);
    });
  }
  function clearHot() {
    leaves.forEach((_, i) => { hov[i] = null; aut[i] = null; clearTimeout(autoT[i]); paintHot(i); });
  }
  function introduce() {
    if (reduce) return;
    const vis = s === 0 ? [[0, "f"]] : [[s - 1, "b"], [s, "f"]];
    vis.forEach(([i, sd]) => {
      aut[i] = sd; paintHot(i);
      clearTimeout(autoT[i]);
      autoT[i] = setTimeout(() => { aut[i] = null; paintHot(i); }, 2600);
    });
  }

  function apply(i, a, b, z, fly) {
    const L = st[i], el = leaves[i];
    if (fly !== L.fly) {
      L.fly = fly;
      el.classList.toggle("fl", fly);
      L.pa = NaN; L.pb = NaN;
      if (!fly) {
        slices[i].forEach((sl, k) => { if (k) sl.style.transform = ""; });
        chainParts[i].f.concat(chainParts[i].b).forEach(p => p.classList.remove("hold"));
      }
    }
    const first = isNaN(L.pa);
    const da = Math.abs(a - L.pa), db = Math.abs(b - L.pb);
    if (first || da > 0.004 || Math.abs(z - L.pz) > 0.01) {
      el.style.transform = `translate3d(0,0,${z.toFixed(2)}px) rotateY(${a.toFixed(3)}deg)`;
      L.pz = z;
    }
    if (first || da > 0.004 || db > 0.004) {
      if (fly) {
        if (first || db > 0.004) {
          const t = `rotateY(${b.toFixed(3)}deg)`;
          for (let k = 1; k < SL; k++) slices[i][k].style.transform = t;
        }
        lightChain(i, a, b);
      } else lightFlat(i, a);
      L.pa = a; L.pb = b;
    }
  }

  function castShadow(i, a, b, amt) {
    const c = casts[i];
    if (amt < 0.01) { if (c.on) { c.style.opacity = 0; c.on = false; } return; }
    let x = 0, h = 0;
    for (let k = 0; k < SL; k++) {
      const th = (a + k * b) * RAD;
      x += SW * Math.cos(th); h += -SW * Math.sin(th);
    }
    h = Math.max(0, h);
    const dx = h * 0.5, dy = h * 0.22;
    const lo = Math.min(0, x) + dx, hi = Math.max(0, x) + dx;
    c.style.transform = `translate3d(${lo.toFixed(1)}px,${dy.toFixed(1)}px,-1px) scaleX(${(Math.max(6, hi - lo) / W).toFixed(3)})`;
    c.style.opacity = (Math.min(0.55, h / 90 * 0.9) * Math.min(1, amt)).toFixed(3);
    c.on = true;
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    const k = 1 - Math.exp(-dt * 7);
    let busy = false, anyTween = false;

    let moved = false;
    for (const key in cur) {
      const d = tar[key] - cur[key];
      if (Math.abs(d) > 0.004) { cur[key] += d * k; moved = true; }
    }
    if (moved) {
      busy = true;
      if (table) table.style.transform = `rotateX(${(52 + cur.ty).toFixed(3)}deg) rotateZ(${cur.tx.toFixed(3)}deg)`;
      pool.style.transform = `translate3d(${(cur.lx * 18).toFixed(1)}px,${(cur.ly * 14).toFixed(1)}px,-1.9px)`;
      glare.style.transform = `translate3d(${(cur.gx / 100 * stage.clientWidth).toFixed(1)}px,${(cur.gy / 100 * stage.clientHeight).toFixed(1)}px,0)`;
    }

    leaves.forEach((el, i) => {
      const L = st[i];
      let tw = L.tw, a = L.a, bend = 0, flying = false;
      let z = restZ(i, L.a <= -90);
      if (tw) {
        const p = (now - tw.t0 - tw.delay) / tw.dur;
        if (p >= 1) { L.a = a = tw.to; L.tw = tw = null; z = restZ(i, a <= -90); }
        else {
          busy = anyTween = true;
          const zf = restZ(i, tw.from <= -90), zt = restZ(i, tw.to <= -90);
          z = zf; a = tw.from;
          if (p > 0) {
            flying = true;
            const e = ease(p);
            a = tw.from + (tw.to - tw.from) * e;
            bend = -Math.sign(tw.to - tw.from) * BEND * Math.sin(Math.PI * e);
            z = zf + (zt - zf) * e;
          }
        }
      }
      L.cur = a;
      apply(i, a, bend, z, flying);
      castShadow(i, a, bend, flying ? 1 : 0);
    });

    if (!anyTween && needIntro) { needIntro = false; introduce(); }
    if (busy || needIntro) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- navigation ---------- */
  const hint = document.getElementById("pbHint");

  function syncBar() {
    prevBtn.disabled = s === 0;
    nextBtn.classList.toggle("is-close", s === n);
    nextBtn.setAttribute("aria-label", s === 0 ? "Open the book" : s === n ? "Close the book" : "Next chapter");
    tabs.forEach((t, j) => {
      const on = s === j + 1;
      t.classList.toggle("on", on);
      if (on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
    });
  }

  function ui(opening, closing) {
    book.classList.toggle("open", s > 0);
    const show = s > 0 ? 1 : 0;
    if (opening) slabL.style.transition = shadowL.style.transition = "opacity .35s ease .85s";
    else if (closing) slabL.style.transition = shadowL.style.transition = `opacity .2s ease ${s === 0 && closingAll ? 0.85 : 0.55}s`;
    slabL.style.opacity = shadowL.style.opacity = show;
    if (hint) hint.textContent = s
      ? `Chapter ${s} of ${n}: ${SPREADS[s - 1].lang}. Try the demo, then lift the flag to check your prediction.`
      : "Click the book to open it.";
    syncBar();
    /* only the two visible pages take pointer events (stacked pages underneath must not) */
    flatEl.forEach((o, i) => {
      if (o.f) o.f.classList.toggle("live", i === s);
      if (o.b) o.b.classList.toggle("live", i === s - 1);
    });
  }

  /* jump to any spread; several pages flip one after another */
  function setTo(ns) {
    const prev = s;
    if (ns === prev) return;
    s = ns;
    const closing = ns === 0 && prev > 1;
    const fwd = ns > prev;
    const now = performance.now();
    leaves.forEach((el, i) => {
      const want = i < s ? -180 : 0, L = st[i];
      const target = L.tw ? L.tw.to : L.a;
      if (target === want) return;
      const sd = hov[i] || aut[i];
      if (sd) chainParts[i][sd].forEach(p => p.classList.add("hold"));
      const delay = closing ? (N - 2 - i) * 110 : Math.abs(fwd ? i - prev : prev - 1 - i) * 140;
      L.tw = { from: L.cur, to: want, t0: now, delay: reduce ? 0 : delay, dur: reduce ? 1 : closing ? 1050 : 1300 };
    });
    clearHot();
    needIntro = true;
    closingAll = closing;
    ui(prev === 0, ns === 0); kick();
  }
  const go = d => setTo(d > 0 ? (s === n ? 0 : s + 1) : Math.max(0, s - 1));

  bar.addEventListener("click", e => {
    const b = e.target.closest("[data-bar]");
    if (!b || b.disabled) return;
    const v = b.dataset.bar;
    if (v === "prev") go(-1);
    else if (v === "next") go(1);
    else setTo(+v);
  });

  /* cover opens the book; once open, turn pages by clicking the outer edge of a page */
  leaves.forEach((el, i) => {
    el.addEventListener("click", e => {
      if (e.target.closest("a")) return;
      if (s === 0) { if (i === 0) go(1); return; }
      const face = e.target.closest(".pb-ff,.pb-fb");
      if (!face) return;
      const r = face.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width;
      if (i < s) { if (fx < 0.2) go(-1); }
      else if (fx > 0.8) go(1);
    });
    el.addEventListener("pointerover", e => {
      const face = e.target.closest && e.target.closest(".pb-ff,.pb-fb");
      if (!face || st[i].tw || reduce) return;
      const sd = face.dataset.side;
      if (!((sd === "f" && i === s) || (sd === "b" && i === s - 1))) return;
      if (hov[i] !== sd) { hov[i] = sd; paintHot(i); }
    });
    el.addEventListener("pointerleave", () => {
      if (hov[i] === null) return;
      hov[i] = null; paintHot(i);
    });
  });

  const KEYS = { html: ["h1", "p", "im", "bt"], css: ["color", "radius", "shadow", "tilt"] };
  stage.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.target === stage && (e.key === "Enter" || e.key.toLowerCase() === "f")) {
      e.preventDefault();
      if (s === 0) { go(1); return; }
      const id = SPREADS[s - 1].id;
      if (e.key.toLowerCase() === "f") act("flag", id);
      else if (KEYS[id]) cycle(id, KEYS[id]);
      else act(id === "js" ? "js-click" : "py-step", id);
    }
  });

  if (!reduce) {
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      tar.lx = nx * 10; tar.ly = ny * 8;
      tar.tx = nx * 3; tar.ty = -ny * 2.2;
      tar.gx = (nx + 0.5) * 100; tar.gy = (ny + 0.5) * 100;
      kick();
    });
    stage.addEventListener("pointerleave", () => {
      tar.lx = tar.ly = tar.tx = tar.ty = 0; tar.gx = 50; tar.gy = 40; kick();
    });
  }
  glare.style.transform = `translate3d(${stage.clientWidth * 0.5}px,${stage.clientHeight * 0.4}px,0)`;

  function fit() {
    const k = Math.min(stage.clientWidth / (W * 2 * 1.19), stage.clientHeight / (H * 2.03)) * 1.1;
    stage.style.setProperty("--s", k.toFixed(3));
    stage.style.setProperty("--fz", Math.min(1.12, Math.max(1, 0.55 / k)).toFixed(2));
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  else addEventListener("resize", fit);
  fit();

  leaves.forEach((el, i) => apply(i, 0, 0, restZ(i, false), false));
  ui();
})();