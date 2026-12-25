{
  const $ = id => document.getElementById(id);
  const views = ["start", "welcome", "birds", "staff", "choose", "finish", "leaders"];
  const src = code => `birds/${code.toLowerCase()}.webp`;
  const bird = code => BIRDS.find(b => b.code === code);
  const fresh = () => ({ at: 0, guesses: {}, history: [], score: null, note: "", posted: "", peek: "" });
  let S = fresh();

  // Language. Starts in Spanish for a phone set to Spanish or a link ending in ?lang=es. Like everything else, it isn't stored.
  const asked = new URLSearchParams(location.search).get("lang") || navigator.language || "";
  let lang = asked.toLowerCase().startsWith("es") ? "es" : "en";
  const t = (en, v = {}, l = lang) => ((l === "es" && ES[en]) || en).replace(/\{(\w+)\}/g, (_, k) => v[k]);
  const the = (code, l = lang) => l === "es" ? ES_BIRDS[bird(code).name] : `the ${bird(code).name}`;
  const named = (code, l = lang) => l === "es" ? ES_BIRDS[bird(code).name].replace(/^(el|la) /, "") : bird(code).name;
  const note = () => S.note ? S.note() : ""; // kept as a function so it follows a language switch
  // Google Images, always in a separate tab so the game stays open where it was.
  const photos = b => `https://www.google.com/search?udm=2&q=${encodeURIComponent(b.name.replace("Mike Tyson’s Pigeon", "Mike Tyson pigeon").replace(/^(?!Mike)(.*)$/, "$1 bird"))}`;

  const holder = code => SUSPECTS.find(n => S.guesses[n] === code);
// The key is stored as scrambled codes, so reading the source doesn't show who is which bird.
  const scramble = (name, code) => {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (const c of `fifi/${name}/${code}/birds`) {
      const n = c.charCodeAt(0);
      a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36) + (a >>> 0).toString(36);
  };
  // To change the key, run this in the browser console and paste the result into answers.js:
  // makeKey({ Aaron: "K", Alex: "B", ... })
  window.makeKey = k => JSON.stringify(Object.entries(k).map(([n, c]) => scramble(n, c)).sort());
  const grade = () => Math.round(100 * SUSPECTS.filter(s => S.guesses[s] && ANSWERS.includes(scramble(s, S.guesses[s]))).length / SUSPECTS.length);

  // Each bird belongs to one person at a time, so a new guess frees the old one.
  function assign(name, code) {
    S.history = [...S.history, { guesses: { ...S.guesses }, at: S.at }].slice(-50);
    const old = holder(code);
    if (old) delete S.guesses[old];
    if (code) S.guesses[name] = code; else delete S.guesses[name];
  }

  // The boards are built once and then updated in place, so nothing flickers.
  const birdTile = b => `<button class="tile" data-code="${b.code}" aria-label="${b.name}"><img src="${src(b.code)}" alt="" loading="lazy"><span class="nm">${b.name}</span><span class="tag"></span></button>`;
  $("bird-board").innerHTML = BIRDS.map(birdTile).join("");
  $("choose-board").innerHTML = BIRDS.map(birdTile).join("");
  $("staff-board").innerHTML = SUSPECTS.map((s, i) => `<div class="cell"><button class="tile" data-i="${i}"><em></em><img alt="" hidden><b>${s}</b><span class="nm"></span></button><button class="x" data-x="${i}" hidden></button></div>`).join("");

  const draw = {
    start() {},
    welcome() { turnTo(page); },
    birds() {
      for (const tile of $("bird-board").children) {
        const code = tile.dataset.code, who = holder(code);
        tile.querySelector(".tag").textContent = who || "";
        tile.setAttribute("aria-label", who ? t("{bird}, matched with {who}", { bird: named(code), who }) : named(code));
      }
    },
    staff() {
      const n = Object.keys(S.guesses).length, sent = S.score !== null, done = n === SUSPECTS.length;
      $("s-sub").textContent = t(sent ? "Submitted. Your matches are final." : n ? "Tap a name to change it, or × to unmatch." : "Pick anyone, in any order.");
      SUSPECTS.forEach((s, i) => {
        const cell = $("staff-board").children[i], [tile, x] = cell.children, g = S.guesses[s], img = tile.querySelector("img");
        cell.classList.toggle("has", !!g);
        tile.disabled = sent; tile.setAttribute("aria-label", g ? t("{who}, {bird}. Change", { who: s, bird: named(g) }) : t("{who}. Choose a bird", { who: s }));
        tile.querySelector("em").hidden = !!g; img.hidden = !g;
        if (g && img.dataset.code !== g) { img.src = src(g); img.dataset.code = g; }
        tile.querySelector(".nm").textContent = g ? named(g) : "";
        x.hidden = !g || sent; x.setAttribute("aria-label", g ? t("Unmatch {who} and {bird}", { who: s, bird: the(g) }) : "");
      });
      $("s-note").textContent = note() || (done ? t("Everyone has a bird.") : t("{n} of {all} matched.", { n, all: SUSPECTS.length }));
      $("undo").hidden = sent || !S.note || !S.history.length;
      $("s-go").textContent = t(sent ? "See my score" : done ? "Submit my entry" : "Submit now");
      $("fill").hidden = sent || done; $("fill").textContent = t(n ? "Autofill the rest" : "Autofill all");
      $("s-go").classList.toggle("quiet", !sent && !done); $("s-go").hidden = !n;
    },
    choose() {
      const name = SUSPECTS[S.at], mine = S.guesses[name], owner = S.peek && holder(S.peek);
      $("c-title").textContent = t("Which bird is {who}?", { who: name });
      for (const tile of $("choose-board").children) {
        const code = tile.dataset.code, who = holder(code), on = code === mine;
        tile.classList.toggle("on", on); tile.classList.toggle("used", !!who && !on); tile.classList.toggle("peek", code === S.peek);
        tile.setAttribute("aria-pressed", on);
        tile.setAttribute("aria-label", who && !on ? t("{bird}, taken by {who}", { bird: named(code), who }) : named(code));
        tile.querySelector(".tag").textContent = who && !on ? who : "";
      }
      const shown = owner ? S.peek : mine; // a bird someone else already has is shown first, before anything changes
      $("c-img").hidden = !shown; if (shown) $("c-img").src = src(shown);
      $("c-now").textContent = owner ? t("You already chose {who}", { who: owner }) : mine ? t("{who} is {bird}", { who: name, bird: the(mine) }) : "";
      $("c-note").textContent = owner ? t("for {bird}", { bird: the(S.peek) }) : note() || (mine ? t("Tap it again to unselect.") : t("Tap the bird that is {who}.", { who: name }));
      $("c-photos").hidden = !shown || !!owner;
      if (shown) { $("c-photos").href = photos(bird(shown)); $("c-photos").setAttribute("aria-label", t("Google photos of {bird}, opens in a new tab", { bird: the(shown) })); }
      $("remove").hidden = !shown; $("remove").textContent = owner ? t("Keep {who}", { who: owner }) : t("Remove");
      $("onward").textContent = owner ? t("Switch to {who}", { who: name }) : t(mine ? "Done" : "Back to the staff"); $("onward").classList.toggle("quiet", !shown);
    },
    finish() {
      const n = Object.keys(S.guesses).length, sent = S.score !== null;
      $("f-title").textContent = t(sent ? "Congrats!" : "Submit your entry");
      $("f-sub").textContent = t(sent ? "Now you are officially a Chez Fifi Birder. Welcome to the CF Audubon Society."
        : n === SUSPECTS.length ? "All 35 matched. Once you submit, your matches are final."
        : "{n} of {all} matched. Blanks count as wrong, and once you submit, your matches are final.", { n, all: SUSPECTS.length });
      $("form").hidden = sent; $("after").hidden = !sent; $("submit").disabled = !n;
      if (sent) { $("score").textContent = t("{n}% correct", { n: S.score }); $("post").hidden = !!S.posted; signing(); if (!sheet) makeSheet(); }
    },
    leaders() {
      const playing = Object.keys(S.guesses).length;
      $("l-back").textContent = t(S.score !== null ? "Back to my score" : playing ? "Back to my entry" : "Enter now");
      $("l-back").href = S.score !== null ? "#finish" : playing ? "#staff" : "#start";
      loadBoard();
    }
  };

  // The leaderboard. Names and scores live in a Google Sheet behind a small script; matches never leave this page.
  // Sending plain text and no cookies keeps Google's script happy with requests from another site.
  const api = async (query, init) => {
    const r = await fetch(BOARD.url + query, { credentials: "omit", ...init });
    if (!r.ok) throw r.status;
    return r.json();
  };
  async function loadBoard() {
    const list = $("ranks");
    $("l-sub").textContent = list.children.length ? "" : t("Consulting the records…");
    try {
      // The sheet keeps every score. Here each name counts once, at its best, and only the top ten show.
      const best = new Map(), same = s => s.trim().toLowerCase();
      for (const x of (await api(`?t=${Date.now()}`)).rows) if (!(best.get(same(x.name))?.score >= x.score)) best.set(same(x.name), x);
      const rows = [...best.values()].sort((a, b) => b.score - a.score), place = s => rows.findIndex(x => x.score === s) + 1; // ties share a place
      const mine = S.posted && best.get(same(S.posted));
      list.replaceChildren(...rows.slice(0, 10).map(x => {
        const li = document.createElement("li"), cells = [place(x.score), x.name, `${x.score}%`].map(textContent => Object.assign(document.createElement("span"), { textContent }));
        li.append(...cells); if (x === mine) li.className = "me";
        return li;
      }));
      const all = rows.length;
      $("l-sub").textContent = !all ? t("No entries yet. History awaits.")
        : mine ? (mine.score > S.score ? t("Your best is still {n}%.", { n: mine.score }) + " " : "") + t("You are number {n} of {all}.", { n: place(mine.score), all })
        : t(all > 10 ? "The top 10 of {all} entrants. No prize." : all === 1 ? "1 entrant so far. No prize." : "{all} entrants so far. No prize.", { all });
    } catch { $("l-sub").textContent = t("The records couldn’t be reached. Try Refresh."); }
  }
  // The email carries whatever name is in the box.
  function signing() {
    if (BOARD.url) $("post-go").disabled = !signed();
    $("mail").href = mailto(`Aviary results: ${signed() || "an anonymous birder"}, ${S.score}%`, report("en"));
  }

  // The results sheet: one picture with every match, drawn in the browser.
  let sheet = null, turnNo = 0;
  const signed = () => $("who").value.trim().replace(/\s+/g, " ");
  const picture = code => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src(code); });
  function ready() { $("save").disabled = !sheet; }
  async function makeSheet() {
    const mine = ++turnNo, name = signed(), guesses = { ...S.guesses };
    sheet = null; ready();
    try {
      const face = '"IM Fell DW Pica", Palatino, Georgia, serif';
      await Promise.all(["", "italic "].map(f => document.fonts.load(`${f}40px ${face}`).catch(() => {})));
      const pics = await Promise.all(SUSPECTS.map(s => guesses[s] ? picture(guesses[s]) : null));
      if (mine !== turnNo) return;
      const W = 1500, H = 2150, cw = 276, ch = 262, c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = W; c.height = H;
      x.fillStyle = "#f5e8cb"; x.fillRect(0, 0, W, H);
      x.strokeStyle = x.fillStyle = "#2f2117"; x.lineWidth = 3; x.strokeRect(30, 30, W - 60, H - 60); x.lineWidth = 1.5; x.strokeRect(40, 40, W - 80, H - 80);
      x.textAlign = "center";
      const write = (t, cx, y, size, style = "", max = W - 160, color = "#2f2117") => {
        do x.font = `${style}${size}px ${face}`; while (x.measureText(t).width > max && --size > 12);
        x.fillStyle = color; x.fillText(t, cx, y);
      };
      write("Chez Fifi Aviary", W / 2, 132, 84);
      const day = new Date().toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "long", day: "numeric", year: "numeric" });
      write(`${t("As observed by {who}", { who: name || t("an anonymous birder") })}, ${day}`, W / 2, 192, 38, "italic ");
      SUSPECTS.forEach((s, i) => {
        const cx = 60 + cw * (i % 5) + cw / 2, top = 226 + ch * Math.floor(i / 5), p = pics[i];
        if (p) {
          const k = Math.min((cw - 36) / p.width, 168 / p.height);
          x.globalCompositeOperation = "multiply";
          x.drawImage(p, cx - p.width * k / 2, top + 168 - p.height * k, p.width * k, p.height * k);
          x.globalCompositeOperation = "source-over";
        } else write("?", cx, top + 118, 76, "", cw, "#a8926c");
        write(s, cx, top + 207, 35, "", cw - 16);
        write(p ? `${named(guesses[s])} (${guesses[s]})` : t("No guess"), cx, top + 235, 23, "italic ", cw - 12, "#6a5238");
      });
      write(t("{n} of {all} matched, {score}% correct. No prize.", { n: Object.keys(guesses).length, all: SUSPECTS.length, score: S.score }), W / 2, H - 62, 30, "italic ", W, "#6a5238");
      const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", .9));
      if (mine !== turnNo || !blob) return;
      sheet = new File([blob], `Chez Fifi Aviary - ${name.replace(/[^\p{L}\p{N} ._-]/gu, "") || t("results")}.jpg`, { type: "image/jpeg" });
      const old = $("sheet").src; $("sheet").src = URL.createObjectURL(sheet); $("sheet").hidden = false;
      if (old) URL.revokeObjectURL(old);
      ready();
    } catch { if (mine === turnNo) $("f-msg").textContent = t("The picture couldn’t be made here. Copy as text still works."); }
  }

  function current() {
    const v = location.hash.slice(1);
    if (v === "leaders" && !BOARD.url) return "start";
    return v === "choose" && S.score !== null ? "staff" : views.includes(v) ? v : "start";
  }
  let last = "start";
  function show(moved) {
    const v = current();
    for (const d of ["look", "notice"]) if ($(d).open) $(d).close();
    views.forEach(id => $(id).hidden = id !== v);
    if (v === "start") turnTo(0);
    if (v !== "start") document.body.classList.add("opened"); // the cover only swings open once
    draw[v]();
    if (moved) {
      scrollTo(0, 0);
      const spot = v === "staff" && last === "choose" ? $("staff-board").children[S.at].firstChild : $(v).querySelector("h1");
      spot.focus({ preventScroll: v !== "staff" });
    }
    last = v;
  }

  // Sam's welcome: sheets that turn over like a book.
  const sheets = [...$("sheets").children];
  let page = 0;
  function turnTo(i, moved) {
    page = Math.max(0, Math.min(sheets.length - 1, i));
    sheets.forEach((s, n) => {
      s.classList.toggle("turned", n < page); s.inert = n !== page;
      s.style.setProperty("--up", sheets.length - n); s.style.setProperty("--down", n + 1);
    });
    if (moved) sheets[page].querySelector(".btn").focus({ preventScroll: true });
  }
  $("sheets").onclick = e => {
    if (e.target.closest(".turn-back")) turnTo(page - 1, true);
    else if (!e.target.closest("a") && page < sheets.length - 1) turnTo(page + 1, true); // a tap anywhere turns the page
  };
  let from = null;
  $("welcome").addEventListener("touchstart", e => { from = e.touches[0].clientX; }, { passive: true });
  $("welcome").addEventListener("touchend", e => {
    const d = e.changedTouches[0].clientX - from;
    if (Math.abs(d) > 45) turnTo(page + (d < 0 ? 1 : -1));
  }, { passive: true });
  addEventListener("keydown", e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && current() === "welcome") turnTo(page + d, true);
  });

  // The closer look: one swipeable page per bird.
  const track = $("track");
  let at = 0;
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  function label() {
    const who = holder(BIRDS[at].code);
    $("place").textContent = who ? t("You matched this one with {who}", { who }) : t("{a} of {b}", { a: at + 1, b: BIRDS.length });
    $("prev").disabled = !at; $("next").disabled = at === BIRDS.length - 1;
  }
  const turn = (i, smooth) => track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !calm.matches ? "smooth" : "instant" });
  function look(code) {
    at = BIRDS.findIndex(b => b.code === code);
    $("look").showModal(); turn(at); label(); track.focus({ preventScroll: true });
  }
  track.innerHTML = BIRDS.map(b => `<div class="big"><img src="${src(b.code)}" alt="" loading="lazy"><div><p><span>Plate</span> ${b.code}</p><h2>${b.name}</h2><a class="btn quiet" target="_blank" rel="noopener" href="${photos(b)}">See how this bird slays irl</a></div></div>`).join("");
  track.onscroll = () => {
    const i = Math.max(0, Math.min(BIRDS.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1))));
    if (i !== at) { at = i; label(); }
  };
  addEventListener("resize", () => { if ($("look").open) turn(at); });
  $("prev").onclick = () => turn(at - 1, true);
  $("next").onclick = () => turn(at + 1, true);
  $("look").onkeydown = e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && BIRDS[at + d]) { e.preventDefault(); turn(at + d, true); }
  };
  $("shut").onclick = () => $("look").close();

  async function copy(b, text) {
    try { await navigator.clipboard.writeText(text); b.textContent = t("Copied"); } catch { b.textContent = t("Couldn’t copy"); }
    setTimeout(() => b.textContent = t("Copy as text"), 1800);
  }

  $("bird-board").onclick = e => { const b = e.target.closest(".tile"); if (b) look(b.dataset.code); };
  const open = i => { S.at = i; S.note = S.peek = ""; $("choose-board").scrollTop = 0; location.hash = "choose"; };
  function unmatch(name) {
    const was = S.guesses[name];
    assign(name, ""); S.note = () => t("{who} is no longer {bird}.", { who: name, bird: the(was) }); show();
  }
  $("staff-board").onclick = e => {
    const x = e.target.closest(".x"), t = e.target.closest(".tile");
    if (x) { unmatch(SUSPECTS[+x.dataset.x]); x.previousElementSibling.focus({ preventScroll: true }); }
    else if (t) open(+t.dataset.i);
  };
  $("choose-board").onclick = e => {
    const t = e.target.closest(".tile"); if (!t) return;
    const name = SUSPECTS[S.at], code = t.dataset.code, from = holder(code);
    if (from === name) { S.peek = ""; return unmatch(name); }
    S.note = "";
    if (from) S.peek = code; // taken: say by whom, and let them decide
    else { S.peek = ""; assign(name, code); }
    show();
  };
  $("remove").onclick = () => { if (S.peek) { S.peek = S.note = ""; show(); } else unmatch(SUSPECTS[S.at]); };
  $("onward").onclick = () => {
    if (S.peek) {
      const from = holder(S.peek);
      assign(SUSPECTS[S.at], S.peek); S.peek = ""; S.note = () => t("{who} needs a new bird now.", { who: from }); show();
    } else { S.note = ""; location.hash = "staff"; }
  };
  $("fill").onclick = () => {
    const people = SUSPECTS.filter(s => !S.guesses[s]), spare = BIRDS.map(b => b.code).filter(c => !holder(c));
    for (let i = spare.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spare[i], spare[j]] = [spare[j], spare[i]]; }
    S.history = [...S.history, { guesses: { ...S.guesses }, at: S.at }].slice(-50);
    people.forEach((s, i) => { S.guesses[s] = spare[i]; });
    S.note = () => t("Filled {n} at random.", { n: people.length }); show();
  };
  $("s-go").onclick = () => { location.hash = "finish"; };
  $("undo").onclick = () => { const h = S.history.pop(); if (h) { S.guesses = h.guesses; S.note = () => t("Undone."); show(); } };
  let typing;
  $("who").oninput = () => { signing(); clearTimeout(typing); typing = setTimeout(makeSheet, 400); };
  $("post").onsubmit = async e => {
    e.preventDefault();
    const name = signed(), b = $("post-go"); if (!name || b.disabled) return;
    b.disabled = true; $("p-msg").textContent = t("Posting…"); $("who").blur();
    try {
      const r = await api("", { method: "POST", body: JSON.stringify({ name, score: S.score }) });
      if (!r.ok) throw r.error;
      S.posted = r.name; $("p-msg").textContent = t("Posted."); location.hash = "leaders";
    } catch { $("p-msg").textContent = t("That didn’t post. Check your connection and try again."); b.disabled = false; }
  };
  $("l-again").onclick = loadBoard;
  $("submit").onclick = () => {
    if (!Object.keys(S.guesses).length) return;
    S.score = grade(); S.history = []; sheet = null; $("sheet").hidden = true; $("f-msg").textContent = $("p-msg").textContent = "";
    show(true);
  };
  const mailto = (subject, body) => `mailto:${SAM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  // The email goes to Sam in English whatever language the player uses, so every entry arrives in one format.
  const report = (l = lang) => `Chez Fifi Aviary. ${t("As observed by {who}", { who: signed() || t("an anonymous birder", {}, l) }, l)} (${t("{n}% correct", { n: S.score }, l)})\n\n` + SUSPECTS.map(s => `${s} – ${S.guesses[s] ? named(S.guesses[s], l) : "?"}`).join("\n");
  $("copy").onclick = e => copy(e.currentTarget, report());
  $("mail").onclick = () => { $("f-msg").textContent = t("Press send in your email. No email app? Copy it to {to}", { to: SAM_EMAIL }); };
  $("save").onclick = async () => {
    const hold = t("Couldn’t save it here. Copy as text still works.");
    if (window.claude?.use) { // the claude.ai preview has its own way to save files
      try {
        const d = await window.claude.use("downloads");
        if (!d) throw 0;
        await d.save({ filename: sheet.name, data: sheet }); $("f-msg").textContent = t("Saved. You can attach it to your email.");
      } catch { $("f-msg").textContent = hold; }
      return;
    }
    const a = document.createElement("a");
    a.href = $("sheet").src; a.download = sheet.name; document.body.append(a); a.click(); a.remove();
    $("f-msg").textContent = t("Saved. You can attach it to your email.");
  };
  document.querySelectorAll("[data-notice]").forEach(b => b.onclick = () => $("notice").showModal());
  $("n-shut").onclick = () => $("notice").close();

  let sure;
  $("again").onclick = $("replay").onclick = e => {
    const b = e.currentTarget;
    clearTimeout(sure);
    const calmDown = () => { delete b.dataset.sure; b.textContent = t("Start over"); };
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t("Erase all?"); sure = setTimeout(calmDown, 3000); return; }
    calmDown(); S = fresh(); sheet = null; turnNo++; $("sheet").hidden = true; $("who").value = ""; document.body.classList.remove("opened"); location.hash = "start";
  };

  // Everything written into the page keeps its English original, so switching either way is exact.
  const words = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (const b of BIRDS) ES[b.name] = named(b.code, "es");
  while (walk.nextNode()) { const n = walk.currentNode, en = n.data.trim(); if (ES[en]) words.push(() => { n.data = n.data.replace(n.data.trim(), t(en)); }); }
  for (const a of ["aria-label", "alt", "placeholder"]) document.querySelectorAll(`[${a}]`).forEach(e => {
    const en = e.getAttribute(a), page = en.match(/^Page (\d) of 4$/);
    if (page) words.push(() => e.setAttribute(a, t("Page {n} of 4", { n: page[1] })));
    else if (ES[en]) words.push(() => e.setAttribute(a, t(en)));
  });
  function speak(l) {
    lang = l; document.documentElement.lang = l;
    words.forEach(f => f());
    for (const id of ["again", "replay"]) if (!$(id).dataset.sure) $(id).textContent = t("Start over");
    $("copy").textContent = t("Copy as text");
    document.querySelectorAll("[data-lang]").forEach(b => { b.textContent = l === "es" ? "English" : "Español"; b.lang = l === "es" ? "en" : "es"; });
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => {
    speak(lang === "es" ? "en" : "es");
    $("f-msg").textContent = $("p-msg").textContent = ""; sheet = null; // the picture is redrawn in the new language
    document.body.classList.add("opened");
    draw[current()]();
  });

  addEventListener("hashchange", () => show(true));
  // Nothing is stored: every visit starts at the cover with no matches.
  try { localStorage.removeItem("chez-fifi-aviary"); } catch {} // clears picks saved by earlier versions
  if (location.hash && location.hash !== "#leaders") location.hash = ""; // a shared link can open the leaderboard directly
  if (!BOARD.url) document.querySelectorAll(".go-board, #post-go").forEach(e => e.remove());
  $("who").value = "";
  speak(lang);
  show();
}
