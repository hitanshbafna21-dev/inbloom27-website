/* INBLOOM'27 site behaviour. Content comes from js/data.js. */
{
const D = window.INBLOOM, C = D.config;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- shared bits ---------- */
const PATHS = {
  dance: '<circle cx="12" cy="4" r="2"/><path d="M12 6v6l-4 4-1 5M12 12l4 3 1 6M7 9l5-1 5-3"/>',
  music: '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  theatre: '<path d="M3 4h8v6a4 4 0 0 1-8 0z"/><path d="M13 9h8v6a4 4 0 0 1-8 0z"/><path d="M5 7h1M8 7h1M15 12h1M18 12h1M5.5 10.5q1.5 1 3 0M15.5 16.5q1.5-1.2 3 0"/>',
  photography: '<rect x="2" y="7" width="20" height="13" rx="2"/><circle cx="12" cy="13.5" r="4"/><path d="M8 7l2-3h4l2 3"/>',
  finearts: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  literary: '<path d="M20 3C10 5 6 11 5 21M20 3c-1 6-5 10-11 11M9 14l-3-1"/>',
  fashion: '<path d="M12 7a2 2 0 1 1 2-2M12 7v2l-9 7a1 1 0 0 0 .7 1.8h16.6A1 1 0 0 0 21 16l-9-7"/>',
  mgmt: '<path d="M3 10h18v10H3z"/><path d="M3 10l1-5 16-1 1 5M8 5l2 4.6M13 4.6l2 4.8"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  projector: '<circle cx="7" cy="6" r="3"/><circle cx="15" cy="6" r="3"/><rect x="3" y="10" width="13" height="8" rx="1"/><path d="M16 12l5-2v8l-5-2"/>',
  reel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="7" r="2"/><circle cx="16.5" cy="13.5" r="2"/><circle cx="7.5" cy="13.5" r="2"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  heart: '<path d="M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z"/>',
  popcorn: '<path d="M6 9l2 13h8l2-13z"/><path d="M6 9a3 3 0 0 1 3-4 3 3 0 0 1 6 0 3 3 0 0 1 3 4"/><path d="M10 9l.5 13M14 9l-.5 13"/>',
  screen: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4M10 8l5 2.5-5 2.5z"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${PATHS[k] || ""}</svg>`;
const COLORS = { dance: "#d6457c", music: "#2a63c4", media: "#0f8b8d", theatre: "#a3222a", literary: "#6a4bb0", debate: "#4f6b1e",
  art: "#e07a1f", fashion: "#b5306e", prm: "#8a5a18", finance: "#3d5a73", photography: "#0f8b8d", finearts: "#e07a1f", mgmt: "#8a5a18" };
const cat = Object.fromEntries(D.categories.map(c => [c.id, c]));
const DAY = { 0: "Date TBA", 1: "12 Feb 2027", 2: "13 Feb 2027" };
const t12 = hm => { if (!hm) return "TBA"; const [h, m] = hm.split(":").map(Number); return ((h % 12) || 12) + ":" + String(m).padStart(2, "0") + " " + (h >= 12 ? "PM" : "AM"); };
const byId = id => D.events.find(e => e.id === id);
const sortEv = (a, b) => (a.day || 9) - (b.day || 9) || (a.time || "99").localeCompare(b.time || "99");
const when = e => !e.day ? "Date and time TBA" : e.time ? `${DAY[e.day]}, ${t12(e.time)}` : `${DAY[e.day]}, time TBA`;
const edTag = e => e.edition ? `<span class="ed-tag" title="From the ${esc(e.edition)} lineup">${esc(e.edition.replace("INBLOOM", ""))}</span>` : "";

/* ---------- ticker ---------- */
function renderTicker() {
  const run = D.announcements.map(a => `<span>${esc(a)}</span>`).join("");
  $("#tickerRun").innerHTML = run + D.announcements.map(a => `<span aria-hidden="true">${esc(a)}</span>`).join("");
}

/* ---------- loader (film leader) ---------- */
const loader = $("#loader");
const ready = () => { loader.classList.add("gone"); document.body.classList.add("ready"); };
let seen = false; try { seen = sessionStorage.getItem("ib27-seen") === "1"; sessionStorage.setItem("ib27-seen", "1"); } catch (e) {}
if (reduce || seen) ready();
else {
  let n = 3; const cnt = $(".lcount", loader);
  const tm = setInterval(() => { n--; if (n > 0) cnt.textContent = n; else { clearInterval(tm); ready(); } }, 620);
  $(".skip", loader).addEventListener("click", () => { clearInterval(tm); ready(); });
}

/* ---------- routing ---------- */
const PAGES = ["home", "about", "events", "schedule", "register", "gallery", "team", "contact", "admin"];
const NAMES = { home: "Home", about: "About", events: "Events", schedule: "Schedule", register: "Registration", gallery: "Gallery", team: "Team", contact: "Contact", admin: "Organiser login" };
const curtain = $(".curtain"), route = $("#route"), burger = $(".burger");
let current = null;
const want = () => { const h = location.hash.slice(1); return PAGES.includes(h) ? h : "home"; };
function show(name, animate) {
  if (name === current) return;
  const go = () => {
    $$(".page").forEach(p => p.classList.toggle("on", p.id === name));
    $$(".route a").forEach(a => a.getAttribute("href") === "#" + name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    current = name;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = name === "home" ? "INBLOOM'27" : `${NAMES[name]} | INBLOOM'27`;
    watchReveals();
    if (name === "admin") window.IBConsole?.open();
  };
  if (animate && !reduce) {
    curtain.classList.add("shut");
    setTimeout(() => { go(); requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.remove("shut"))); }, 360);
  } else go();
}
addEventListener("hashchange", () => show(want(), true));
const closeMenu = () => { route.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open"); };
burger.addEventListener("click", () => { const o = route.classList.toggle("open"); burger.setAttribute("aria-expanded", String(o)); document.body.classList.toggle("menu-open", o); });
route.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
$$(".route li").forEach((li, i) => li.style.setProperty("--i", i));

/* ---------- dark mode ---------- */
function setTheme(t, save) {
  const dark = t === "dark", root = document.documentElement;
  dark ? root.dataset.theme = "dark" : delete root.dataset.theme;
  $$("[data-theme-toggle]").forEach(b => {
    b.setAttribute("aria-pressed", String(dark));
    if (b.classList.contains("theme-t")) b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    const l = b.querySelector(".rf-label"); if (l) l.textContent = dark ? "Light mode" : "Dark mode";
  });
  $('meta[name="theme-color"]')?.setAttribute("content", dark ? "#08080b" : "#0d0d0d");
  if (save) try { localStorage.setItem("ib27-theme", t); } catch (e) {}
}
setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
document.addEventListener("click", e => {
  if (!e.target.closest("[data-theme-toggle]")) return;
  document.documentElement.classList.add("theme-anim");
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
  setTimeout(() => document.documentElement.classList.remove("theme-anim"), 450);
});

/* ---------- scroll progress + back to top ---------- */
{
  const bar = $("#progBar"), top = $("#toTop"), ring = $("#ttRing"), C = 2 * Math.PI * 21;
  ring.style.strokeDasharray = C;
  let ticking = false;
  const upd = () => {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    bar.style.transform = `scaleX(${p})`;
    ring.style.strokeDashoffset = C * (1 - p);
    top.classList.toggle("show", scrollY > 600);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener("resize", upd); addEventListener("hashchange", () => setTimeout(upd, 400));
  top.addEventListener("click", () => { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); $(".mark")?.focus({ preventScroll: true }); });
  upd();
}
addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

/* ---------- reveals ---------- */
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .15 }) : null;
// lists fade in one after another as they scroll into view
const STAGGER = "#homeCats > .genre, #homeEvents > .erow, #evGrid > .erow, .facts > div, .flaps > div, #aboutCats > *, #teamWrap .pc, #faqs > details, #clist > *, .tba-row, .timeline > *, .who > div, .steps > li";
function watchReveals() {
  $$(".page.on").forEach(pg => {
    const seen = new Map();
    $$(STAGGER, pg).forEach(el => {
      if (el.classList.contains("in")) return;
      const k = el.parentElement, n = seen.get(k) || 0; seen.set(k, n + 1);
      el.classList.add("reveal", "stg"); el.style.setProperty("--d", Math.min(n, 12));
    });
  });
  $$(".page.on .reveal:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));
}

/* ---------- events: names cloud + list ---------- */
const TIER = { flagship: "f", "2": "l2", "1": "l1" };
const tierOf = e => TIER[e.tier] ? e.tier : "2";
const row = e => `
<button type="button" class="erow" style="--c:${COLORS[e.category]}" data-open="${esc(e.id)}">
  <span class="en"><b>${esc(e.title)}</b>${e.sub ? `<span class="en-sub">${esc(e.sub)}</span>` : ""}<i style="--w:56%"></i><small>${esc(e.id)}${e.placeholder ? " &middot; details TBC" : ""}${e.edition ? ` &middot; ${esc(e.edition)} lineup` : ""}</small></span>
  <span>${esc(cat[e.category]?.name)}<em>Category</em></span>
  <span>${when(e)}<em>Day and time &middot; subject to change</em></span>
  <span>${esc(e.teamSize)}<em>Team size</em></span>
  <span>${esc(e.venue)}<em>Venue</em></span>
</button>`;
let fCat = "all", fQ = "", view = "names";
function renderChips() {
  const all = [{ id: "all", name: "All" }, ...D.categories];
  $("#chips").innerHTML = all.map(c => {
    const n = c.id === "all" ? D.events.length : D.events.filter(e => e.category === c.id).length;
    return `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === fCat}">${esc(c.name)}<sup>${n}</sup></button>`;
  }).join("");
}
function renderEvents() {
  const q = fQ.trim().toLowerCase();
  const list = D.events.filter(e => (fCat === "all" || e.category === fCat) &&
    (!q || [e.title, e.sub, e.id, cat[e.category]?.name, e.description, e.venue].join(" ").toLowerCase().includes(q))).sort(sortEv);
  $("#evTotal").textContent = D.events.length;
  const g = $("#evGrid");
  g.className = view === "names" ? "names" : "evlist";
  if (!list.length) g.innerHTML = `<p class="empty">No events match that. Try another category or search.</p>`;
  else if (view === "names") g.innerHTML = list.map(e => `<button type="button" class="nm l2" style="--c:${COLORS[e.category]}" data-open="${esc(e.id)}">${esc(e.title)}${e.placeholder ? '<span class="ph-tag">TBC</span>' : ""}</button>`).join('<i class="sl" aria-hidden="true"> / </i>');
  else g.innerHTML = list.map(row).join("");
  $("#evCount").textContent = `${list.length} event${list.length === 1 ? "" : "s"} shown`;
}
$("#chips").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; fCat = b.dataset.cat; renderChips(); renderEvents(); });
$("#evSearch").addEventListener("input", e => { fQ = e.target.value; renderEvents(); });
$(".seg2").addEventListener("click", e => {
  const b = e.target.closest("[data-view]"); if (!b) return;
  view = b.dataset.view; $$(".seg2 button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); renderEvents();
});

/* ---------- event dialog ---------- */
const modal = $("#evModal");
function openEvent(id) {
  const e = byId(id); if (!e) return;
  const tbc = e.placeholder ? ' <span class="tbc">TBC</span>' : "";
  $("#mBody").innerHTML = `
    <span class="tk-cat" style="--c:${COLORS[e.category]}">${esc(cat[e.category]?.name)}</span>
    <h2 class="m-title" id="mTitle">${esc(e.title)}${tbc}</h2>${e.sub ? `<p class="m-sub">${esc(e.sub)}</p>` : ""}
    <dl class="m-meta">
      <div><dt>Date</dt><dd>${e.day ? DAY[e.day] : "To be announced"} <em class="stc">Subject to change</em></dd></div>
      <div><dt>Time</dt><dd>${e.time ? `${t12(e.time)} to ${t12(e.end)}` : "To be announced"} <em class="stc">Subject to change</em></dd></div>
      <div><dt>Venue</dt><dd>${esc(e.venue)}</dd></div>
      <div><dt>Format</dt><dd>${esc(e.format)}</dd></div>
      <div><dt>Team size</dt><dd>${esc(e.teamSize)}</dd></div>
      <div><dt>Event code</dt><dd>${esc(e.id)}</dd></div>
    </dl>
    ${e.edition ? `<p class="m-ed">This is the ${esc(e.edition)} version of the event, shown until the INBLOOM'27 lineup is out. Rules, team sizes and formats may change.</p>` : ""}
    <p>${esc(e.description)}</p>
    <h3 class="m-h">Rules and guidelines</h3>
    <ol class="m-rules">${e.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ol>
    ${cat[e.category].guidelines?.length ? `<h3 class="m-h">General guidelines for ${esc(cat[e.category].name)}</h3><ul class="m-rules m-gen">${cat[e.category].guidelines.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
    <button type="button" class="btn solid" data-reg="${esc(e.id)}">Register for this event</button>`;
  modal.showModal();
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]"); if (o) { openEvent(o.dataset.open); return; }
  const r = e.target.closest("[data-reg]"); if (r) { if (modal.open) modal.close(); picked.add(r.dataset.reg); $("#regCat").value = "all"; renderPick(); location.hash = "register"; return; }
  const c = e.target.closest("[data-close]"); if (c) c.closest("dialog").close();
  const go = e.target.closest("[data-gocat]"); if (go) { fCat = go.dataset.gocat; renderChips(); renderEvents(); location.hash = "events"; }
});
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

/* ---------- home ---------- */
$("#factCats").textContent = D.categories.length;
const edCard = e => `<article class="ed reveal">${e.photo
  ? `<button type="button" class="ed-pic has-img" data-poster="${esc(e.photo)}" data-cap="${esc(e.name + (e.theme ? ": " + e.theme : ""))}" aria-label="View the ${esc(e.name)} poster"><img src="${esc(e.photo)}" alt="${esc(e.name)} poster${e.theme ? ", " + esc(e.theme) : ""}" loading="lazy"><span class="ed-zoom">View poster</span></button>`
  : `<div class="ed-pic ph"><span>Photos to be added</span></div>`}
  <h3>${esc(e.name)}</h3>${e.theme ? `<p class="ed-theme">${esc(e.theme)}${e.tagline ? `<span>${esc(e.tagline)}</span>` : ""}</p>` : ""}
  ${e.dates ? `<p class="ed-when">${esc(e.dates)}${e.where ? ` &middot; ${esc(e.where)}` : ""}</p>` : ""}<p>${esc(e.note)}</p></article>`;
document.addEventListener("click", e => {
  const b = e.target.closest("[data-poster]"); if (!b) return;
  $("#lbBody").innerHTML = `<img src="${esc(b.dataset.poster)}" alt="${esc(b.dataset.cap)} poster"><p>${esc(b.dataset.cap)}</p>`;
  $("#lightbox").showModal();
});
const nowCard = `<article class="ed now reveal"><a class="ed-pic now-pic" href="#events" aria-label="INBLOOM'27 events"><img src="assets/inbloom27-poster.webp" alt="" loading="lazy"><span class="now-shade" aria-hidden="true"></span><span class="ed-dot">Now showing</span><span class="now-foot"><span class="now-tag">Qala Se Kirdaar Tak</span><b class="ed-out">12-13 February</b></span></a><h3>2027 <a href="#events" aria-hidden="true" tabindex="-1">&#8599;</a></h3><p>12 &amp; 13 February &middot; Pune Lavasa Campus <em class="stc">Subject to change</em></p></article>`;
function renderHome() {
  $("#factEvents").textContent = D.events.length;
  $("#homeCats").innerHTML = D.categories.map(c => {
    const n = D.events.filter(e => e.category === c.id).length;
    return `<button type="button" class="genre" style="--c:${COLORS[c.id]}" data-gocat="${c.id}">${esc(c.name)}<sup>${n}</sup></button>`;
  }).join('<i aria-hidden="true">/</i>');
  const picks = [...D.events].sort(sortEv);
  const seen = new Set(), top = picks.filter(e => !seen.has(e.category) && seen.add(e.category)).slice(0, 4);
  $("#homeEvents").innerHTML = top.map(row).join("") || `<p class="empty">Event list coming soon.</p>`;
}
$("#homeEditions").innerHTML = nowCard + D.editions.slice(0, 2).map(edCard).join("");
{
  const fr = (D.eras || []).map(e => `<div class="era${e.now ? " now" : ""}">${icon(e.icon)}<b>${esc(e.year)}</b><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div>`).join("");
  $("#erasRun").innerHTML = fr + fr.replace(/class="era/g, 'aria-hidden="true" class="era');
}

{
  const start = new Date(C.start).getTime(), el = $("#countdown"), last = {};
  const tick = () => {
    let s = Math.max(0, Math.floor((start - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    for (const k in v) {
      const b = $(`[data-u="${k}"]`, el), txt = String(v[k]).padStart(2, "0");
      if (last[k] !== txt) { b.textContent = txt; if (last[k] !== undefined && !reduce) { b.classList.remove("flip"); void b.offsetWidth; b.classList.add("flip"); } last[k] = txt; }
    }
  };
  tick(); setInterval(tick, 1000);
}

/* ---------- about ---------- */
$("#aboutCats").innerHTML = D.categories.map(c => `
  <div class="hl" style="--c:${COLORS[c.id]}"><h4>${esc(c.name)}</h4><p>${esc(c.blurb)}</p></div>`).join("");
$("#editions").innerHTML = D.editions.map(edCard).join("");

/* ---------- schedule: by day, grouped by time slot, filter by venue ---------- */
let day = 1, venue = "all";
function renderDay() {
  const dayList = D.events.filter(e => e.day === day);
  const venues = [...new Set(dayList.map(e => e.venue))].sort();
  if (venue !== "all" && !venues.includes(venue)) venue = "all";
  $("#venueSel").innerHTML = `<option value="all">All venues</option>` + venues.map(v => `<option value="${esc(v)}"${v === venue ? " selected" : ""}>${esc(v)}</option>`).join("");
  const list = dayList.filter(e => venue === "all" || e.venue === venue).sort(sortEv);
  $("#schedMeta").textContent = dayList.length ? `${dayList.length} event${dayList.length === 1 ? "" : "s"} across ${venues.length} venue${venues.length === 1 ? "" : "s"}` : `No timings yet for this day. ${D.events.filter(e => !e.day).length} events waiting for a slot.`;
  const slots = [];
  for (const e of list) { const s = slots.find(x => x.t === e.time); s ? s.evs.push(e) : slots.push({ t: e.time, evs: [e] }); }
  $("#timeline").innerHTML = slots.length ? slots.map((s, i) => {
    const [hm, ap] = t12(s.t).split(" ");
    return `<div class="slot" style="--i:${i}"><time>${hm}<small>${ap}</small></time><div class="slot-evs">${s.evs.map(e => `
      <button type="button" class="se" style="--c:${COLORS[e.category]}" data-open="${esc(e.id)}"><em>${esc(e.venue)}</em><b>${esc(e.title)}</b>
      <span>${t12(e.time)} to ${t12(e.end)} &middot; ${esc(cat[e.category]?.name)}${e.placeholder ? '<span class="tbc">TBC</span>' : ""}</span></button>`).join("")}</div></div>`;
  }).join("") : tbaBlock();
}
function tbaBlock() {
  const tba = D.events.filter(e => !e.day || !e.time);
  if (!tba.length) return `<p class="empty">Nothing scheduled here yet.</p>`;
  const byCat = D.categories.map(c => [c, tba.filter(e => e.category === c.id)]).filter(([, l]) => l.length);
  return `<div class="tba"><p class="tba-h"><b>Timings aren't out yet.</b> These are last year's events, waiting for INBLOOM'27 slots and venues. Tap one for its rules.</p>
    ${byCat.map(([c, l]) => `<div class="tba-row" style="--c:${COLORS[c.id]}"><h4>${esc(c.name)}</h4><div>${l.map(e => `<button type="button" class="se" data-open="${esc(e.id)}"><em>${esc(e.venue)}</em><b>${esc(e.title)}</b><span>${esc(e.sub || e.format)} &middot; team: ${esc(e.teamSize)}</span></button>`).join("")}</div></div>`).join("")}</div>`;
}
$(".days").addEventListener("click", e => {
  const b = e.target.closest("[data-day]"); if (!b) return;
  day = +b.dataset.day;
  $$(".days [role=tab]").forEach(t => t.setAttribute("aria-selected", String(t === b)));
  renderDay();
});
$("#venueSel").addEventListener("change", e => { venue = e.target.value; renderDay(); });

/* ---------- registration: contingent (CC) or non-contingent (individual) ---------- */
const form = $("#regForm"), picked = new Set();
let method = "prnc";
const RS = () => IB.siteSettings;
// Two packages, both priced per person: registration only, or registration + accommodation.
function heads() {
  if (method === "cc") return Math.max(0, Math.floor(+form.elements.ccSize.value || 0));
  return form.querySelector("[name=mode]:checked")?.value === "Team" ? 1 + form.elements.members.value.split("\n").filter(x => x.trim()).length : 1;
}
function pkgCalc() {
  const st = RS(), n = heads(), acc = st.accOn && form.querySelector("[name=pkg]:checked")?.value === "acc";
  const group = method === "cc" || n > 1;
  let accN = acc ? (group ? Math.floor(+form.elements.accN.value || 0) : 1) : 0;
  accN = Math.max(0, Math.min(accN, n));
  return { n, acc, group, accN, total: (n - accN) * (+st.feeReg || 0) + accN * (+st.feeAcc || 0) };
}
const inr = n => "₹" + Number(n).toLocaleString("en-IN");
$("#regCat").innerHTML = `<option value="all">All categories</option>` + D.categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
$("#modeNote").textContent = C.registrationEndpoint ? "Your registration goes straight to the Student Welfare Office."
  : "Preview build: registrations are kept in this browser only until the SWO connects the official form.";
function renderPick() {
  for (const id of [...picked]) if (!byId(id)) picked.delete(id);
  const k = $("#regCat").value;
  $("#evPick").innerHTML = D.events.filter(e => k === "all" || e.category === k).sort(sortEv).map(e => `
    <label><input type="checkbox" value="${esc(e.id)}" ${picked.has(e.id) ? "checked" : ""}><span>${esc(e.title)}<small>${esc(e.id)} &middot; ${esc(cat[e.category]?.name)} &middot; ${when(e)}</small></span></label>`).join("");
  pickedText();
}
const entriesN = new Map();
const entryWord = n => n === 1 ? "1 entry" : `${n} entries`;
function pickedText() {
  const el = $("#picked");
  if (!picked.size) { el.textContent = "No events selected yet."; el.classList.remove("pk-list"); return; }
  if (method !== "cc") { el.classList.remove("pk-list"); el.textContent = `Selected (${picked.size}): ${[...picked].map(id => byId(id)?.title || id).join(", ")}`; return; }
  const max = RS().perEventMax;
  el.classList.add("pk-list");
  el.innerHTML = `<span class="pk-h">How many teams or entries is your college sending to each event?</span>` + [...picked].sort().map(id => {
    const n = Math.min(entriesN.get(id) || 1, max);
    return `<span class="pk"><b>${esc(byId(id)?.title || id)}</b><label><span class="sr">Entries for ${esc(byId(id)?.title || id)}</span><select data-entries="${esc(id)}">${Array.from({ length: max }, (_, i) => `<option value="${i + 1}"${i + 1 === n ? " selected" : ""}>${entryWord(i + 1)}</option>`).join("")}</select></label></span>`;
  }).join("");
}
$("#picked").addEventListener("change", e => { const t = e.target.closest("[data-entries]"); if (t) entriesN.set(t.dataset.entries, +t.value); });
async function renderMethod() {
  const st = RS(), on = st.methods || { cc: true, prnc: true };
  if (!on[method]) method = on.cc ? "cc" : "prnc";
  $$("#methods [data-method]").forEach(b => { b.hidden = !on[b.dataset.method]; b.setAttribute("aria-pressed", String(b.dataset.method === method)); });
  form.dataset.method = method;
  $("#evLegendReg").textContent = method === "cc" ? "Events your contingent will enter" : "Your events";
  pickedText();
  $("#teamHint").textContent = `Teams can have ${st.teamMin} to ${st.teamMax} members, including you.`;
  $("#elig").innerHTML = st.elig === "college" && st.domains.length
    ? `<p><b>Only college email addresses can register.</b></p><p class="chips2">${st.domains.map(d => `<span class="ok">Allowed: @${esc(d)}</span>`).join("")}<span class="no">Not allowed: @gmail.com and other personal email</span></p>` : "";
  renderPay();
}
let qrFor = "";
async function renderPay() {
  const st = RS(), c = pkgCalc(), fee = c.total, price = v => +v ? `${inr(v)} per person` : "Fee to be announced";
  $("#pkgRegPrice").textContent = price(st.feeReg);
  $("#pkgAccPrice").textContent = price(st.feeAcc);
  $("#pkgAccCard").hidden = !st.accOn;
  if (!st.accOn && form.querySelector("[name=pkg]:checked")?.value === "acc") form.querySelector("[name=pkg][value=reg]").checked = true;
  $("#accNBox").hidden = !(c.acc && c.group);
  $("#accNLabel").textContent = method === "cc" ? `How many of your ${c.n || ""} students need accommodation?`.replace("  ", " ") : `How many of your ${c.n} team members need accommodation?`;
  $("#pkgTotal").innerHTML = fee ? `Total: <b>${inr(fee)}</b> <span>${[c.n - c.accN ? `${c.n - c.accN} &times; ${inr(st.feeReg || 0)} registration` : "", c.accN ? `${c.accN} &times; ${inr(st.feeAcc || 0)} with stay` : ""].filter(Boolean).join(" + ")}</span>`
    : (+st.feeReg || +st.feeAcc) ? "" : "Fees will be announced by the SWO. You can register now and pay once they're confirmed.";
  $("#payFs").hidden = !fee;
  $("#feeBox").hidden = !!fee;
  if (fee) {
    $("#payAmt").textContent = inr(fee);
    $("#payKind").textContent = `Paid entry · UPI · ${c.acc ? "registration + accommodation" : "registration only"}`;
    $("#payUpi").textContent = st.upiId ? `UPI ID: ${st.upiId}${st.upiName ? " (" + st.upiName + ")" : ""}` : "The SWO's UPI ID will appear here soon.";
    const q = $("#payQr");
    if (st.upiId && window.IBConsole) {
      const link = `upi://pay?pa=${encodeURIComponent(st.upiId)}&pn=${encodeURIComponent(st.upiName || "INBLOOM27")}&am=${fee}&cu=INR&tn=${encodeURIComponent("INBLOOM27 " + (method === "cc" ? "contingent" : "individual"))}`;
      if (link !== qrFor) { qrFor = link; q.textContent = ""; try { q.innerHTML = await window.IBConsole.qrSvg(link); } catch (e) { q.textContent = "QR unavailable"; } }
    } else { qrFor = ""; q.innerHTML = `<span>UPI QR coming soon</span>`; }
  }
}
$("#methods").addEventListener("click", e => { const b = e.target.closest("[data-method]"); if (!b) return; method = b.dataset.method; $("#regErr").textContent = ""; renderMethod(); });
$("#regCat").addEventListener("change", renderPick);
$("#evPick").addEventListener("change", e => { const c = e.target; c.checked ? picked.add(c.value) : picked.delete(c.value); pickedText(); });
form.addEventListener("change", e => {
  if (e.target.name === "mode") $("#teamBox").hidden = e.target.value !== "Team";
  if (e.target.name === "pkg" && e.target.value === "acc" && !form.elements.accN.value) form.elements.accN.value = heads() || "";
  if (["mode", "pkg"].includes(e.target.name)) renderPay();
});
form.addEventListener("input", e => { if (["ccSize", "members", "accN"].includes(e.target.name)) renderPay(); });
form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));

const cleanPhone = v => v.replace(/[\s()-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
const okMobile = v => /^[6-9]\d{9}$/.test(cleanPhone(v || ""));
const okMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim());
const domainOk = v => { const st = RS(); if (st.elig !== "college" || !st.domains.length) return true; const d = (v || "").trim().toLowerCase().split("@")[1] || ""; return st.domains.some(x => d === x || d.endsWith("." + x)); };
let draft = null;
form.addEventListener("submit", e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form)), bad = [], st = RS(), pk = pkgCalc(), fee = pk.total;
  const mark = (n, ok, msg) => { const el = form.elements[n]; if (!ok) { el?.setAttribute("aria-invalid", "true"); bad.push(msg); } };
  const val = n => (f[n] || "").trim();
  let rows;
  if (method === "cc") {
    mark("ccCollege", val("ccCollege").length > 1, "your college name");
    const size = +val("ccSize");
    mark("ccSize", size >= 1 && size <= st.ccMax, `a contingent size between 1 and ${st.ccMax}`);
    mark("clName", val("clName").length > 1, "the CL's name");
    mark("clEmail", okMail(f.clEmail), "a valid CL email");
    if (okMail(f.clEmail)) mark("clEmail", domainOk(f.clEmail), "a college email address for the CL");
    mark("clPhone", okMobile(f.clPhone), "a 10-digit CL mobile number");
    [1, 2].forEach(i => { if (val("acl" + i)) mark("acl" + i + "p", okMobile(f["acl" + i + "p"]), `a 10-digit mobile for ACL ${i}`); });
  } else {
    mark("name", val("name").length > 1, "your full name");
    mark("college", val("college").length > 1, "your college name");
    mark("email", okMail(f.email), "a valid email address");
    if (okMail(f.email)) mark("email", domainOk(f.email), "your college email address");
    mark("phone", okMobile(f.phone), "a 10-digit mobile number");
    if (f.mode === "Team") {
      mark("team", val("team").length > 0, "a team name");
      const n = 1 + val("members").split("\n").map(x => x.trim()).filter(Boolean).length;
      mark("members", n >= st.teamMin && n <= st.teamMax, `between ${st.teamMin} and ${st.teamMax} team members in total (you have ${n})`);
    }
  }
  if (!picked.size) bad.push("at least one event");
  if (pk.acc && pk.group) mark("accN", +form.elements.accN.value >= 1 && +form.elements.accN.value <= pk.n, `how many people need accommodation (1 to ${pk.n || "your group size"})`);
  if (method !== "cc" && picked.size && okMail(f.email)) {
    const mail = val("email").toLowerCase(), team = f.mode === "Team" ? val("team").toLowerCase() : "";
    const clash = store.get("ib27-registrations", []).filter(r => r.type === "PRNC" && String(r.email || "").toLowerCase() === mail && String(r.team || "").toLowerCase() === team)
      .flatMap(r => r.events || []).filter(id => picked.has(id));
    if (clash.length) {
      $("#regErr").textContent = team
        ? `The team "${val("team")}" is already registered with this email for ${[...new Set(clash)].map(id => byId(id)?.title || id).join(", ")}. Registering a second team? Give it a different team name.`
        : `You're already registered solo for ${[...new Set(clash)].map(id => byId(id)?.title || id).join(", ")}. To enter a team instead, choose Team and add a team name.`;
      return;
    }
  }
  if (fee) mark("utr", /^\d{12}$/.test(val("utr").replace(/\s/g, "")), "the 12-digit UTR number from your UPI payment");
  if (!f.agree) bad.push("the confirmation tick box");
  if (bad.length) { $("#regErr").textContent = "Please add " + bad.join(", ") + "."; (form.querySelector("[aria-invalid=true]") || $("#regErr")).focus?.(); return; }
  $("#regErr").textContent = "";
  const events = [...picked].sort(), entries = method === "cc" ? Object.fromEntries(events.map(id => [id, Math.min(entriesN.get(id) || 1, RS().perEventMax)])) : null;
  const evText = events.map(id => `${byId(id)?.title} (${id})${entries && entries[id] > 1 ? `, ${entries[id]} entries` : ""}`).join("; "), utr = val("utr").replace(/\s/g, "");
  if (method === "cc") {
    const acls = [1, 2].map(i => ({ name: val("acl" + i), phone: cleanPhone(val("acl" + i + "p")) })).filter(a => a.name);
    draft = { type: "CC", college: val("ccCollege"), size: +val("ccSize"), cl: { name: val("clName"), email: val("clEmail"), phone: cleanPhone(val("clPhone")) }, acls,
      members: val("ccMembers"), events, entries, fee, utr, pay: fee ? "pending" : "free", name: val("clName") };
    rows = [["Registering as", "Contingent (CC)"], ["College", draft.college], ["Contingent size", draft.size], ["CL", `${draft.cl.name}, ${draft.cl.email}, ${draft.cl.phone}`],
      ["ACLs", acls.map(a => `${a.name} (${a.phone})`).join(", ") || "None"], ["Events", evText]];
  } else {
    draft = { type: "PRNC", name: val("name"), college: val("college"), email: val("email"), phone: cleanPhone(val("phone")), mode: f.mode,
      team: f.mode === "Team" ? val("team") : "", members: f.mode === "Team" ? val("members") : "", events, fee, utr, pay: fee ? "pending" : "free" };
    rows = [["Registering as", "Non-contingent (individual)"], ["Name", draft.name], ["College", draft.college], ["Email", draft.email], ["Mobile", draft.phone],
      ["Events", evText], ["Entry", draft.team ? `Team: ${draft.team}` : "Solo"]];
  }
  const pkgText = pk.acc ? `Registration + accommodation${pk.group ? ` (${pk.accN} of ${pk.n} staying)` : ""}` : "Registration only";
  Object.assign(draft, { pkg: pk.acc ? "acc" : "reg", accN: pk.accN, heads: pk.n });
  rows.push(["Package", pkgText]);
  if (fee) rows.push(["Payment", `${inr(fee)} by UPI, UTR ${utr}`]);
  $("#reviewList").innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  form.hidden = true; $("#methods").hidden = true; $("#regReview").hidden = false; $("#regBox").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
});
$("#regEdit").addEventListener("click", () => { $("#regReview").hidden = true; form.hidden = false; $("#methods").hidden = false; });
$("#regConfirm").addEventListener("click", async () => {
  const btn = $("#regConfirm"); btn.disabled = true;
  const id = (draft.type === "CC" ? "CC27-" : "IB27-") + Math.random().toString(36).slice(2, 8).toUpperCase();
  // private 3-digit code: judges see this instead of the college or participant's name
  const taken = new Set(store.get("ib27-registrations", []).map(r => r.code)), pre = draft.type === "CC" ? "CL" : "NC";
  let code; do { code = `${pre} ${100 + Math.floor(Math.random() * 900)}`; } while (taken.has(code));
  const rec = { id, code, ...draft, at: new Date().toString() };
  let sent = false;
  if (C.registrationEndpoint) {
    try { const r = await fetch(C.registrationEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rec) }); sent = r.ok; } catch (e) { sent = false; }
  }
  store.set("ib27-registrations", [...store.get("ib27-registrations", []), rec]);
  const cc = rec.type === "CC";
  $("#tbKicker").textContent = cc ? "Contingent registered" : "Registration received";
  $("#tbName").textContent = cc ? rec.college : rec.name;
  $("#tbIdLabel").textContent = cc ? "Contingent ID" : "Pass ID";
  $("#tbId").textContent = id;
  const meta = cc ? [["CL", rec.cl.name], ["Size", `${rec.size} students`], ["Events", rec.events.map(x => (byId(x)?.title || x) + (rec.entries?.[x] > 1 ? ` (${rec.entries[x]} entries)` : "")).join(", ")]]
    : [["College", rec.college], ["Events", rec.events.map(x => byId(x)?.title || x).join(", ")], ["Entry", rec.team ? `Team: ${rec.team}` : "Solo"]];
  meta.unshift([cc ? "College code" : "Entry code", `${rec.code} (judges only see this)`]);
  meta.push(["Package", rec.pkg === "acc" ? `Registration + accommodation${rec.heads > 1 ? ` (${rec.accN} staying)` : ""}` : "Registration only"],
    ["Payment", rec.fee ? `${inr(rec.fee)}, waiting for the SWO to confirm` : (+RS().feeReg || +RS().feeAcc) ? "No fee" : "Fee to be announced"],
    ["Journey", "12 & 13 Feb 2027, Pune Lavasa Campus (dates subject to change)"]);
  $("#tbMeta").innerHTML = meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  $("#tbQr").textContent = "";
  window.IBConsole?.qrSvg(id).then(svg => { $("#tbQr").innerHTML = svg; }).catch(() => {});
  const codeNote = ` Your ${cc ? "college" : "entry"} code is ${rec.code}. Judges see only this code and the event code, never your ${cc ? "college's " : ""}name.`;
  $("#doneNote").textContent = (sent ? "Your registration has reached the Student Welfare Office. Show this QR at the gate."
    : C.registrationEndpoint ? "We couldn't reach the registration server, so this entry is saved in this browser only. Please try again later or contact the SWO."
    : "Preview build: this registration is saved in this browser only and has not been sent to the SWO yet. Note your ID.") + codeNote;
  $("#regMore").hidden = cc;
  $("#regReview").hidden = true; $("#regDone").hidden = false; btn.disabled = false;
  $("#regBox").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
});
$("#copyId").addEventListener("click", async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText($("#tbId").textContent); b.textContent = "Copied"; }
  catch (err) { const r = document.createRange(); r.selectNodeContents($("#tbId")); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selected, press Ctrl+C"; }
  setTimeout(() => b.textContent = "Copy registration ID", 2200);
});
$("#regMore").addEventListener("click", () => {
  // same person, another team: keep their details, clear the team and events
  ["team", "members", "utr"].forEach(n => { form.elements[n].value = ""; });
  form.elements.agree.checked = false; picked.clear(); renderPick();
  form.querySelector("[name=mode][value=Team]").checked = true; $("#teamBox").hidden = false;
  $("#regDone").hidden = true; form.hidden = false; $("#methods").hidden = false; renderMethod();
  form.elements.team.focus();
});
$("#regAgain").addEventListener("click", () => {
  form.reset(); picked.clear(); entriesN.clear(); $("#teamBox").hidden = true; renderPick();
  $("#regDone").hidden = true; form.hidden = false; $("#methods").hidden = false; renderMethod();
});

