/* INBLOOM'27 organiser admin.
   Login = the viewer's Claude account. Only the site owner and people added as
   Editors on claude.ai pass the gate, and the database rules refuse writes from
   anyone else, so the gate cannot be bypassed by editing this file. */
{
const IB = window.IB, { esc, cat, DAY, t12, clone } = IB;
const $ = (s, r = document) => r.querySelector(s);
let box = null;
const KEYS = { events: "Events & schedule", announcements: "Announcements", team: "Team", contact: "Contact" };
let lastMsg = "";
let db = null, opened = false, tab = "events", sel = 0, arm = null, busy = false;
const draft = {}, dirty = {};
const current = k => k === "contact" ? IB.contactOf() : clone(IB.D[k]);
const loadDraft = k => { draft[k] = current(k); dirty[k] = false; };
Object.keys(KEYS).forEach(loadDraft);

/* Mounted by the organiser console (js/console.js) into its "Website content" section. */
function mount(el, d) {
  box = el; db = d;
  if (!el.__ibBound) { bind(el); el.__ibBound = true; }
  box.innerHTML = `
    <div class="adm">
      <p class="adm-note">Saved changes show straight away to visitors signed in to Claude. Visitors who aren't signed in see the site file: to update it for them, ask Claude to "copy the admin changes into the site".</p>
      <div class="adm-tabs" role="tablist" id="admTabs"></div>
      <div class="adm-body" id="admBody"></div>
      <div class="adm-bar"><span class="adm-status" id="admStatus" role="status"></span>
        <button type="button" class="btn line" data-act="reset">Reset to original</button>
        <button type="button" class="btn solid" data-act="save">Save changes</button></div>
    </div>`;
  render();
}

function tabs() {
  $("#admTabs").innerHTML = Object.entries(KEYS).map(([k, n]) =>
    `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}${dirty[k] ? " <i>unsaved</i>" : ""}</button>`).join("");
}
const status = (t, bad) => { lastMsg = t; const s = $("#admStatus"); if (s) { s.textContent = t; s.classList.toggle("bad", !!bad); } };

function render() {
  if (!db) return;
  tabs();
  const b = $("#admBody");
  if (tab === "events") b.innerHTML = evView();
  if (tab === "announcements") b.innerHTML = `
    <label class="af"><span>Announcement strip (one announcement per line, up to 20)</span>
    <textarea data-k="announcements" rows="9">${esc(draft.announcements.join("\n"))}</textarea></label>`;
  if (tab === "team") b.innerHTML = teamView();
  if (tab === "contact") {
    const c = draft.contact, f = (k, l, ph = "") => `<label class="af"><span>${l}</span><input data-c="${k}" value="${esc(c[k])}" placeholder="${ph}"></label>`;
    b.innerHTML = `<div class="af-grid">${f("email", "Official email", "name@example.com")}${f("phone", "Helpline number")}
      ${f("instagram", "Instagram link (starts with https://)", "https://instagram.com/...")}${f("instagramHandle", "Instagram handle shown on the site", "@handle")}</div>
      <label class="af"><span>Registration fee note</span><textarea data-c="feeNote" rows="2">${esc(c.feeNote)}</textarea></label>
      <label class="af"><span>Payment instructions</span><textarea data-c="paymentNote" rows="3">${esc(c.paymentNote)}</textarea></label>`;
  }
  status(dirty[tab] ? "Unsaved changes" : lastMsg && !/Unsaved|Saving/.test(lastMsg) ? lastMsg : "All changes saved");
}

/* ----- events ----- */
function evView() {
  const L = draft.events;
  if (sel >= L.length) sel = L.length - 1;
  const e = L[sel];
  const list = L.map((x, i) => `<li><button type="button" class="evrow${i === sel ? " on" : ""}" data-ev="${i}"><b>${esc(x.title || "Untitled")}</b><small>${esc(x.id)} &middot; ${DAY[x.day] || ""} &middot; ${IB.HM.test(x.time) ? t12(x.time) : "--"}</small></button></li>`).join("");
  const opt = (v, list) => list.map(([k, n]) => `<option value="${k}"${String(v) === String(k) ? " selected" : ""}>${esc(n)}</option>`).join("");
  const form = !e ? `<p class="adm-empty">No events yet. Add one to start.</p>` : `
    <div class="af-grid">
      <label class="af"><span>Event code (letters, numbers, dashes)</span><input data-e="id" value="${esc(e.id)}"></label>
      <label class="af"><span>Event name</span><input data-e="title" value="${esc(e.title)}"></label>
      <label class="af"><span>Category</span><select data-e="category">${opt(e.category, IB.D.categories.map(c => [c.id, c.name]))}</select></label>
      <label class="af"><span>Day</span><select data-e="day">${opt(e.day, [[0, "To be announced"], [1, "Day 1, 12 Feb 2027"], [2, "Day 2, 13 Feb 2027"]])}</select></label>
      <label class="af"><span>Starts</span><input type="time" data-e="time" value="${esc(e.time)}"></label>
      <label class="af"><span>Ends</span><input type="time" data-e="end" value="${esc(e.end)}"></label>
      <label class="af"><span>Venue</span><input data-e="venue" value="${esc(e.venue)}"></label>
      <label class="af"><span>Format</span><input data-e="format" value="${esc(e.format)}"></label>
      <label class="af"><span>Team size</span><input data-e="teamSize" value="${esc(e.teamSize)}"></label>
    </div>
    <label class="af"><span>Description</span><textarea data-e="description" rows="4">${esc(e.description)}</textarea></label>
    <label class="af"><span>Rules and guidelines (one per line)</span><textarea data-e="rules" rows="6">${esc(e.rules.join("\n"))}</textarea></label>
    <label class="af-check"><input type="checkbox" data-e="placeholder" ${e.placeholder ? "checked" : ""}><span>Show the TBC stamp (details not final yet)</span></label>
    <button type="button" class="btn line danger" data-act="del-ev">${arm === "ev" + sel ? "Click again to delete this event" : "Delete this event"}</button>`;
  return `<div class="ev-admin"><div class="ev-list"><button type="button" class="btn gold" data-act="add-ev">Add event</button><ul>${list}</ul></div><div class="ev-form">${form}</div></div>`;
}
function newCode(c) {
  const pre = { dance: "DAN", music: "MUS", media: "MED", theatre: "THE", literary: "LIT", debate: "DEB", art: "ART", fashion: "FAS", prm: "PRM", finance: "FIN" }[c] || "EV";
  for (let n = 1; ; n++) { const id = pre + "-" + String(n).padStart(2, "0"); if (!draft.events.some(e => e.id === id)) return id; }
}

/* ----- team ----- */
function teamView() {
  return draft.team.map((g, gi) => `
    <div class="tm-group">
      <div class="tm-top"><label class="af"><span>Group name</span><input data-g="${gi}" data-f="group" value="${esc(g.group)}"></label>
        <button type="button" class="btn line danger" data-act="del-group" data-g="${gi}">${arm === "g" + gi ? "Click again to remove group" : "Remove group"}</button></div>
      ${g.people.map((p, pi) => `<div class="tm-row">
        <input aria-label="Name" placeholder="Name" data-g="${gi}" data-p="${pi}" data-f="name" value="${esc(p.name)}">
        <input aria-label="Role" placeholder="Role" data-g="${gi}" data-p="${pi}" data-f="role" value="${esc(p.role)}">
        <input aria-label="Photo link" placeholder="Photo link (https://...)" data-g="${gi}" data-p="${pi}" data-f="photo" value="${esc(p.photo)}">
        <button type="button" class="tm-x" data-act="del-person" data-g="${gi}" data-p="${pi}" aria-label="Remove ${esc(p.name || "person")}">&times;</button></div>`).join("")}
      <button type="button" class="btn line" data-act="add-person" data-g="${gi}">Add person</button>
    </div>`).join("") + `<button type="button" class="btn gold" data-act="add-group">Add group</button>`;
}

/* ----- input ----- */
function bind(box) {
box.addEventListener("input", e => {
  const t = e.target, ev = draft.events[sel];
  if (t.dataset.e && ev) {
    const f = t.dataset.e;
    ev[f] = f === "rules" ? t.value.split("\n") : f === "day" ? +t.value : f === "placeholder" ? t.checked : t.value;
    const row = box.querySelector(`.evrow[data-ev="${sel}"]`);
    if (row) row.innerHTML = `<b>${esc(ev.title || "Untitled")}</b><small>${esc(ev.id)} &middot; ${DAY[ev.day] || ""} &middot; ${IB.HM.test(ev.time) ? t12(ev.time) : "--"}</small>`;
  } else if (t.dataset.k === "announcements") draft.announcements = t.value.split("\n");
  else if (t.dataset.c) draft.contact[t.dataset.c] = t.value;
  else if (t.dataset.f) {
    const g = draft.team[+t.dataset.g];
    if (t.dataset.p != null) g.people[+t.dataset.p][t.dataset.f] = t.value; else g.group = t.value;
  } else return;
  if (!dirty[tab]) { dirty[tab] = true; tabs(); }
  status("Unsaved changes");
});

box.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b || !db) return;
  if (b.dataset.tab) { tab = b.dataset.tab; arm = null; lastMsg = ""; render(); return; }
  if (b.dataset.ev) { sel = +b.dataset.ev; arm = null; render(); return; }
  const a = b.dataset.act; if (!a) return;
  const touch = () => { dirty[tab] = true; arm = null; render(); };
  if (a === "add-ev") {
    draft.events.push({ id: newCode("dance"), category: "dance", day: 1, time: "10:00", end: "11:00", tier: "2", title: "New event", format: "", teamSize: "", venue: "Venue to be announced", description: "", rules: [], placeholder: true });
    sel = draft.events.length - 1; touch();
  } else if (a === "del-ev") {
    if (arm !== "ev" + sel) { arm = "ev" + sel; render(); return; }
    draft.events.splice(sel, 1); sel = Math.max(0, sel - 1); touch();
  } else if (a === "add-group") { draft.team.push({ group: "New group", people: [{ name: "", role: "", photo: "" }] }); touch(); }
  else if (a === "del-group") {
    const k = "g" + b.dataset.g; if (arm !== k) { arm = k; render(); return; }
    draft.team.splice(+b.dataset.g, 1); touch();
  } else if (a === "add-person") { draft.team[+b.dataset.g].people.push({ name: "", role: "", photo: "" }); touch(); }
  else if (a === "del-person") { draft.team[+b.dataset.g].people.splice(+b.dataset.p, 1); touch(); }
  else if (a === "save") await save(b);
  else if (a === "reset") {
    if (arm !== "reset") { arm = "reset"; b.textContent = "Click again to reset " + KEYS[tab].toLowerCase(); return; }
    await write(b, () => db.doc("site/" + tab).delete(), "Reset to the original content");
  }
});}


