/* ------------------------------------------------------------------
   Interactive coding book: HTML, CSS, JavaScript, Python.
   Left page  = lesson (code, prediction, "lift the flag" answer)
   Right page = interactive 3D demo
   Bottom bar = previous / chapter tabs / next (swipe and arrow keys too)
   Narrow screens show one page at a time (Lesson / Try it)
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
    /* lines that drive the demo can be tapped, just like the chips */
    const lines = sp.code.map((c, i) =>
      `<span class="cl"${c[0] ? ` data-k="${c[0]}" data-act="tog"` : ""} data-ln="${i + 1}"><b>${i + 1}</b>${colorize(c[1], PATS[sp.id])}</span>`).join("");
    return `<div class="pb-txt" data-pg="${sp.id}" data-flag="0" style="--ac:${sp.ac};--ai:${sp.ai}">
      <div class="tx-head" style="--i:0"><h3 class="tx-title">${sp.title}</h3><span class="tx-tag">${sp.n} · ${sp.lang}</span></div>
      <div class="tx-sub" style="--i:1">${esc(sp.sub)}</div>
      <div class="tx-code" style="--i:2">${lines}</div>
      <div class="tx-pred" style="--i:3">
        <div class="tx-q"><b>Predict</b>${esc(sp.pred.q)}</div>
        <button type="button" class="tx-flag" data-act="flag" aria-expanded="false"><span class="fl-wrap">${flag}</span><span class="tx-ph">Lift the flag to see the answer</span><span class="tx-ans">${esc(sp.pred.a)}</span></button>
      </div>
    </div>`;
  };

  const chip = (k, label) => `<button type="button" class="chip" data-act="tog" data-k="${k}" aria-pressed="false">${esc(label)}</button>`;
  const tube = name => `<div class="tb empty" data-var="${name}"><div class="tube"><i class="lq"></i><b class="val">–</b></div><span class="tb-n">${name}</span></div>`;

  /* gear outline for the JavaScript demo */
  const GEAR = (() => {
    const T = 10, R1 = 29, R2 = 37, step = Math.PI * 2 / T;
    const P = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    let d = "";
    for (let i = 0; i < T; i++) {
      const a = i * step;
      d += (i ? "L" : "M") + P(R1, a - step * .3) + "L" + P(R2, a - step * .17) + "L" + P(R2, a + step * .17) + "L" + P(R1, a + step * .3);
    }
    return d + "Z";
  })();
  const sparks = [-70, -42, -14, 14, 42, 70].map(a => `<i class="spk" style="--a:${a}deg"></i>`).join("");
  const digits = k => Array.from({ length: k }, (_, j) => `<b>${j % 10}</b>`).join("");

  const ART = {
    html: () => `
      <div class="hd">
        <div class="hd-win">
          <div class="hd-bar"><i></i><i></i><i></i><span class="hd-url">index.html</span></div>
          <div class="hd-scan"></div>
          <div class="hd-gh g-h1" data-act="tog" data-k="h1"></div>
          <div class="hd-el e-h1" data-act="tog" data-k="h1" data-tag="&lt;h1&gt;">Hello!</div>
          <div class="hd-gh g-p" data-act="tog" data-k="p"></div>
          <div class="hd-el e-p" data-act="tog" data-k="p" data-tag="&lt;p&gt;"><i></i><i></i><i></i></div>
          <div class="hd-gh g-im" data-act="tog" data-k="im"></div>
          <div class="hd-el e-im" data-act="tog" data-k="im" data-tag="&lt;img&gt;"><svg viewBox="0 0 112 58" preserveAspectRatio="none" aria-hidden="true"><circle class="sun" cx="88" cy="15" r="8"/><path d="M0 58L32 22l20 22 14-14 46 28z"/></svg></div>
          <div class="hd-gh g-bt" data-act="tog" data-k="bt"></div>
          <div class="hd-el e-bt" data-act="tog" data-k="bt" data-tag="&lt;button&gt;">Play</div>
        </div>
        <div class="hd-tree" style="--i:3">
          <h4>DOM tree</h4>
          <span class="tr root">body</span>
          <span class="tr" data-k="h1">&lt;h1&gt;</span>
          <span class="tr" data-k="p">&lt;p&gt;</span>
          <span class="tr" data-k="im">&lt;img&gt;</span>
          <span class="tr last" data-k="bt">&lt;button&gt;</span>
        </div>
      </div>
      <div class="chips">${chip("h1", "<h1>")}${chip("p", "<p>")}${chip("im", "<img>")}${chip("bt", "<button>")}</div>`,
    css: () => `
      <div class="cd">
        <div class="cd-dev" style="--i:0">
          <button type="button" class="dv" data-act="tog" data-k="color" aria-pressed="false"><b>background</b><span><i>initial</i><i>#2f7de1</i></span></button>
          <button type="button" class="dv" data-act="tog" data-k="radius" aria-pressed="false"><b>border-radius</b><span><i>0</i><i>24px</i></span></button>
          <button type="button" class="dv" data-act="tog" data-k="shadow" aria-pressed="false"><b>box-shadow</b><span><i>none</i><i>0 12px 18px</i></span></button>
          <button type="button" class="dv" data-act="tog" data-k="tilt" aria-pressed="false"><b>transform</b><span><i>none</i><i>rotate(-6deg)</i></span></button>
        </div>
        <div class="cd-sheet">
          <div class="cd-base"></div>
          <div class="cd-gh"></div>
          <div class="cd-sd"></div>
          <div class="cd-card"><i class="cd-av"></i><i class="cd-ln l1"></i><i class="cd-ln l2"></i><i class="cd-badge">NEW</i></div>
          <div class="cd-ang"></div>
        </div>
      </div>
      <div class="chips">${chip("color", "background")}${chip("radius", "border-radius")}${chip("shadow", "box-shadow")}${chip("tilt", "transform")}</div>`,
    js: () => `
      <div class="jd">
        <button type="button" class="jb" style="--i:0" data-act="js-click" aria-label="Push: run the function once"><i class="cap"><span>PUSH</span></i><i class="base"></i><span class="sp">${sparks}</span></button>
        <div class="jw w1"><i></i></div>
        <div class="jg" style="--i:1"><svg viewBox="-44 -44 88 88" aria-hidden="true"><g class="gr"><path d="${GEAR}"/><circle class="hub" r="17"/></g><text y="4">f( )</text></svg></div>
        <div class="jw w2"><i></i></div>
        <div class="jo" style="--i:2"><div class="od-d t z"><div class="od-s">${digits(10)}</div></div><div class="od-d o"><div class="od-s">${digits(30)}</div></div></div>
        <span class="jd-lbl l1">onclick</span><span class="jd-lbl l2">function</span><span class="jd-lbl l3">count</span>
        <div class="jl" style="--i:3">${'<i class="lamp"></i>'.repeat(5)}</div>
        <div class="lamp-cap">one lamp lights per click</div>
        <div class="cons" style="--i:4" data-bind="log"></div>
      </div>
      <div class="chips"><button type="button" class="chip" data-act="js-reset">reset</button></div>`,
    py: () => `
      <div class="pd">
        <div class="pj">${tube("total")}${tube("i")}</div>
        <i class="pd-fly" aria-hidden="true">+0</i>
        <div class="pd-term"><div class="pd-bar"><i></i><i></i><i></i><span>terminal</span></div><div class="pd-body" data-n="0"></div></div>
        <div class="pt"><span class="pt-l">range(3)</span><div class="pt-rail"><i class="pt-fill"></i><span class="bd">0</span><span class="bd">1</span><span class="bd">2</span></div></div>
        <div class="pp"><div data-bind="stat">press the button to run line 1</div><span class="eq" data-bind="eq"></span></div>
      </div>
      <div class="chips"><button type="button" class="chip go" data-act="py-step">Run first line →</button><button type="button" class="chip" data-act="py-reset">reset</button></div>`
  };

  const artPage = (sp, idx) => `<div class="pb-art a-${sp.id}" data-pg="${sp.id}" data-on="" style="--ac:${sp.ac};--ai:${sp.ai}">
      ${ART[sp.id]()}
      <div class="ar-fig"><b>Fig. ${idx + 1}</b>${esc(sp.fig)}</div>
    </div>`;

  const left = (sp, k) => textPage(sp, k);
  const right = (sp, k) => artPage(sp, k);
  const cover = `<div class="pb-cover">
      <i class="cv-orbit cv-o1" aria-hidden="true"></i><i class="cv-orbit cv-o2" aria-hidden="true"></i>
      <span class="cv-mark">${flower}<b class="cv-title">PRINS</b><small>HTML · CSS · JS · PYTHON</small></span>
      <i class="cv-spark cv-s1" aria-hidden="true"></i><i class="cv-spark cv-s2" aria-hidden="true"></i>
      <i class="cv-spark cv-s3" aria-hidden="true"></i><i class="cv-spark cv-s4" aria-hidden="true"></i>
      <i class="cv-rule" aria-hidden="true"></i>
      <i class="c-shine" aria-hidden="true"></i>
    </div>`;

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
  const leaves = [], flatEl = [], flatOv = [], slices = [], chainOv = [], chainParts = [], casts = [], sheens = [];

  book.insertAdjacentHTML("beforeend", '<div class="pb-shadow l"></div><div class="pb-slab l"></div><div class="pb-slab r"></div>');
  const shadowL = book.querySelector(".pb-shadow.l"), slabL = book.querySelector(".pb-slab.l");
  const ov = el => (el ? { sh: el.querySelector(".pb-sh"), sp: el.querySelector(".pb-sp") } : null);

  for (let i = 0; i < N; i++) {
    const el = document.createElement("div");
    el.className = "pb-leaf";
    const front = i === 0 ? cover : right(SPREADS[i - 1], i - 1);
    const back = i < n ? left(SPREADS[i], i) : "";
    el.innerHTML = flat(front, back) + chain(front, back) + '<i class="pb-sheen" aria-hidden="true"></i>';
    book.appendChild(el);
    leaves.push(el);
    sheens.push(el.querySelector(".pb-sheen"));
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

  /* floating dust in the lamp light, plus a warm glow at the spine while turning */
  const motes = document.createElement("div");
  motes.className = "pb-motes";
  motes.setAttribute("aria-hidden", "true");
  for (let m = 0; m < 26; m++) {
    const d = document.createElement("i");
    d.style.setProperty("--x", ((Math.random() * 2 - 1) * 620).toFixed(0) + "px");
    d.style.setProperty("--y", ((Math.random() * 2 - 1) * 300).toFixed(0) + "px");
    d.style.setProperty("--z", (-1.7 + Math.random() * 1.1).toFixed(2) + "px");
    d.style.setProperty("--dx", ((Math.random() * 2 - 1) * 26).toFixed(0) + "px");
    d.style.setProperty("--dy", (-16 - Math.random() * 30).toFixed(0) + "px");
    d.style.setProperty("--dur", (5 + Math.random() * 7).toFixed(1) + "s");
    d.style.setProperty("--delay", (-Math.random() * 12).toFixed(1) + "s");
    d.style.setProperty("--sz", (1 + Math.random() * 2.4).toFixed(1) + "px");
    d.style.setProperty("--o", (0.16 + Math.random() * 0.5).toFixed(2));
    motes.appendChild(d);
  }
  const spineGlow = document.createElement("div");
  spineGlow.className = "pb-spine";
  spineGlow.setAttribute("aria-hidden", "true");
  if (table) { table.insertBefore(motes, book); table.insertBefore(spineGlow, book); }

  const glare = document.createElement("div"); glare.className = "pb-glare";
  stage.appendChild(glare);

  /* decorative scenery only; pages that are off-screen are made inert in ui() */
  slices.forEach(sl => { sl[0].inert = true; sl[0].setAttribute("aria-hidden", "true"); });
  stage.insertAdjacentHTML("beforeend", '<div class="pb-sr" aria-live="polite"></div>');
  const live = stage.querySelector(".pb-sr");

  /* phones: switch between the two pages of a spread */
  stage.insertAdjacentHTML("beforeend", `<div class="pb-sides" role="group" aria-label="Page">
    <button type="button" data-side-go="l">Lesson</button><button type="button" data-side-go="r">Try it</button></div>`);
  const sides = stage.querySelector(".pb-sides");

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
      r.querySelectorAll("[data-k]").forEach(el => {
        const on = set.has(el.dataset.k);
        el.classList.toggle("on", on);
        if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", on);
      });
    });
  }
  function renderFlag(id) {
    qa(id).forEach(r => {
      r.dataset.flag = S.flag[id] ? "1" : "0";
      const f = r.querySelector(".tx-flag"); if (f) f.setAttribute("aria-expanded", !!S.flag[id]);
    });
  }
  function renderJS(pulse) {
    const c = S.js, tens = Math.floor(c / 10) % 10, ones = c % 30;
    qa("js").forEach(r => {
      r.querySelectorAll(".od-d.t .od-s").forEach(e => e.style.setProperty("--d", tens));
      r.querySelectorAll(".od-d.o .od-s").forEach(e => e.style.setProperty("--d", ones));
      r.querySelectorAll(".od-d.t").forEach(e => e.classList.toggle("z", c < 10));
      r.querySelectorAll(".jg .gr").forEach(g => g.style.setProperty("--r", c * 72));
      r.querySelectorAll(".lamp").forEach((l, i) => l.classList.toggle("lit", i < c));
      const cap = r.querySelector(".lamp-cap");
      if (cap) cap.textContent = c > 5 ? "all 5 lamps are lit, but count keeps going" : "one lamp lights per click";
      const log = r.querySelector("[data-bind=log]");
      if (log) {
        let h = "";
        if (!c) h = '<span class="ln dim">let count = 0;</span><span class="ln cur"><span class="pr">&gt;</span>waiting for a click<i class="caret"></i></span>';
        else for (let k = Math.max(1, c - 2); k <= c; k++)
          h += `<span class="ln${k === c ? " cur" + (pulse ? " new" : "") : ""}"><span class="pr">&gt;</span>click ${k}: count = ${k - 1} + 1 = <b>${k}</b></span>`;
        log.innerHTML = h;
      }
      if (pulse) {
        const ln = r.querySelector('.cl[data-ln="3"]'); if (ln) restart(ln, "pulse");
        const jd = r.querySelector(".jd"); if (jd) restart(jd, "fire", 1100);
        const jb = r.querySelector(".jb"); if (jb) restart(jb, "press", 170);
      }
    });
  }
  const pyCode = SPREADS[3].code.map(c => c[1].trim());
  let lastPy = -1;
  function renderPY() {
    const t = PY[S.py], last = S.py === PY.length - 1, fresh = lastPy !== S.py;
    lastPy = S.py;
    const stat = t.done ? "range(3) is used up, so the loop ends"
      : t.line ? `line ${t.line}:  ${pyCode[t.line - 1]}` : "press the button to run line 1";
    const label = last ? "Run again ↺" : S.py === 0 ? "Run first line →" : "Run next line →";
    const prevTotal = t.total == null ? 0 : t.total - (t.line === 3 ? t.i : 0);
    let eq = "watch the jars change";
    if (t.done) eq = `loop finished · total = <b>${t.total}</b>`;
    else if (t.line === 1) eq = "total = <b>0</b>";
    else if (t.line === 2) eq = `i = <b>${t.i}</b>  (next value from range(3))`;
    else if (t.line === 3) eq = `total = ${prevTotal} + ${t.i} = <b>${t.total}</b>`;
    else if (t.line === 4) eq = `print(<b>${t.i}</b>) → shows ${t.i}`;
    const beadDone = k => t.done || (t.i != null && (k < t.i || (k === t.i && t.line === 4)));
    const pg = t.i == null ? 0 : t.done ? 1 : t.i / 2;
    qa("py").forEach(r => {
      r.querySelectorAll(".cl[data-ln]").forEach(l => l.classList.toggle("cur", +l.dataset.ln === t.line));
      r.querySelectorAll(".tb").forEach(tb => {
        const v = t[tb.dataset.var], key = String(v);
        tb.querySelector(".val").textContent = v == null ? "–" : v;
        tb.querySelector(".lq").style.setProperty("--lv", v == null ? 0 : ((v + 0.35) / 3.35).toFixed(3));
        tb.classList.toggle("empty", v == null);
        if (tb.dataset.v !== undefined && tb.dataset.v !== key && v != null) restart(tb, "blip", 800);
        tb.dataset.v = key;
      });
      const out = r.querySelector(".pd-body");
      if (out) {
        const prev = +out.dataset.n || 0;
        out.dataset.n = t.out.length;
        out.innerHTML = '<span class="ps">$ python demo.py</span>' +
          t.out.map((o, k) => `<span class="o${k >= prev ? " new" : ""}">${o}</span>`).join("") +
          (last ? '<span class="dim">done · exit 0</span>' : '<span class="o"><i class="caret"></i></span>');
      }
      r.querySelectorAll(".bd").forEach((bd, k) => {
        const d = beadDone(k);
        bd.classList.toggle("done", d);
        bd.classList.toggle("cur", !d && t.i === k && t.line >= 2);
      });
      const rail = r.querySelector(".pt-fill"); if (rail) rail.style.setProperty("--pg", pg);
      const st = r.querySelector("[data-bind=stat]"); if (st) st.textContent = stat;
      const eqEl = r.querySelector("[data-bind=eq]");
      if (eqEl) { eqEl.innerHTML = eq; if (fresh) restart(eqEl, "pop"); }
      const fly = r.querySelector(".pd-fly");
      if (fly && fresh && t.line === 3) { fly.textContent = "+" + t.i; restart(fly, "go", 900); }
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
  /* camera tilt: dramatic while closed, nearly face-on while reading */
  const TILT = { closed: 52, open: 18, single: 6 };
  const tar = { lx: 0, ly: 0, tx: 0, ty: 0, gx: 50, gy: 40, tilt: TILT.closed };
  const cur = { lx: 0, ly: 0, tx: 0, ty: 0, gx: 50, gy: 40, tilt: TILT.closed };
  let single = false, side = "l"; /* single = one page at a time (narrow screens) */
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

  function apply(i, a, b, z, fly, curl) {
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
          /* a travelling curl: the middle of the sheet lifts a touch while it flies */
          for (let k = 1; k < SL; k++) {
            const wave = curl ? Math.sin((k / SL) * Math.PI) * curl : 0;
            slices[i][k].style.transform = `rotateY(${b.toFixed(3)}deg) translateZ(${wave.toFixed(2)}px)`;
          }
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
      if (table) table.style.transform = `rotateX(${(cur.tilt + cur.ty).toFixed(3)}deg) rotateZ(${cur.tx.toFixed(3)}deg)`;
      pool.style.transform = `translate3d(${(cur.lx * 18).toFixed(1)}px,${(cur.ly * 14).toFixed(1)}px,-1.9px)`;
      glare.style.transform = `translate3d(${(cur.gx / 100 * stage.clientWidth).toFixed(1)}px,${(cur.gy / 100 * stage.clientHeight).toFixed(1)}px,0)`;
      /* dust drifts a little against the camera */
      motes.style.transform = `translate3d(${(cur.lx * -7).toFixed(1)}px,${(cur.ly * -5).toFixed(1)}px,0)`;
    }

    let glow = 0;
    leaves.forEach((el, i) => {
      const L = st[i];
      let tw = L.tw, a = L.a, bend = 0, flying = false, turn = 0, curl = 0;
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
            turn = p;
            curl = 2.6 * Math.sin(Math.PI * e);
          }
        }
      }
      L.cur = a;
      apply(i, a, bend, z, flying, curl);
      castShadow(i, a, bend, flying ? 1 : 0);

      /* lamp light sweeps across the curling sheet, and spills from the spine */
      const vis = flying ? Math.sin(Math.PI * turn) : 0;
      const sh = sheens[i];
      if (sh) {
        sh.style.opacity = (vis * 0.58).toFixed(3);
        if (vis > 0.002) sh.style.setProperty("--sp", (turn * 128 - 14).toFixed(1) + "%");
      }
      if (vis > glow) glow = vis;
    });
    spineGlow.style.opacity = (glow * 0.6).toFixed(3);

    if (!anyTween && needIntro) { needIntro = false; introduce(); }
    if (busy || needIntro) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- navigation ---------- */
  const hint = document.getElementById("pbHint");

  function syncBar() {
    const end = s === n && (!single || side === "r");
    prevBtn.disabled = s === 0;
    prevBtn.setAttribute("aria-label", single ? "Previous page" : "Previous chapter");
    nextBtn.classList.toggle("is-close", end);
    nextBtn.setAttribute("aria-label", s === 0 ? "Open the book" : end ? "Close the book" : single ? "Next page" : "Next chapter");
    sides.hidden = !(single && s > 0);
    sides.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.sideGo === side));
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
      : "Tap the book to open it.";
    live.textContent = s ? `Chapter ${s} of ${n}: ${SPREADS[s - 1].lang}` : "Book closed";
    view();
    /* only the two visible pages take pointer events (stacked pages underneath must not) */
  }

  /* everything that depends on which page is in view */
  function view() {
    syncBar();
    flatEl.forEach((o, i) => {
      [[o.f, i === s && (!single || s === 0 || side === "r")], [o.b, i === s - 1 && (!single || side === "l")]]
        .forEach(([face, on]) => { if (face) { face.classList.toggle("live", on); face.inert = !on; } });
    });
    fit();
    tar.tilt = s === 0 ? TILT.closed : single ? TILT.single : TILT.open;
    if (reduce) cur.tilt = tar.tilt - 0.01;
    kick();
  }
  function showSide(v) {
    if (side === v) return;
    if (book.contains(document.activeElement)) stage.focus({ preventScroll: true });
    side = v; clearHot(); view();
    needIntro = true; kick();
  }

  /* jump to any spread; several pages flip one after another */
  function setTo(ns, to = "l") {
    const prev = s;
    if (ns === prev) { if (s) showSide(to); return; }
    if (book.contains(document.activeElement)) stage.focus({ preventScroll: true });
    side = to;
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
  function go(d) {
    if (single && s > 0) { /* lesson, then demo, then the next chapter */
      if (d > 0 && side === "l") return showSide("r");
      if (d < 0 && side === "r") return showSide("l");
    }
    if (d > 0) setTo(s === n ? 0 : s + 1);
    else setTo(Math.max(0, s - 1), single && s > 1 ? "r" : "l");
  }
  sides.addEventListener("click", e => {
    const b = e.target.closest("[data-side-go]");
    if (b) showSide(b.dataset.sideGo);
  });

  /* swipe to turn pages */
  let swipe = null, swiped = 0;
  stage.addEventListener("pointerdown", e => {
    swipe = e.isPrimary && !e.target.closest(".pb-bar,.pb-sides") ? { x: e.clientX, y: e.clientY } : null;
  });
  stage.addEventListener("pointerup", e => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    swiped = performance.now();
    if (dx < 0) { if (!(s === n && (!single || side === "r"))) go(1); }
    else if (s > 0) go(-1);
  });
  stage.addEventListener("pointercancel", () => { swipe = null; });
  /* the click that ends a mouse swipe must not also press something */
  stage.addEventListener("click", e => {
    if (performance.now() - swiped < 80) { e.stopPropagation(); e.preventDefault(); }
  }, true);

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
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") e.preventDefault();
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
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      tar.lx = nx * 10; tar.ly = ny * 8;
      const amt = s ? 0.4 : 1; /* hold steadier while reading */
      tar.tx = nx * 3 * amt; tar.ty = -ny * 2.2 * amt;
      tar.gx = (nx + 0.5) * 100; tar.gy = (ny + 0.5) * 100;
      kick();
    });
    stage.addEventListener("pointerleave", () => {
      tar.lx = tar.ly = tar.tx = tar.ty = 0; tar.gx = 50; tar.gy = 40; kick();
    });
  }
  glare.style.transform = `translate3d(${stage.clientWidth * 0.5}px,${stage.clientHeight * 0.4}px,0)`;

  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    let k, x = 0;
    if (s === 0) k = Math.min(w / (W * 2 * 1.19), h / (H * 2.03)) * (single ? 1.45 : 1.1);
    else if (single) {
      k = Math.min(w / (W * 1.05), (h - 122) / H);
      x = side === "l" ? W / 2 : -W / 2;
    } else k = Math.min(w / (W * 2 * 1.09), (h - 100) / (H * 1.06), 1.35);
    stage.style.setProperty("--s", k.toFixed(3));
    stage.style.setProperty("--x", x + "px");
    stage.style.setProperty("--fz", Math.min(1.12, Math.max(1, 0.9 / k)).toFixed(2));
    stage.classList.toggle("reading", s > 0);
  }
  function resize() {
    const narrow = stage.clientWidth < 640;
    if (narrow !== single) { single = narrow; stage.classList.toggle("single", single); view(); }
    else fit();
    glare.style.transform = `translate3d(${stage.clientWidth * cur.gx / 100}px,${stage.clientHeight * cur.gy / 100}px,0)`;
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else addEventListener("resize", resize);

  leaves.forEach((el, i) => apply(i, 0, 0, restZ(i, false), false));
  ui();
  resize();
  /* enable camera transitions only after the first layout */
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("ready")));
})();