/* ---------- "cinema" collage behind dark sections ---------- */
const CINE = [["hi", "सिनेमा"], ["bn", "সিনেমা"], ["ta", "சினிமா"], ["te", "సినిమా"], ["kn", "ಸಿನಿಮಾ"], ["ml", "സിനിമ"],
  ["gu", "સિનેમા"], ["pa", "ਸਿਨੇਮਾ"], ["or", "ସିନେମା"], ["ur", "سنیما"], ["as", "চিনেমা"], ["en", "CINEMA"]];
const CSTY = ["o", "f", "o", "g", "o", "r"];
$$("[data-cine]").forEach((host, h) => {
  const n = Math.max(1, Math.min(8, +host.dataset.cine || 4));
  const rows = Array.from({ length: n }, (_, r) => {
    const k = (r * 5 + h * 3) % CINE.length, seq = [...CINE.slice(k), ...CINE.slice(0, k)];
    const one = seq.map(([l, w], i) => `<span lang="${l}"${l === "ur" ? ' dir="rtl"' : ""} class="cw-${CSTY[(i + r + h) % CSTY.length]}">${w}</span>`).join("");
    return `<div class="cine-row r${(r + h) % 7}"><div class="cine-track">${one}${one}</div></div>`;
  }).join("");
  host.insertAdjacentHTML("afterbegin", `<div class="cine-bg" aria-hidden="true">${rows}</div>`);
});

