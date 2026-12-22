{
  const $ = id => document.getElementById(id);
  const STORE = "chez-fifi-aviary";
  const views = ["start", "welcome", "pick", "match", "results"];
  const src = code => `birds/${code.toLowerCase()}.webp`;
  const bird = code => BIRDS.find(b => b.code === code);
  const fresh = () => ({ page: 0, pick: "", me: "", at: 0, guesses: {}, key: {}, history: [] });
  let S = fresh();

  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch {} };
  const holder = code => SUSPECTS.find(n => S.guesses[n] === code);
  const key = () => {
    const k = {};
    for (const [n, c] of Object.entries({ ...window.ANSWERS, ...S.key })) if (SUSPECTS.includes(n) && bird(c)) k[n] = c;
    return k;
  };

  // Each bird belongs to one person at a time, so a new guess frees the old one.
  function assign(name, code) {
    S.history = [...S.history, { guesses: { ...S.guesses }, at: S.at }].slice(-50);
    const old = holder(code);
    if (old) delete S.guesses[old];
    if (code) S.guesses[name] = code; else delete S.guesses[name];
  }
  function nextOpen() {
    for (let i = 1; i <= SUSPECTS.length; i++) {
      const j = (S.at + i) % SUSPECTS.length;
      if (!S.guesses[SUSPECTS[j]]) return j;
    }
    return S.at;
  }

  const card = (b, pressed, tag) => `<button class="bird${tag ? " used" : ""}" data-code="${b.code}" aria-pressed="${pressed}">
    <img src="${src(b.code)}" alt="" loading="lazy"><span><b>${b.code}</b> ${b.name}</span>${tag ? `<i>${tag}</i>` : ""}</button>`;
  // Redraw a grid without dropping keyboard focus.
  function fill(el, html) {
    const code = el.contains(document.activeElement) && document.activeElement.dataset.code;
    el.innerHTML = html;
    if (code) el.querySelector(`[data-code="${code}"]`)?.focus({ preventScroll: true });
  }

  const draw = {
    start() {},
    welcome() {
      const [title, text] = WELCOME[S.page];
      $("w-title").textContent = title; $("w-text").textContent = text;
      $("w-back").hidden = !S.page;
      $("w-next").textContent = S.page === WELCOME.length - 1 ? "Show me the birds" : "Go on";
    },
    pick() {
      fill($("pick-grid"), BIRDS.map(b => card(b, b.code === S.pick)).join(""));
      $("pick-say").textContent = S.pick ? `You’re the ${bird(S.pick).name}` : "No bird yet";
      $("me").value = S.me; $("pick-go").disabled = !S.pick;
    },
    match() {
      const name = SUSPECTS[S.at], mine = S.guesses[name], n = Object.keys(S.guesses).length;
      $("m-title").textContent = `Which bird is ${name}?`;
      $("m-sub").textContent = n === SUSPECTS.length ? "Every bird has a human. See your results, or keep fiddling."
        : mine ? `You said ${bird(mine).name}. Tap another to change it.` : "Tap a bird below.";
      $("count").textContent = `${n} of ${SUSPECTS.length} matched`;
      $("undo").disabled = !S.history.length; $("clear").disabled = !mine;
      $("names").innerHTML = SUSPECTS.map((s, i) => `<button data-i="${i}" class="${S.guesses[s] ? "done" : ""}" aria-current="${i === S.at}">${s}</button>`).join("");
      const chip = $("names").children[S.at];
      $("names").scrollLeft = chip.offsetLeft - $("names").offsetLeft - ($("names").clientWidth - chip.offsetWidth) / 2;
      fill($("match-grid"), BIRDS.map(b => card(b, b.code === mine, holder(b.code))).join(""));
    },
    results() {
      const k = key(), graded = Object.keys(k).length, n = Object.keys(S.guesses).length;
      const score = Object.keys(k).filter(s => S.guesses[s] === k[s]).length;
      $("r-title").textContent = graded ? `You got ${score} out of ${graded}` : "Your field notes";
      $("r-sub").textContent = graded ? "You win absolutely nothing. Not even a glass of wine."
        : `${n} of ${SUSPECTS.length} matched. No score yet, because nobody has added the answer key.`;
      $("r-me").innerHTML = S.pick ? `<img src="${src(S.pick)}" alt=""><p>${S.me ? S.me + ", you" : "You"} said you’re the ${bird(S.pick).name}.${k[S.me] ? (k[S.me] === S.pick ? " Sam agrees." : ` Sam says ${bird(k[S.me]).name}.`) : ""}</p>` : "";
      $("pairs").innerHTML = SUSPECTS.map(s => {
        const g = S.guesses[s], a = k[s], ok = a && a === g;
        return `<div class="pair ${a ? (ok ? "right" : "wrong") : ""}">${g ? `<img src="${src(g)}" alt="" loading="lazy">` : "<em>?</em>"}
          <div><strong>${s}</strong><small>${g ? `${g}, ${bird(g).name}` : "No guess"}${ok ? ". Correct!" : ""}</small>${a && !ok ? `<small>Actually ${a}, ${bird(a).name}</small>` : ""}</div></div>`;
      }).join("");
    }
  };

  const current = () => views.includes(location.hash.slice(1)) ? location.hash.slice(1) : "start";
  function show(moved) {
    const v = current();
    views.forEach(id => $(id).hidden = id !== v);
    draw[v](); save();
    if (moved) { scrollTo(0, 0); $(v).querySelector("h1").focus({ preventScroll: true }); }
  }
  const go = v => { location.hash = v; };

  $("parade").innerHTML = ["e", "z", "o", "j", "x", "aa", "l", "h", "y"].map(c => `<img src="birds/${c}.webp" alt="">`).join("");
  $("me").innerHTML = `<option value="">just visiting</option>` + SUSPECTS.map(s => `<option>${s}</option>`).join("");

  addEventListener("hashchange", () => show(true));
  $("w-next").onclick = () => { if (S.page < WELCOME.length - 1) { S.page++; show(); $("w-title").focus(); } else { S.page = 0; go("pick"); } };
  $("w-back").onclick = () => { S.page--; show(); $("w-title").focus(); };
  $("pick-grid").onclick = e => { const b = e.target.closest(".bird"); if (b) { S.pick = b.dataset.code; show(); } };
  $("me").onchange = e => { S.me = e.target.value; save(); };
  $("pick-go").onclick = () => {
    if (S.me && S.guesses[S.me] !== S.pick) assign(S.me, S.pick);
    if (S.guesses[SUSPECTS[S.at]]) S.at = nextOpen();
    go("match");
  };
  $("match-grid").onclick = e => {
    const b = e.target.closest(".bird"); if (!b) return;
    const name = SUSPECTS[S.at];
    if (S.guesses[name] === b.dataset.code) return;
    assign(name, b.dataset.code); S.at = nextOpen(); show();
  };
  $("names").onclick = e => { const b = e.target.closest("button"); if (b) { S.at = +b.dataset.i; show(); $("names").children[S.at].focus({ preventScroll: true }); } };
  $("prev").onclick = () => { S.at = (S.at + SUSPECTS.length - 1) % SUSPECTS.length; show(); };
  $("next").onclick = () => { S.at = (S.at + 1) % SUSPECTS.length; show(); };
  $("undo").onclick = () => { const h = S.history.pop(); if (h) { S.guesses = h.guesses; S.at = h.at; show(); } };
  $("clear").onclick = () => { assign(SUSPECTS[S.at], ""); show(); };
  $("copy").onclick = async e => {
    const text = "My Chez Fifi Aviary answers\n" + SUSPECTS.map(s => `${s} – ${S.guesses[s] ? `${S.guesses[s]} (${bird(S.guesses[s]).name})` : "?"}`).join("\n");
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; }
    setTimeout(() => b.textContent = "Copy my answers", 1800);
  };
  let sure;
  $("again").onclick = e => {
    const b = e.currentTarget;
    if (!sure) { b.textContent = "Erase everything?"; sure = setTimeout(() => { sure = 0; b.textContent = "Start over"; }, 3000); return; }
    clearTimeout(sure); sure = 0; b.textContent = "Start over"; $("key").value = ""; $("key-msg").textContent = ""; S = fresh(); save(); go("start");
  };
  $("grade").onclick = () => {
    const found = {};
    for (const line of $("key").value.split(/[\n,;]+/)) {
      const m = line.trim().match(/^(?:\d+\W+)?([a-z]+)[^a-z]+([a-z]{1,2})(?![a-z])/i);
      const name = m && SUSPECTS.find(s => s.toLowerCase() === m[1].toLowerCase());
      if (name && bird(m[2].toUpperCase())) found[name] = m[2].toUpperCase();
    }
    const n = Object.keys(found).length;
    $("key-msg").textContent = n ? `Read ${n} of ${SUSPECTS.length} answers.` : "Couldn’t read any matches. Try “Aaron – K”.";
    if (n) { S.key = found; show(true); }
  };

  const start = d => { S = { ...fresh(), ...load(), ...d }; show(); };
  window.claude?.hot?.snapshot?.(() => S);
  if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
}
