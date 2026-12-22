{
  const $ = id => document.getElementById(id);
  const views = ["start", "welcome", "birds", "staff", "choose", "finish"];
  const src = code => `birds/${code.toLowerCase()}.webp`;
  const bird = code => BIRDS.find(b => b.code === code);
  const fresh = () => ({ at: 0, guesses: {}, history: [], score: null });
  let S = fresh();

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
  const HINTS = ["Is this bird a man or a woman?",
    "The bird’s relative size (say, next to a human) might be a clue. Or not ;)",
    "Close your eyes and channel the information. You could be a psychic!"];

  // Each bird belongs to one person at a time, so a new guess frees the old one.
  function assign(name, code) {
    S.history = [...S.history, { guesses: { ...S.guesses }, at: S.at }].slice(-50);
    const old = holder(code);
    if (old) delete S.guesses[old];
    if (code) S.guesses[name] = code; else delete S.guesses[name];
  }

  const card = (b, pressed, tag) => `<button class="bird${tag ? " used" : ""}" data-code="${b.code}"${pressed === undefined ? "" : ` aria-pressed="${pressed}"`}>
    <img src="${src(b.code)}" alt="" loading="lazy"><span><small>Plate ${b.code}</small>${b.name}</span>${tag ? `<i>${tag}</i>` : ""}</button>`;

  const draw = {
    start() {},
    welcome() {},
    birds() { $("bird-grid").innerHTML = BIRDS.map(b => card(b)).join(""); },
    staff() {
      const n = Object.keys(S.guesses).length;
      const done = n === SUSPECTS.length;
      const sent = S.score !== null;
      $("s-sub").textContent = sent ? "Submitted. Your matches are final." : done ? "Everyone has a bird. Time to submit."
        : n ? `${n} of ${SUSPECTS.length} have a bird. Who’s next?` : "Tap a person, then choose their bird.";
      $("undo").disabled = sent || !S.history.length; $("s-bar").hidden = !n;
      $("s-go").textContent = sent ? "See my score" : done ? "Submit my results" : `Finish with ${n} of ${SUSPECTS.length}`;
      $("staff-grid").innerHTML = SUSPECTS.map((s, i) => {
        const g = S.guesses[s];
        return `<button class="bird" data-i="${i}"${sent ? " disabled" : ""}>${g ? `<img src="${src(g)}" alt="">` : "<em>?</em>"}
          <span>${s}<small>${g ? bird(g).name : "Choose a bird"}</small></span></button>`;
      }).join("");
    },
    choose() {
      const name = SUSPECTS[S.at], mine = S.guesses[name];
      $("c-title").textContent = `Which bird is ${name}?`;
      $("c-sub").textContent = mine ? `Right now, ${bird(mine).name}. Tap another to change it.` : "Tap their bird.";
      $("hint").textContent = HINTS[S.at % HINTS.length];
      $("clear").hidden = !mine;
      $("choose-grid").innerHTML = BIRDS.map(b => card(b, b.code === mine, holder(b.code))).join("");
    },
    finish() {
      const n = Object.keys(S.guesses).length, sent = S.score !== null;
      $("f-title").textContent = sent ? "Congrats!" : "Submit your results";
      $("f-sub").textContent = sent ? "Now you are officially a Chez Fifi Birder. Welcome to the CF Audubon Society."
        : n === SUSPECTS.length ? "All 35 matched. Once you submit, your matches are final."
        : `${n} of ${SUSPECTS.length} matched. Blanks count as wrong, and once you submit, your matches are final.`;
      $("form").hidden = sent; $("after").hidden = !sent; $("submit").disabled = !signed() || !n;
      if (sent) { $("score").textContent = `${S.score}% correct`; if (!sheet) makeSheet(); }
    }
  };

  // The results sheet: one picture with every match, drawn in the browser.
  let sheet = null, turnNo = 0;
  const signed = () => $("who").value.trim().replace(/\s+/g, " ");
  const picture = code => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src(code); });
  function ready() { for (const id of ["share", "save"]) $(id).disabled = !sheet; }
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
      write(`${name ? `As observed by ${name}` : "As observed by"}${name ? `, ${day}` : " . . ."}`, W / 2, 192, 38, "italic ");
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
      let can = false; try { can = !window.claude && navigator.canShare?.({ files: [sheet] }); } catch {}
      $("share").hidden = !can; $("save").classList.toggle("quiet", !!can);
    } catch { if (mine === turnNo) $("f-msg").textContent = "The picture couldn’t be made here. Copy as text still works."; }
  }

  function current() {
    const v = location.hash.slice(1);
    return v === "choose" && S.score !== null ? "staff" : views.includes(v) ? v : "start";
  }
  let last = "start", staffY = 0;
  function show(moved) {
    const v = current();
    if ($("look").open) $("look").close();
    views.forEach(id => $(id).hidden = id !== v);
    draw[v]();
    if (moved) {
      // Coming back from a bird, return to the same spot in the staff list.
      if (v === "staff" && last === "choose") {
        scrollTo(0, staffY);
        $("staff-grid").children[S.at].focus({ preventScroll: true });
      } else { scrollTo(0, 0); $(v).querySelector("h1").focus({ preventScroll: true }); }
    }
    last = v;
  }

  // The closer look: one swipeable page per bird.
  const track = $("track");
  let at = 0;
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  function label() {
    $("place").textContent = `${at + 1} of ${BIRDS.length}`;
    $("prev").disabled = !at; $("next").disabled = at === BIRDS.length - 1;
  }
  const turn = (i, smooth) => track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !calm.matches ? "smooth" : "instant" });
  function look(code) {
    at = BIRDS.findIndex(b => b.code === code);
    $("look").showModal(); turn(at); label(); track.focus({ preventScroll: true });
  }
  track.innerHTML = BIRDS.map(b => `<div class="big"><img src="${src(b.code)}" alt="" loading="lazy"><div><p>Plate ${b.code}</p><h2>${b.name}</h2><a class="text" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(b.name.replace("Mike Tyson’s", "Mike Tyson") + " bird video")}">Google it and see how this bird slays irl</a></div></div>`).join("");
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

  $("bird-grid").onclick = e => { const b = e.target.closest(".bird"); if (b) look(b.dataset.code); };
  $("staff-grid").onclick = e => {
    const b = e.target.closest(".bird"); if (!b) return;
    S.at = +b.dataset.i; staffY = scrollY; location.hash = "choose";
  };
  $("choose-grid").onclick = e => {
    const b = e.target.closest(".bird"); if (!b) return;
    if (S.guesses[SUSPECTS[S.at]] !== b.dataset.code) assign(SUSPECTS[S.at], b.dataset.code);
    location.hash = "staff";
  };
  $("clear").onclick = () => { assign(SUSPECTS[S.at], ""); location.hash = "staff"; };
  $("undo").onclick = () => { const h = S.history.pop(); if (h) { S.guesses = h.guesses; show(); } };
  $("who").oninput = () => { $("submit").disabled = !signed() || !Object.keys(S.guesses).length; };
  $("form").onsubmit = e => {
    e.preventDefault();
    if (!signed() || !Object.keys(S.guesses).length) return;
    S.score = grade(); S.history = []; sheet = null; $("sheet").hidden = true; $("f-msg").textContent = "";
    $("who").blur(); show(true);
  };
  $("copy").onclick = e => copy(e.currentTarget, `Chez Fifi Aviary, as observed by ${signed()} (${S.score}% correct)\n` + SUSPECTS.map(s => `${s} – ${S.guesses[s] ? `${S.guesses[s]} (${bird(S.guesses[s]).name})` : "?"}`).join("\n"));
  $("share").onclick = async () => {
    try { await navigator.share({ files: [sheet], title: sheet.name }); $("f-msg").textContent = "Off it goes."; }
    catch (e) { if (e.name !== "AbortError") $("f-msg").textContent = "Couldn’t open sharing. Save it and send it yourself."; }
  };
  $("save").onclick = async () => {
    const hold = "Couldn’t save it. Press and hold the picture to save it instead.";
    if (window.claude?.use) { // the claude.ai preview has its own way to save files
      try {
        const d = await window.claude.use("downloads");
        if (!d) throw 0;
        await d.save({ filename: sheet.name, data: sheet }); $("f-msg").textContent = "Saved. Now send it to Sam.";
      } catch { $("f-msg").textContent = hold; }
      return;
    }
    const a = document.createElement("a");
    a.href = $("sheet").src; a.download = sheet.name; document.body.append(a); a.click(); a.remove();
    $("f-msg").textContent = "Saved. Now send it to Sam.";
  };
  let sure;
  $("again").onclick = $("replay").onclick = e => {
    const b = e.currentTarget;
    clearTimeout(sure);
    if (b.textContent === "Start over") { b.textContent = "Erase everything?"; sure = setTimeout(() => b.textContent = "Start over", 3000); return; }
    b.textContent = "Start over"; S = fresh(); sheet = null; turnNo++; $("sheet").hidden = true; $("who").value = ""; location.hash = "start";
  };

  addEventListener("hashchange", () => show(true));
  // Nothing is stored: every visit starts at the cover with no matches.
  try { localStorage.removeItem("chez-fifi-aviary"); } catch {} // clears picks saved by earlier versions
  if (location.hash) location.hash = "";
  $("who").value = "";
  show();
}