/* ---------- add to calendar ---------- */
$("#calBtn")?.addEventListener("click", async () => {
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SWO CHRIST Pune Lavasa//INBLOOM27//EN", "BEGIN:VEVENT",
    "UID:inbloom27@lavasa.christuniversity.in", "DTSTAMP:20261208T000000Z", "DTSTART;VALUE=DATE:20270212", "DTEND;VALUE=DATE:20270214",
    "SUMMARY:INBLOOM'27: Qala Se Kirdaar Tak", "LOCATION:CHRIST (Deemed to be University)\\, Pune Lavasa Campus",
    "DESCRIPTION:The annual cultural festival of CHRIST Pune Lavasa Campus. Dates subject to change.", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const dl = DL;
  if (dl) { try { await dl.save({ filename: "INBLOOM27.ics", data: ics }); } catch (e) {} return; }
  const a = document.createElement("a"); a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics); a.download = "INBLOOM27.ics"; a.click();
});

/* ---------- brochure download ---------- */
let DL = null, dlAsked = false;
const askDL = () => { if (dlAsked || !window.claude?.use) return; dlAsked = true; Promise.resolve(window.claude.use("downloads")).then(d => { DL = d || null; }).catch(() => {}); };
askDL(); addEventListener("load", askDL); addEventListener("pointerdown", askDL, { capture: true });
document.addEventListener("click", async e => {
  const b = e.target.closest("#brochureBtn, [data-brochure]"); if (!b) return;
  const dl = DL;
  if (!dl) return; // no save prompt here: the plain link opens the PDF
  e.preventDefault();
  const label = b.innerHTML;
  try {
    b.classList.add("busy");
    const blob = await (await fetch(b.getAttribute("href"))).blob();
    await dl.save({ filename: "INBLOOM26-Brochure.pdf", data: blob });
  } catch (err) {
    if (!["declined", "rate_limited"].includes(err?.code)) window.open(b.getAttribute("href"), "_blank", "noopener");
  } finally { b.classList.remove("busy"); b.innerHTML = label; }
});

