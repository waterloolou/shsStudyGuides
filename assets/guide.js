/* Interactive pieces for generated guides.
   .mcq  data-answer="B"            multiple choice, auto-marked
   .fill data-answer="12|12.0" data-tol="0.05"   typed answer, auto-checked
   .frq                              written answer, model answer + self-mark
   Each may contain .why (explanation / worked solution), hidden until answered. */
(() => {
  const items = [];

  const norm = s => String(s).toLowerCase()
    .replace(/[−–—]/g, "-").replace(/\s+/g, "").replace(/\*/g, "");
  const num = s => {
    const t = norm(s);
    if (/^[-+]?\d*\.?\d+(e[-+]?\d+)?$/.test(t)) return parseFloat(t);
    const m = t.match(/^([-+]?\d*\.?\d+)\/([-+]?\d*\.?\d+)$/);
    if (m && parseFloat(m[2]) !== 0) return parseFloat(m[1]) / parseFloat(m[2]);
    return null;
  };

  const hideWhy = q => { const w = q.querySelector(":scope > .why"); if (w) w.hidden = true; return w; };
  const btn = (label, cls) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn " + (cls || ""); b.textContent = label; return b;
  };

  // ---------- multiple choice ----------
  document.querySelectorAll(".mcq").forEach(q => {
    const ans = (q.dataset.answer || "").trim().toUpperCase().charAt(0);
    const why = hideWhy(q);
    const lis = [...q.querySelectorAll(".opts > li")];
    const item = { el: q, result: null }; items.push(item);
    lis.forEach((li, i) => {
      const letter = String.fromCharCode(65 + i);
      const b = document.createElement("button");
      b.type = "button"; b.className = "opt";
      b.innerHTML = `<span class="letter">${letter}</span><span class="txt">${li.innerHTML}</span>`;
      li.replaceChildren(b);
      b.addEventListener("click", () => {
        if (item.result) return;
        const right = letter === ans;
        b.classList.add(right ? "right" : "wrong");
        const correct = lis[ans.charCodeAt(0) - 65];
        if (!right && correct) correct.querySelector(".opt").classList.add("right");
        q.classList.add("answered");
        item.result = right ? "got" : "miss";
        if (why) why.hidden = false;
        tally();
      });
    });
  });

  // ---------- typed answer ----------
  document.querySelectorAll(".fill").forEach(q => {
    const answers = (q.dataset.answer || "").split("|").map(s => s.trim()).filter(Boolean);
    const tol = parseFloat(q.dataset.tol || "0");
    const why = hideWhy(q);
    const item = { el: q, result: null }; items.push(item);

    const row = document.createElement("div"); row.className = "fill-row";
    const inp = document.createElement("input");
    Object.assign(inp, { type: "text", autocomplete: "off", spellcheck: false, placeholder: "Your answer" });
    inp.setAttribute("aria-label", "Your answer");
    const check = btn("Check"), show = btn("Show solution", "ghost");
    const verdict = document.createElement("span"); verdict.className = "verdict"; verdict.setAttribute("aria-live", "polite");
    row.append(inp, check, show, verdict);
    q.insertBefore(row, why || null);

    const isRight = val => answers.some(a => {
      const x = num(val), y = num(a);
      if (x !== null && y !== null) return Math.abs(x - y) <= (tol > 0 ? tol : 1e-9 * Math.max(1, Math.abs(y)));
      return norm(val) === norm(a);
    });
    const doCheck = () => {
      if (!inp.value.trim()) { inp.focus(); return; }
      const right = isRight(inp.value);
      verdict.textContent = right ? "Correct" : "Not yet. Try again or show the solution.";
      verdict.className = "verdict " + (right ? "right" : "wrong");
      if (!item.result) { item.result = right ? "got" : "miss"; tally(); }
      if (right && why) why.hidden = false;
    };
    check.addEventListener("click", doCheck);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") doCheck(); });
    show.addEventListener("click", () => {
      if (why) why.hidden = false;
      if (!item.result) { item.result = "miss"; tally(); }
      if (answers[0] && !verdict.textContent) { verdict.textContent = "Answer: " + answers[0]; verdict.className = "verdict"; }
    });
  });

  // ---------- written answer ----------
  document.querySelectorAll(".frq").forEach(q => {
    const why = hideWhy(q);
    const item = { el: q, result: null }; items.push(item);
    const ta = document.createElement("textarea");
    ta.rows = 4; ta.placeholder = "Write your answer first…"; ta.setAttribute("aria-label", "Your answer");
    const show = btn("Show model answer");
    const mark = document.createElement("div"); mark.className = "mark"; mark.hidden = true;
    const got = btn("Got it", "got"), miss = btn("Missed it", "miss");
    mark.append(got, miss);
    q.insertBefore(ta, why || null);
    q.insertBefore(show, why || null);
    q.append(mark);
    show.addEventListener("click", () => { if (why) why.hidden = false; show.hidden = true; mark.hidden = false; });
    [[got, "got"], [miss, "miss"]].forEach(([b, r]) => b.addEventListener("click", () => {
      item.result = r;
      got.setAttribute("aria-pressed", r === "got"); miss.setAttribute("aria-pressed", r === "miss");
      tally();
    }));
  });

  // ---------- score bar ----------
  let bar = null;
  if (items.length >= 3) {
    bar = document.createElement("div");
    bar.className = "scorebar"; bar.setAttribute("aria-live", "polite");
    const main = document.querySelector("main");
    const firstH2 = main && main.querySelector("h2");
    if (main) main.insertBefore(bar, firstH2 || main.firstChild);
  }
  function tally() {
    if (!bar) return;
    const done = items.filter(i => i.result).length;
    const got = items.filter(i => i.result === "got").length;
    bar.innerHTML = `<b>${got}</b> / ${items.length} correct <span>· ${done} answered</span>`;
  }
  tally();
})();