function check() {
  if (tab === "events") {
    const seen = new Set();
    for (const [i, ev] of draft.events.entries()) {
      ev.rules = ev.rules.map(r => r.trim()).filter(Boolean);
      const where = `Event ${i + 1} (${ev.title || ev.id || "untitled"})`;
      if (!/^[A-Za-z0-9-]{1,20}$/.test(ev.id)) return `${where}: the code can only use letters, numbers and dashes.`;
      if (seen.has(ev.id)) return `${where}: the code ${ev.id} is used twice.`;
      seen.add(ev.id);
      if (!ev.title.trim()) return `${where}: add a name.`;
      if ((ev.time || ev.end) && (!IB.HM.test(ev.time) || !IB.HM.test(ev.end))) return `${where}: set both start and end times, or leave both empty for "to be announced".`;
      if (!cat[ev.category]) return `${where}: pick a category.`;
    }
  }
  if (tab === "contact") {
    const c = draft.contact;
    if (c.email.trim() && !IB.okEmail(c.email)) return "The email address doesn't look right.";
    if (c.instagram.trim() && !IB.okHttps(c.instagram)) return "The Instagram link must start with https://";
  }
  if (tab === "team") for (const g of draft.team) for (const p of g.people)
    if (p.photo.trim() && !IB.okPhoto(p.photo)) return `Photo link for ${p.name || "a team member"} must start with https://`;
  return "";
}
async function save(b) {
  const err = check(); if (err) { status(err, true); return; }
  let body;
  if (tab === "contact") body = { ...draft.contact };
  else if (tab === "announcements") body = { items: draft.announcements.map(s => s.trim()).filter(Boolean) };
  else body = { items: draft[tab] };
  const cleaned = IB.CLEAN[tab](body);
  await write(b, () => db.doc("site/" + tab).set({ ...(tab === "contact" ? cleaned : { items: cleaned }), savedAt: new Date().toString() }), "Saved. Live for signed-in visitors now.");
}
async function write(b, fn, ok) {
  if (busy) return; busy = true; b.disabled = true; status("Saving...");
  try { await fn(); dirty[tab] = false; arm = null; loadDraftSoon(); status(ok); tabs(); }
  catch (e) {
    const m = e?.code === "invalid_argument" ? "Couldn't save: this account isn't allowed to edit the site."
      : e?.code === "quota_exceeded" || e?.code === "resource_exhausted" ? "Couldn't save: the site's storage limit was reached. Try again in a minute."
      : "Couldn't save right now. Check your connection and try again.";
    status(m, true);
  } finally { busy = false; b.disabled = false; }
}
const loadDraftSoon = () => setTimeout(() => { if (!dirty[tab]) { loadDraft(tab); render(); } }, 400);

/* Live updates from other organisers: refresh a section only if it has no unsaved edits. */
IB.onContent = k => { if (!dirty[k]) { loadDraft(k); if (db && tab === k && box && !box.contains(document.activeElement)) render(); } };
addEventListener("beforeunload", e => { if (Object.values(dirty).some(Boolean)) { e.preventDefault(); e.returnValue = ""; } });

window.IBAdmin = { mount };
}