/* ---------- gallery ---------- */
const GSET = { photos: ["photography", "#2a63c4", "#6b1519"], highlights: ["star", "#d18f1a", "#a3222a"], bts: ["mgmt", "#1f7a8c", "#163a8a"], videos: ["play", "#6b1519", "#0f2560"] };
let gKey = "photos";
function renderGallery() {
  const [ic, a, b] = GSET[gKey];
  $("#strip").innerHTML = D.gallery[gKey].map((it, i) => `
    <button type="button" class="frame" data-g="${i}">
      <span class="pic" style="--a:${i % 2 ? b : a};--b:${i % 2 ? a : b}">${it.src ? `<img src="${esc(it.src)}" alt="${esc(it.caption)}" loading="lazy">`
        : `<span class="ph">${icon(ic)}<span>${esc(it.caption)}</span></span>`}</span>
      <span class="cap">${esc(it.caption)}${it.placeholder ? " (placeholder)" : ""}</span>
    </button>`).join("");
  $("#strip").scrollLeft = 0;
}
$(".gtabs").addEventListener("click", e => {
  const b = e.target.closest("[data-g]"); if (!b) return; gKey = b.dataset.g;
  $$(".gtabs [role=tab]").forEach(t => t.setAttribute("aria-selected", String(t === b))); renderGallery();
});
$("#strip").addEventListener("click", e => {
  const f = e.target.closest(".frame"); if (!f) return;
  const it = D.gallery[gKey][+f.dataset.g];
  let body;
  if (it.src) body = `<img src="${esc(it.src)}" alt="${esc(it.caption)}">`;
  else if (gKey === "videos" && it.url) body = `<div class="lb-ph">${esc(it.caption)}<a class="btn gold" href="${esc(it.url)}" target="_blank" rel="noopener">Watch video</a></div>`;
  else body = `<div class="lb-ph">${gKey === "videos" ? "Video coming soon" : "Photo coming soon"}<span style="font-size:16px">Add it in js/data.js</span></div>`;
  $("#lbBody").innerHTML = body + `<p>${esc(it.caption)}</p>`;
  $("#lightbox").showModal();
});
const stripStep = dir => { const s = $("#strip"), f = s.querySelector(".frame"); s.scrollBy({ left: dir * ((f?.offsetWidth || 300) + 16), behavior: reduce ? "auto" : "smooth" }); };
$("#gPrev").addEventListener("click", () => stripStep(-1));
$("#gNext").addEventListener("click", () => stripStep(1));
$("#strip").addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); stripStep(1); } if (e.key === "ArrowLeft") { e.preventDefault(); stripStep(-1); } });

