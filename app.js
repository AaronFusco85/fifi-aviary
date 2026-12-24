{
  const $ = id => document.getElementById(id);
  const views = ["start", "welcome", "birds", "staff", "choose", "finish", "leaders"];
  const src = code => `birds/${code.toLowerCase()}.webp`;
  const bird = code => BIRDS.find(b => b.code === code);
  const fresh = () => ({ at: 0, guesses: {}, history: [], score: null, note: "", posted: "", peek: "" });
  let S = fresh();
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
      for (const t of $("bird-board").children) {
        const who = holder(t.dataset.code);
        t.querySelector(".tag").textContent = who || "";
        t.setAttribute("aria-label", bird(t.dataset.code).name + (who ? `, matched with ${who}` : ""));
      }
    },
    staff() {
      const n = Object.keys(S.guesses).length, sent = S.score !== null, done = n === SUSPECTS.length;
      $("s-sub").textContent = sent ? "Submitted. Your matches are final." : n ? "Tap a name to change it, or × to unmatch." : "Pick anyone, in any order.";
      SUSPECTS.forEach((s, i) => {
        const cell = $("staff-board").children[i], [tile, x] = cell.children, g = S.guesses[s], img = tile.querySelector("img");
        cell.classList.toggle("has", !!g);
        tile.disabled = sent; tile.setAttribute("aria-label", g ? `${s}, ${bird(g).name}. Change` : `${s}. Choose a bird`);
        tile.querySelector("em").hidden = !!g; img.hidden = !g;
        if (g && img.dataset.code !== g) { img.src = src(g); img.dataset.code = g; }
        tile.querySelector(".nm").textContent = g ? bird(g).name : "";
        x.hidden = !g || sent; x.setAttribute("aria-label", g ? `Unmatch ${s} and the ${bird(g).name}` : "");
      });
      $("s-note").textContent = S.note || (done ? "Everyone has a bird." : `${n} of ${SUSPECTS.length} matched.`);
      $("undo").hidden = sent || !S.note || !S.history.length;
      $("s-go").textContent = sent ? "See my score" : done ? "Submit my entry" : "Submit now";
      $("fill").hidden = sent || done; $("fill").textContent = n ? "Autofill the rest" : "Autofill all";
      $("s-go").classList.toggle("quiet", !sent && !done); $("s-go").hidden = !n;
    },
    choose() {
      const name = SUSPECTS[S.at], mine = S.guesses[name], owner = S.peek && holder(S.peek);
      $("c-title").textContent = `Which bird is ${name}?`;
      for (const t of $("choose-board").children) {
        const who = holder(t.dataset.code), on = t.dataset.code === mine;
        t.classList.toggle("on", on); t.classList.toggle("used", !!who && !on); t.classList.toggle("peek", t.dataset.code === S.peek);
        t.setAttribute("aria-pressed", on);
        t.setAttribute("aria-label", bird(t.dataset.code).name + (who && !on ? `, taken by ${who}` : ""));
        t.querySelector(".tag").textContent = who && !on ? who : "";
      }
      const shown = owner ? S.peek : mine; // a bird someone else already has is shown first, before anything changes
      $("c-img").hidden = !shown; if (shown) $("c-img").src = src(shown);
      $("c-now").textContent = owner ? `You already chose ${owner}` : mine ? `${name} is the ${bird(mine).name}` : "";
      $("c-note").textContent = owner ? `for the ${bird(S.peek).name}` : mine ? S.note || "Tap it again to unselect." : S.note || `Tap the bird that is ${name}.`;
      $("c-photos").hidden = !shown || !!owner;
      if (shown) { $("c-photos").href = photos(bird(shown)); $("c-photos").setAttribute("aria-label", `Google photos of the ${bird(shown).name}, opens in a new tab`); }
      $("remove").hidden = !shown; $("remove").textContent = owner ? `Keep ${owner}` : "Remove";
      $("onward").textContent = owner ? `Switch to ${name}` : mine ? "Done" : "Back to the staff"; $("onward").classList.toggle("quiet", !shown);
    },
    finish() {
      const n = Object.keys(S.guesses).length, sent = S.score !== null;
      $("f-title").textContent = sent ? "Congrats!" : "Submit your entry";
      $("f-sub").textContent = sent ? "Now you are officially a Chez Fifi Birder. Welcome to the CF Audubon Society."
        : n === SUSPECTS.length ? "All 35 matched. Once you submit, your matches are final."
        : `${n} of ${SUSPECTS.length} matched. Blanks count as wrong, and once you submit, your matches are final.`;
      $("form").hidden = sent; $("after").hidden = !sent; $("submit").disabled = !n;
      if (sent) { $("score").textContent = `${S.score}% correct`; $("post").hidden = !!S.posted; signing(); if (!sheet) makeSheet(); }
    },
    leaders() {
      const playing = Object.keys(S.guesses).length;
      $("l-back").textContent = S.score !== null ? "Back to my score" : playing ? "Back to my entry" : "Enter now";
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
    $("l-sub").textContent = list.children.length ? "" : "Consulting the records…";
    try {
      // The sheet keeps every score. Here each name counts once, at its best, and only the top ten show.
      const best = new Map(), same = s => s.trim().toLowerCase();
      for (const x of (await api(`?t=${Date.now()}`)).rows) if (!(best.get(same(x.name))?.score >= x.score)) best.set(same(x.name), x);
      const rows = [...best.values()].sort((a, b) => b.score - a.score), place = s => rows.findIndex(x => x.score === s) + 1; // ties share a place
      const mine = S.posted && best.get(same(S.posted));
      list.replaceChildren(...rows.slice(0, 10).map(x => {
        const li = document.createElement("li"), cells = [place(x.score), x.name, `${x.score}%`].map(t => Object.assign(document.createElement("span"), { textContent: t }));
        li.append(...cells); if (x === mine) li.className = "me";
        return li;
      }));
      $("l-sub").textContent = !rows.length ? "No entries yet. History awaits."
        : mine ? `${mine.score > S.score ? `Your best is still ${mine.score}%. ` : ""}You are number ${place(mine.score)} of ${rows.length}.`
        : rows.length > 10 ? `The top 10 of ${rows.length} entrants. No prize.` : `${rows.length} ${rows.length === 1 ? "entrant" : "entrants"} so far. No prize.`;
    } catch { $("l-sub").textContent = "The records couldn’t be reached. Try Refresh."; }
  }
  // The email carries whatever name is in the box.
  function signing() {
    if (BOARD.url) $("post-go").disabled = !signed();
    $("mail").href = mailto(`Aviary results: ${signed() || "an anonymous birder"}, ${S.score}%`, report());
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
      const day = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      write(`${name ? `As observed by ${name}` : "As observed by an anonymous birder"}, ${day}`, W / 2, 192, 38, "italic ");
      SUSPECTS.forEach((s, i) => {
        const cx = 60 + cw * (i % 5) + cw / 2, top = 226 + ch * Math.floor(i / 5), p = pics[i];
        if (p) {
          const k = Math.min((cw - 36) / p.width, 168 / p.height);
          x.globalCompositeOperation = "multiply";
          x.drawImage(p, cx - p.width * k / 2, top + 168 - p.height * k, p.width * k, p.height * k);
          x.globalCompositeOperation = "source-over";
        } else write("?", cx, top + 118, 76, "", cw, "#a8926c");
        write(s, cx, top + 207, 35, "", cw - 16);
        write(p ? `${bird(guesses[s]).name} (${guesses[s]})` : "No guess", cx, top + 235, 23, "italic ", cw - 12, "#6a5238");
      });
      write(`${Object.keys(guesses).length} of ${SUSPECTS.length} matched, ${S.score}% correct. No prize.`, W / 2, H - 62, 30, "italic ", W, "#6a5238");
      const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", .9));
      if (mine !== turnNo || !blob) return;
      sheet = new File([blob], `Chez Fifi Aviary - ${name.replace(/[^\p{L}\p{N} ._-]/gu, "") || "results"}.jpg`, { type: "image/jpeg" });
      const old = $("sheet").src; $("sheet").src = URL.createObjectURL(sheet); $("sheet").hidden = false;
      if (old) URL.revokeObjectURL(old);
      ready();
    } catch { if (mine === turnNo) $("f-msg").textContent = "The picture couldn’t be made here. Copy as text still works."; }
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
    $("place").textContent = who ? `You matched this one with ${who}` : `${at + 1} of ${BIRDS.length}`;
    $("prev").disabled = !at; $("next").disabled = at === BIRDS.length - 1;
  }
  const turn = (i, smooth) => track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !calm.matches ? "smooth" : "instant" });
  function look(code) {
    at = BIRDS.findIndex(b => b.code === code);
    $("look").showModal(); turn(at); label(); track.focus({ preventScroll: true });
  }
  track.innerHTML = BIRDS.map(b => `<div class="big"><img src="${src(b.code)}" alt="" loading="lazy"><div><p>Plate ${b.code}</p><h2>${b.name}</h2><a class="btn quiet" target="_blank" rel="noopener" href="${photos(b)}">See how this bird slays irl</a></div></div>`).join("");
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
    const was = b.dataset.was ??= b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; }
    setTimeout(() => b.textContent = was, 1800);
  }

  $("bird-board").onclick = e => { const b = e.target.closest(".tile"); if (b) look(b.dataset.code); };
  const open = i => { S.at = i; S.note = S.peek = ""; $("choose-board").scrollTop = 0; location.hash = "choose"; };
  function unmatch(name) {
    const was = bird(S.guesses[name]).name;
    assign(name, ""); S.note = `${name} is no longer the ${was}.`; show();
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
      assign(SUSPECTS[S.at], S.peek); S.peek = ""; S.note = `${from} needs a new bird now.`; show();
    } else { S.note = ""; location.hash = "staff"; }
  };
  $("fill").onclick = () => {
    const people = SUSPECTS.filter(s => !S.guesses[s]), spare = BIRDS.map(b => b.code).filter(c => !holder(c));
    for (let i = spare.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spare[i], spare[j]] = [spare[j], spare[i]]; }
    S.history = [...S.history, { guesses: { ...S.guesses }, at: S.at }].slice(-50);
    people.forEach((s, i) => { S.guesses[s] = spare[i]; });
    S.note = `Filled ${people.length} at random.`; show();
  };
  $("s-go").onclick = () => { location.hash = "finish"; };
  $("undo").onclick = () => { const h = S.history.pop(); if (h) { S.guesses = h.guesses; S.note = "Undone."; show(); } };
  let typing;
  $("who").oninput = () => { signing(); clearTimeout(typing); typing = setTimeout(makeSheet, 400); };
  $("post").onsubmit = async e => {
    e.preventDefault();
    const name = signed(), b = $("post-go"); if (!name || b.disabled) return;
    b.disabled = true; $("p-msg").textContent = "Posting…"; $("who").blur();
    try {
      const r = await api("", { method: "POST", body: JSON.stringify({ name, score: S.score }) });
      if (!r.ok) throw r.error;
      S.posted = r.name; $("p-msg").textContent = "Posted."; location.hash = "leaders";
    } catch { $("p-msg").textContent = "That didn’t post. Check your connection and try again."; b.disabled = false; }
  };
  $("l-again").onclick = loadBoard;
  $("submit").onclick = () => {
    if (!Object.keys(S.guesses).length) return;
    S.score = grade(); S.history = []; sheet = null; $("sheet").hidden = true; $("f-msg").textContent = $("p-msg").textContent = "";
    show(true);
  };
  const mailto = (subject, body) => `mailto:${SAM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  const report = () => `Chez Fifi Aviary, as observed by ${signed() || "an anonymous birder"} (${S.score}% correct)\n\n` + SUSPECTS.map(s => `${s} – ${S.guesses[s] ? bird(S.guesses[s]).name : "?"}`).join("\n");
  $("copy").onclick = e => copy(e.currentTarget, report());
  $("mail").onclick = () => { $("f-msg").textContent = `Press send in your email. No email app? Copy it to ${SAM_EMAIL}`; };
  $("save").onclick = async () => {
    const hold = "Couldn’t save it here. Copy as text still works.";
    if (window.claude?.use) { // the claude.ai preview has its own way to save files
      try {
        const d = await window.claude.use("downloads");
        if (!d) throw 0;
        await d.save({ filename: sheet.name, data: sheet }); $("f-msg").textContent = "Saved. You can attach it to your email.";
      } catch { $("f-msg").textContent = hold; }
      return;
    }
    const a = document.createElement("a");
    a.href = $("sheet").src; a.download = sheet.name; document.body.append(a); a.click(); a.remove();
    $("f-msg").textContent = "Saved. You can attach it to your email.";
  };
  document.querySelectorAll("[data-notice]").forEach(b => b.onclick = () => $("notice").showModal());
  $("n-shut").onclick = () => $("notice").close();

  let sure;
  $("again").onclick = $("replay").onclick = e => {
    const b = e.currentTarget;
    clearTimeout(sure);
    if (b.textContent === "Start over") { b.textContent = "Erase all?"; sure = setTimeout(() => b.textContent = "Start over", 3000); return; }
    b.textContent = "Start over"; S = fresh(); sheet = null; turnNo++; $("sheet").hidden = true; $("who").value = ""; document.body.classList.remove("opened"); location.hash = "start";
  };

  addEventListener("hashchange", () => show(true));
  // Nothing is stored: every visit starts at the cover with no matches.
  try { localStorage.removeItem("chez-fifi-aviary"); } catch {} // clears picks saved by earlier versions
  if (location.hash && location.hash !== "#leaders") location.hash = ""; // a shared link can open the leaderboard directly
  if (!BOARD.url) document.querySelectorAll(".go-board, #post-go").forEach(e => e.remove());
  $("who").value = "";
  show();
}