/* ---------- team ---------- */
const SIL = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="40" r="19"/><path d="M12 100c2-27 18-40 38-40s36 13 38 40z"/></svg>';
const TEAMC = [["#3f7ad6", "#163a8a"], ["#d6457c", "#6b1519"], ["#e0a21f", "#a3222a"], ["#1f7a8c", "#0f2560"]];
function renderTeam() {
$("#teamWrap").innerHTML = D.team.map((g, gi) => `
  <div class="crew"><h3>${esc(g.group)}<small>${g.people.length} ${g.people.length === 1 ? "person" : "people"}</small></h3><div class="cards">${g.people.map((p, i) => {
    const [a, b] = TEAMC[(gi + i) % TEAMC.length];
    return `<article class="pc reveal"><div class="ph" style="--a:${a};--b:${b}">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : SIL}</div>
      ${p.name ? `<h4>${esc(p.name)}</h4>` : `<h4 class="tba">Name to be added</h4>`}<p>${esc(p.role)}</p></article>`;
  }).join("")}</div></div>`).join("");
}

/* ---------- contact ---------- */
const val = (v, html, ph) => v ? html : `<span class="ph-val">${ph}</span>`;
function renderContact() {
$("#feeNote").textContent = C.feeNote;
$("#payNote").textContent = C.paymentNote;
$("#clist").innerHTML = [
  ["mail", "Official email", val(C.email, `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>`, "Official email to be added")],
  ["insta", "Instagram", val(C.instagram, `<a href="${esc(C.instagram)}" target="_blank" rel="noopener">${esc(C.instagramHandle || C.instagram)}</a>`, "Instagram handle to be added")],
  ["phone", "Campus helpline", val(C.phone, `<a href="tel:${esc(C.phone.replace(/\s/g, ""))}">${esc(C.phone)}</a>`, "Helpline number to be added")],
  ...(C.website ? [["globe", "Campus website", `<a href="${esc(C.website)}" target="_blank" rel="noopener">${esc(C.website.replace(/^https:\/\//, ""))}</a>`]] : []),
  ["pin", "Campus", `<b>${esc(C.institution)}, ${esc(C.campus)}</b>`]
].map(([ic, k, v]) => `<li>${icon(ic)}<div><small>${k}</small>${v}</div></li>`).join("");
$("#mapLink").href = C.mapUrl;
$("#footSocial").innerHTML = [
  ["insta", val(C.instagram, `<a href="${esc(C.instagram)}" target="_blank" rel="noopener">${esc(C.instagramHandle || "Instagram")}</a>`, "Instagram handle to be added")],
  ["mail", val(C.email, `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>`, "Official email to be added")],
  ...(C.phone ? [["phone", `<a href="tel:${esc(C.phone.replace(/\s/g, ""))}">${esc(C.phone)}</a>`]] : []),
  ["pin", `<a href="${esc(C.mapUrl)}" target="_blank" rel="noopener">Find the campus on Maps</a>`]
].map(([ic, v]) => `<li>${icon(ic)}<span>${v}</span></li>`).join("");
}
$(".jump").addEventListener("click", e => { const b = e.target.closest("[data-jump]"); if (b) document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
$("#faqs").innerHTML = D.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

/* ---------- editable content (organiser admin) ----------
   Saved edits live in the site's shared database under site/<key>.
   Visitors signed in to Claude get them live; everyone else sees js/data.js. */
const clone = v => JSON.parse(JSON.stringify(v));
const contactOf = () => ({ email: C.email, instagram: C.instagram, instagramHandle: C.instagramHandle, phone: C.phone, feeNote: C.feeNote, paymentNote: C.paymentNote });
const DEFAULTS = clone({ events: D.events, announcements: D.announcements, team: D.team, contact: contactOf() });
const str = (v, n = 300) => typeof v === "string" ? v.trim().slice(0, n) : "";
const okHttps = u => { u = str(u, 500); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ""; };
const okPhoto = u => { u = str(u, 500); return okHttps(u) || (/^assets\/[\w./-]+$/.test(u) && !u.includes("..") ? u : ""); };
const okEmail = e => { e = str(e, 120); return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(e) ? e : ""; };
const HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const CLEAN = {
  events: v => Array.isArray(v?.items) ? v.items.filter(e => e && cat[e.category] && /^[A-Za-z0-9-]{1,20}$/.test(e.id) && [0, 1, 2].includes(e.day) && ((HM.test(e.time) && HM.test(e.end)) || (!e.time && !e.end))).slice(0, 300)
    .map(e => ({ id: e.id, category: e.category, day: e.day, time: e.time, end: e.end, title: str(e.title, 120) || e.id, sub: str(e.sub, 120), format: str(e.format, 120), teamSize: str(e.teamSize, 60),
      venue: str(e.venue, 120), description: str(e.description, 2000), rules: (Array.isArray(e.rules) ? e.rules : []).map(r => str(r, 400)).filter(Boolean).slice(0, 40), placeholder: e.placeholder === true,
      tier: ["flagship", "2", "1"].includes(e.tier) ? e.tier : "2", ...(str(e.edition, 30) ? { edition: str(e.edition, 30) } : {}) })) : null,
  announcements: v => Array.isArray(v?.items) ? v.items.map(a => str(a, 240)).filter(Boolean).slice(0, 20) : null,
  team: v => Array.isArray(v?.items) ? v.items.slice(0, 20).map(g => ({ group: str(g?.group, 80) || "Team",
    people: (Array.isArray(g?.people) ? g.people : []).slice(0, 80).map(p => ({ name: str(p?.name, 80), role: str(p?.role, 80), photo: okPhoto(p?.photo) })) })) : null,
  contact: v => v && typeof v === "object" ? { email: okEmail(v.email), instagram: okHttps(v.instagram), instagramHandle: str(v.instagramHandle, 60), phone: str(v.phone, 30),
    feeNote: str(v.feeNote, 300) || DEFAULTS.contact.feeNote, paymentNote: str(v.paymentNote, 500) || DEFAULTS.contact.paymentNote } : null
};
function renderContent() {
  renderTicker(); renderHome(); renderEvents(); renderDay(); renderPick(); renderTeam(); renderContact(); watchReveals();
}
function applyContent(key, raw) {
  const v = raw == null ? clone(DEFAULTS[key]) : CLEAN[key](raw);
  if (v == null) return;
  if (key === "contact") Object.assign(C, v); else D[key] = v;
  renderContent();
  window.IB.onContent?.(key);
}
window.IB = { when, tierOf, D, C, cat, COLORS, DAY, esc, icon, t12, clone, contactOf, DEFAULTS, CLEAN, str, okEmail, okHttps, okPhoto, HM, sortEv };
/* ---------- site visibility + registration switch ---------- */
let isEditor = false;
const cleanRegCfg = v => {
  const o = {}, n = (x, lo, hi) => Number.isFinite(+x) && +x >= lo && +x <= hi ? Math.round(+x) : undefined;
  if (v.methods && typeof v.methods === "object") o.methods = { cc: v.methods.cc !== false, prnc: v.methods.prnc !== false };
  if (o.methods && !o.methods.cc && !o.methods.prnc) o.methods.prnc = true;
  for (const [k, lo, hi] of [["teamMin", 1, 50], ["teamMax", 1, 50], ["ccMax", 1, 2000], ["perEventMax", 1, 10], ["feeReg", 0, 100000], ["feeAcc", 0, 100000]]) { const x = n(v[k], lo, hi); if (x !== undefined) o[k] = x; }
  if (o.teamMin && o.teamMax && o.teamMin > o.teamMax) o.teamMax = o.teamMin;
  if (v.elig === "all" || v.elig === "college") o.elig = v.elig;
  if (typeof v.accOn === "boolean") o.accOn = v.accOn;
  if (Array.isArray(v.domains)) o.domains = v.domains.map(d => str(d, 80).toLowerCase().replace(/^@/, "")).filter(d => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)).slice(0, 10);
  if (typeof v.upiId === "string") o.upiId = /^[\w.-]{2,64}@[\w.-]{2,64}$/.test(v.upiId.trim()) ? v.upiId.trim() : "";
  if (typeof v.upiName === "string") o.upiName = str(v.upiName, 60);
  return o;
};
IB.cleanRegCfg = cleanRegCfg;
IB.siteSettings = { siteMode: C.siteMode === "soon" ? "soon" : "live", soonMsg: C.soonMsg || "INBLOOM'27 is almost here. The full site goes live soon.",
  regOpen: C.regOpen !== false, regClosedMsg: C.regClosedMsg || "Registrations are closed right now. Check back soon.",
  methods: { cc: true, prnc: true }, teamMin: 1, teamMax: 20, ccMax: 100, perEventMax: 3, elig: "all", domains: [], feeReg: 0, feeAcc: 0, accOn: true, upiId: "", upiName: "",
  ...cleanRegCfg(C.registration || {}) };
function showSoon(st, preview) {
  const el = $("#soon");
  $("#soonMsg").textContent = st.soonMsg;
  $("#soonClose").hidden = !preview;
  el.hidden = false; document.body.classList.add("soon-on");
}
function hideSoon() { $("#soon").hidden = true; document.body.classList.remove("soon-on"); }
function applySite() {
  const st = IB.siteSettings;
  $("#regBox").classList.toggle("closed", !st.regOpen);
  $("#regClosed").textContent = st.regClosedMsg;
  $("#editorBar").hidden = !(isEditor && st.siteMode === "soon");
  renderMethod();
  if (st.siteMode === "soon" && !isEditor) showSoon(st); else if ($("#soonClose").hidden) hideSoon();
}
IB.showSoon = showSoon;
IB.applySite = applySite;
$("#soonClose").addEventListener("click", hideSoon);
applySite();
(async () => {
  const use = window.claude?.use;
  const [db, u] = use ? await Promise.all([use("db"), use("user")]) : [null, null];
  isEditor = u ? !!(await u.canEdit()) : false;
  applySite();
  if (!db) return;
  for (const key of ["events", "announcements", "team", "contact"]) {
    db.doc("site/" + key).onSnapshot(s => applyContent(key, s.exists ? s.data() : null), () => {});
  }
  db.doc("site/settings").onSnapshot(s => {
    const v = s.exists ? s.data() : {};
    IB.siteSettings = { ...IB.siteSettings, ...(v.siteMode === "soon" || v.siteMode === "live" ? { siteMode: v.siteMode } : {}),
      ...(typeof v.regOpen === "boolean" ? { regOpen: v.regOpen } : {}), ...(str(v.soonMsg, 160) ? { soonMsg: str(v.soonMsg, 160) } : {}),
      ...(str(v.regClosedMsg, 160) ? { regClosedMsg: str(v.regClosedMsg, 160) } : {}), ...cleanRegCfg(v) };
    applySite();
  }, () => {});
})();

/* ---------- boot ---------- */
renderChips(); renderGallery(); renderContent();
show(want(), false);
}
