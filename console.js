/* INBLOOM'27 organiser console.
   - Organisers (site owner + claude.ai Editors) work on shared data saved in the
     site's database under console/*, which only they can read or write.
   - Anyone else can open a demo sandbox: same screens, sample data, kept only in
     their own browser.
   Everything here is a working demo: no real emails are sent. */
{
const IB = window.IB, { esc, cat, DAY, t12, clone, COLORS } = IB;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = $("#adminBox");
const id6 = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const uid = () => Math.random().toString(36).slice(2, 10);
const fmtT = ms => ms ? new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const loadScript = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const lib = { qr: null, scan: null };
const needQR = () => lib.qr ||= loadScript("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js");
const needScan = () => lib.scan ||= loadScript("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js");

/* ---------- permissions ---------- */
const PERMS = [
  ["dash", "View dashboard"], ["gate", "Check in at the gate"], ["people", "Manage participants & passes"],
  ["events", "Manage phases & guests"], ["invReq", "Request inventory"], ["invOk", "Approve inventory"],
  ["announce", "Send announcements"], ["qa", "Moderate Q&A"], ["mail", "Send mail"],
  ["pay", "Verify payments"], ["judge", "Score as a judge"],
  ["site", "Edit website content"], ["roles", "Manage roles"], ["settings", "Change settings"]
];
const ALL = PERMS.map(p => p[0]);
const defaultRoles = () => [
  { id: "super", name: "Super admin", perms: ALL, locked: true },
  { id: "admin", name: "Admin", perms: ALL.filter(p => !["roles", "settings"].includes(p)) },
  { id: "head", name: "Event head", perms: ["dash", "invReq", "qa", "announce"] },
  { id: "gate", name: "Gate volunteer", perms: ["gate"] },
  { id: "judge", name: "Judge", perms: ["judge"] },
  { id: "finance", name: "Finance desk", perms: ["dash", "pay"] },
  { id: "viewer", name: "Viewer", perms: ["dash"] }
];
const MODS = [
  ["dashboard", "Dashboard", "dash", "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"],
  ["attendance", "Attendance & passes", ["people", "gate"], "M4 5h16v14H4zM8 9h4M8 13h8M16 9h.01"],
  ["teams", "Contingents & teams", "people", "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6M2 20c0-3 3-5 6-5s6 2 6 5M16 15c3 0 6 2 6 5", "teams"],
  ["payments", "Payments", "pay", "M3 6h18v12H3zM3 10h18M7 15h4", "payments"],
  ["events", "Event management", "events", "M4 6h16M4 12h10M4 18h6M18 15l3 3-3 3"],
  ["inventory", "Logistics & inventory", ["invReq", "invOk"], "M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"],
  ["announce", "Announcements", "announce", "M3 11v2l13 5V6zM16 8a4 4 0 0 1 0 8M6 14l2 6h3l-1-5"],
  ["qa", "Q&A moderation", "qa", "M4 4h16v12H8l-4 4zM9 9h6M9 12h4"],
  ["mail", "Mail", "mail", "M3 5h18v14H3zM3 7l9 6 9-6", "mail"],
  ["judges", "Judging", ["judge", "events"], "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z", "judges"],
  ["subs", "Submissions", ["events", "judge"], "M6 3h9l5 5v13H6zM14 3v6h6M9 14l2 2 4-4", "subs"],
  ["rooms", "Rooms & venues", "events", "M3 21V5l9-2 9 2v16M9 21v-5h6v5M8 9h2M14 9h2M8 13h2M14 13h2", "rooms"],
  ["tournament", "Tournament", "events", "M4 4h4v6H4zM4 14h4v6H4zM8 7h4v10H8M12 12h4M16 9h4v6h-4z", "tournament"],
  ["regform", "Registration form", "settings", "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"],
  ["features", "Add features", "settings", "M12 5v14M5 12h14"],
  ["site", "Website content", "site", "M3 4h18v16H3zM3 9h18M8 4v5"],
  ["roles", "Roles & permissions", "roles", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"],
  ["settings", "Settings", "settings", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"]
];
const SECTIONS = { attendance: "Management", judges: "Competition", regform: "Website & system" };
const FEATS = [
  ["judges", "Judges", "Weighted criteria, score cards and a live leaderboard for each event."],
  ["teams", "Teams", "Contingents, team rosters and group check-in in one place."],
  ["payments", "Payments", "UPI payments with UTR numbers. Confirm or reject each one."],
  ["subs", "Submissions", "Collect entry links for photography, film and art events."],
  ["rooms", "Rooms", "Assign halls to events, catch clashes, push venues to the site."],
  ["tournament", "Tournament", "Knockout brackets for battle-style events. Click to advance."],
  ["mail", "Mail", "Templates and bulk mail to participants, heads and volunteers."]
];
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/* ---------- store ---------- */
const KEYS = ["participants", "phases", "evstate", "guests", "inventory", "requests", "announcements", "qa", "members", "roles", "mail", "features", "judging", "rooms", "subs", "bracket"];
const S = { mode: null, db: null, data: {}, busy: {}, again: {}, owner: false, loaded: new Set() };
const OBJ = { evstate: 1, judging: 1, bracket: 1 };
const blank = k => k === "features" ? { teams: true, payments: true, mail: true } : k === "judging" ? { crit: {}, scores: {} } : OBJ[k] ? {} : k === "roles" ? defaultRoles() : [];
const feat = f => !f || !!(S.data.features || {})[f];
async function save(k) {
  if (S.mode === "local") { lsSet("ib27-console-demo", S.data); return; }
  if (S.busy[k]) { S.again[k] = true; return; }
  S.busy[k] = true;
  try { do { S.again[k] = false; await S.db.doc("console/" + k).set({ v: S.data[k], savedAt: Date.now() }); } while (S.again[k]); }
  catch (e) { toast(e?.code === "invalid_argument" ? "Couldn't save: this account can't edit the console." : "Couldn't save right now. Try again.", true); }
  finally { S.busy[k] = false; }
}
const commit = (...ks) => { ks.forEach(save); render(); };
const D_ = k => S.data[k];

/* site settings (public site reads this) */
const siteSettings = () => ({ siteMode: "live", soonMsg: "INBLOOM'27 is almost here. The full site goes live soon.", regOpen: true, regClosedMsg: "Registrations are closed right now. Check back soon.", ...(IB.siteSettings || {}) });

/* ---------- sample data ---------- */
function sample() {
  let seed = 27;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const first = ["Aarav", "Diya", "Kabir", "Ananya", "Vihaan", "Ishita", "Arjun", "Meera", "Rohan", "Sara", "Aditya", "Tara", "Kunal", "Nisha", "Rehan", "Zoya", "Dev", "Pooja", "Yash", "Riya", "Neel", "Aisha", "Om", "Kavya", "Siddharth", "Naina", "Aryan", "Simran", "Varun", "Anika"];
  const last = ["Sharma", "Iyer", "Khan", "Patel", "Nair", "Gupta", "Reddy", "Joshi", "Menon", "Das", "Bose", "Kulkarni", "Singh", "Fernandes", "Rao", "Shah", "Pillai", "Verma", "Chopra", "Desai"];
  const colleges = ["CHRIST Pune Lavasa", "CHRIST Bangalore Central", "CHRIST Bannerghatta Road", "CHRIST Kengeri", "CHRIST Yeshwanthpur", "CHRIST Delhi NCR"];
  const evs = IB.D.events;
  const day1 = new Date(2027, 1, 12, 8, 30).getTime();
  const used = new Set();
  const people = Array.from({ length: 150 }, (_, i) => {
    const f = pick(first), l = pick(last), e1 = pick(evs), team = rnd() < .45;
    const size = team ? 2 + Math.floor(rnd() * 5) : 1;
    const events = [e1.id]; if (rnd() < .3) { const e2 = pick(evs); if (e2.id !== e1.id) events.push(e2.id); }
    const inn = rnd() < .87;
    let pid; do { pid = "IB27-" + Math.floor(rnd() * 2176782335).toString(36).toUpperCase().padStart(6, "0").slice(-6); } while (used.has(pid)); used.add(pid);
    const paid = rnd(), utr = String(Math.floor(1e11 + rnd() * 9e11));
    return { id: pid, type: "PRNC", name: `${f} ${l}`, college: pick(colleges), fee: 199, utr, pay: inn ? "confirmed" : paid < .55 ? "pending" : paid < .93 ? "confirmed" : "rejected",
      email: `${f}.${l}${i}@example.com`.toLowerCase(), phone: "90000" + String(10000 + i).slice(-5), events, mode: team ? "Team" : "Individual",
      team: team ? pick(["Reel", "Frame", "Scene", "Take", "Cut", "Kirdaar", "Qala", "Marquee"]) + " " + pick(["Rebels", "Crew", "Squad", "Collective", "Company", "Unit"]) : "",
      size, status: inn ? "in" : "registered", checkedAt: inn ? day1 + Math.floor(rnd() * 5 * 3600e3) : 0, regAt: day1 - Math.floor(rnd() * 40 * 86400e3), sample: true };
  });
  // one contingent per campus, led by a CL with ACLs
  const ccs = colleges.map((college, i) => {
    const f = pick(first), l = pick(last), size = 8 + Math.floor(rnd() * 22), inn = i < 4;
    const events = [...new Set(Array.from({ length: 4 + Math.floor(rnd() * 5) }, () => pick(evs).id))];
    return { id: "CC27-" + Math.floor(rnd() * 2176782335).toString(36).toUpperCase().padStart(6, "0").slice(-6), type: "CC", name: `${f} ${l}`, college,
      email: `cl.${i + 1}@example.com`, phone: "91000" + String(10000 + i).slice(-5), events, mode: "Contingent", team: "", size,
      acls: Array.from({ length: 1 + (i % 2) }, (_, k) => ({ name: `${pick(first)} ${pick(last)}`, phone: "92000" + String(10000 + i * 3 + k).slice(-5) })),
      entries: Object.fromEntries(events.slice(0, 2).map(e => [e, 2])), pkg: i % 2 ? "acc" : "reg", accN: i % 2 ? Math.ceil(size / 2) : 0,
      fee: 1999, utr: String(Math.floor(1e11 + rnd() * 9e11)), pay: i < 4 ? "confirmed" : "pending",
      status: inn ? "in" : "registered", checkedAt: inn ? day1 + Math.floor(rnd() * 3 * 3600e3) : 0, regAt: day1 - Math.floor(rnd() * 40 * 86400e3), sample: true };
  });
  // one person registering two separate teams with the same email
  Object.assign(people[20], { mode: "Team", team: people[20].team || "Reel Crew", size: Math.max(3, people[20].size) });
  Object.assign(people[21], { name: people[20].name, email: people[20].email, phone: people[20].phone, college: people[20].college, mode: "Team", team: "Frame Unit", size: 4 });
  Object.assign(people[9], { utr: people[4].utr, pay: "pending", status: "registered", checkedAt: 0 }); // a reused UTR, so the duplicate check has something to catch
  const teamsOf = id => [...ccs, ...people].filter(p => p.events.includes(id)).slice(0, 8);
  const firstEv = evs[0]?.id, secondEv = evs[1]?.id;
  const crit = { [firstEv]: [["Creativity", 3], ["Technique", 2], ["Presentation", 1]].map(([name, w]) => ({ id: uid(), name, w })) };
  const scores = { [firstEv]: {} };
  teamsOf(firstEv).slice(0, 5).forEach(en => { scores[firstEv][en.id] = Object.fromEntries(["Judge 1", "Judge 2"].map(j => [j, Object.fromEntries(crit[firstEv].map(c => [c.id, 5 + Math.floor(rnd() * 6)]))])); });
  const roomList = [["Room 1", 0], ["Room 2", 0], ["Room 3", 0], ["Room 4", 0], ["Room 5", 0], ["Room 6", 0]].map(([name, cap]) => ({ id: uid(), name, cap }));
  const seeds = teamsOf(secondEv).map(p => p.team || (p.type === "CC" ? p.college : p.name)).slice(0, 6);
  return {
    participants: [...ccs, ...people],
    features: { judges: true, teams: true, payments: true, subs: true, rooms: true, tournament: true, mail: true },
    judging: { crit, scores },
    rooms: { list: roomList, assign: (() => {
      const as = {}, over = (a, b) => a.day === b.day && a.time < b.end && b.time < a.end;
      evs.slice(0, 14).forEach(e => { const r = roomList.find(r => !evs.some(o => as[o.id] === r.id && over(o, e))); if (r) as[e.id] = r.id; });
      const x = evs.slice(0, 14).filter(e => as[e.id]), pair = x.flatMap(a => x.filter(b => a.id < b.id && over(a, b)).map(b => [a, b]))[0];
      if (pair) as[pair[1].id] = as[pair[0].id]; // one clash on purpose, so the warning shows
      return as; })() },
    subs: evs.filter(e => ["media", "art"].includes(e.category)).slice(0, 3).flatMap(e => teamsOf(e.id).slice(0, 3).map((p, i) => ({ id: uid(), ev: e.id, entry: p.id, who: p.team || p.name,
      link: `https://example.com/entries/${e.id.toLowerCase()}-${i + 1}`, note: "", at: day1 - (i + 1) * 86400e3, reviewed: i === 0 }))),
    bracket: seeds.length > 1 ? { ev: secondEv, rounds: makeRounds(seeds) } : {},
    phases: [["Registration", 1], ["Check-in", 0], ["Opening ceremony", 0], ["Day 1 events", 0], ["Day 2 events", 0], ["Results", 0], ["Closing ceremony", 0]]
      .map(([name, done], i) => ({ id: uid(), name, done: !!done, live: i === 1 })),
    evstate: Object.fromEntries(evs.map((e, i) => [e.id, i < 3 ? "done" : i < 6 ? "live" : "upcoming"])),
    guests: [
      { id: uid(), group: "Judges", names: ["Judge 1", "Judge 2", "Judge 3"], note: "Dance & Theatre panels", ok: true },
      { id: uid(), group: "Mentors", names: ["Mentor 1", "Mentor 2"], note: "6 confirmed in total", ok: false },
      { id: uid(), group: "Chief guest", names: ["To be announced"], note: "Closing ceremony", ok: false }
    ],
    inventory: [
      ["Khana", "Lunch, dinner, evening snacks", "600 meals / day"], ["Swag", "T-shirts, stickers, lanyards", "650 kits"], ["Extension boards", "Stage and halls", "40"],
      ["Mic & projector", "Main stage + 3 halls", "4 sets"], ["Water", "Every floor", "60 cans"], ["Stage props", "Theatre and Fashion", "On request"]
    ].map(([name, items, qty], i) => ({ id: uid(), name, items, qty, ready: i < 2 })),
    requests: [
      ["DAN-01", "Speakers and a mixer", "1 set", "pending"], ["THE-01", "Spotlights", "4", "approved"], ["PHO-01", "Display boards", "10", "pending"],
      ["ART-01", "Easels", "20", "pending"], ["MUS-01", "Drum kit", "1", "rejected"], ["FAS-02", "Full-length mirrors", "6", "approved"]
    ].map(([ev, item, qty, status], i) => ({ id: uid(), ev, item, qty, status, need: i % 2 ? 2 : 1, note: "", by: cat[(evs.find(e => e.id === ev) || {}).category]?.name + " head", at: day1 - (6 - i) * 86400e3 })),
    announcements: [
      { id: uid(), text: "Lunch is served in the cafeteria, 1 pm to 2:30 pm", aud: "everyone", at: day1 + 4.5 * 3600e3, reach: 150 },
      { id: uid(), text: "Event heads: report to the SWO desk by 8 am", aud: "heads", at: day1 - 86400e3, reach: 8 }
    ],
    qa: [
      ["Can I take part in two events on the same day?", "pending"], ["Where do outstation students collect their passes?", "pending"],
      ["Is there a dress code for the opening ceremony?", "approved", "Come as your favourite film character if you like. It's optional."],
      ["Can we bring our own music on a pen drive?", "pending"], ["Will certificates be given to all participants?", "hidden"], ["Is food included with registration?", "pending"]
    ].map(([q, status, answer], i) => ({ id: uid(), q, status, answer: answer || "", from: people[i * 7].name, at: day1 - i * 3600e3 })),
    members: [
      ["SWO Coordinator", "swo.coordinator@example.com", "super", ""], ["Festival Convenor", "convenor@example.com", "admin", ""],
      ...IB.D.categories.map(c => [`${c.name} head`, `${c.id}.head@example.com`, "head", c.id]),
      ["Gate volunteer 1", "gate1@example.com", "gate", ""], ["Gate volunteer 2", "gate2@example.com", "gate", ""],
      ["Judge 1", "judge1@example.com", "judge", ""], ["Judge 2", "judge2@example.com", "judge", ""]
    ].map(([name, email, role, ev]) => ({ id: uid(), name, email, role, ev, sample: true })),
    roles: defaultRoles(),
    mail: [{ id: uid(), to: "all", subject: "Your INBLOOM'27 pass", body: TPL[0][2], at: day1 - 3 * 86400e3, count: 150, status: "Demo: not sent" }]
  };
}
function makeRounds(names) {
  let n = 2; while (n < names.length) n *= 2;
  const slots = [...names, ...Array(n - names.length).fill("")];
  const r0 = []; for (let i = 0; i < n / 2; i++) r0.push({ a: slots[i], b: slots[n - 1 - i], w: "" });
  r0.forEach(m => { if (m.a && !m.b) m.w = m.a; if (m.b && !m.a) m.w = m.b; });
  const rounds = [r0]; let k = n / 4;
  while (k >= 1) { rounds.push(Array.from({ length: k }, () => ({ a: "", b: "", w: "" }))); k /= 2; }
  flow(rounds); return rounds;
}
function flow(rounds) {
  for (let r = 1; r < rounds.length; r++) rounds[r].forEach((m, i) => {
    const a = rounds[r - 1][i * 2].w, b = rounds[r - 1][i * 2 + 1].w;
    if (m.a !== a || m.b !== b) { m.a = a; m.b = b; if (m.w && m.w !== a && m.w !== b) m.w = ""; }
  });
}
const TPL = [
  ["Your pass", "Your INBLOOM'27 pass", "Hi {name},\n\nYou're registered for INBLOOM'27 on 12 and 13 February 2027 (dates subject to change) at CHRIST (Deemed to be University), Pune Lavasa Campus.\n\nYour pass code is {pass}. Show the QR code on your pass at the gate.\n\nSee you there,\nStudent Welfare Office"],
  ["Schedule update", "INBLOOM'27 schedule update", "Hi {name},\n\nThere's an update to the schedule for your events. Check the Schedule page for the latest times and venues.\n\nStudent Welfare Office"],
  ["Day-before reminder", "INBLOOM'27 starts tomorrow", "Hi {name},\n\nINBLOOM'27 starts tomorrow. Carry your college ID and your pass ({pass}).\n\nSee you at the gate,\nStudent Welfare Office"]
];

/* ---------- acting-as role ---------- */
let acting = "owner";
const actor = () => acting === "owner" ? { name: S.owner ? "Owner" : "Organiser", role: "super", ev: "" } : (D_("members").find(m => m.id === acting) || { name: "Organiser", role: "super", ev: "" });
const roleOf = a => D_("roles").find(r => r.id === a.role) || D_("roles")[0];
const can = p => { const r = roleOf(actor()); return r.locked || r.perms.includes(p); };
const canMod = m => { const x = MODS.find(y => y[0] === m); return feat(x[4]) && [].concat(x[2]).some(can); };

/* ---------- shell ---------- */
let mod = "dashboard", ready = false, opening = false;
const gate = (title, text, extra = "") => `<div class="adm-gate-card"><p class="adm-admit">Admit one &middot; organisers only</p><h3>${title}</h3><p>${text}</p>${extra}</div>`;
async function open() {
  if (ready) { render(); return; }
  if (opening) return; opening = true;
  root.innerHTML = gate("Checking your pass", "One moment while we check who's signed in.");
  const use = window.claude?.use;
  const t = setTimeout(() => { if (!ready) root.innerHTML = gate("Still checking", "This is taking longer than usual.", demoBtn()); }, 10000);
  const [db, u] = use ? await Promise.all([use("db"), use("user")]) : [null, null];
  const canEdit = u ? !!(await u.canEdit()) : false;
  S.owner = u ? !!(await u.isOwner()) : false;
  clearTimeout(t);
  if (db && canEdit) return start("db", db);
  root.innerHTML = gate(db ? "Organisers only" : "Sign in to continue",
    db ? "You're signed in, but this account isn't on the organiser list. Ask the site owner to add you as an Editor from the Share menu on claude.ai, then reload."
       : "The organiser console uses your Claude account as the login. Only the site owner and organisers added as Editors can open the real console.",
    (db ? "" : `<a class="btn solid" href="https://claude.ai/login" target="_blank" rel="noopener">Sign in to Claude</a> `) + demoBtn());
  opening = false;
}
const demoBtn = () => `<button type="button" class="btn line" data-act="demo">Try the demo console</button><p class="adm-small">The demo uses sample data and saves only in your browser.</p>`;
function start(mode, db) {
  S.mode = mode; S.db = db; ready = true;
  if (mode === "local") {
    S.data = Object.assign(Object.fromEntries(KEYS.map(k => [k, blank(k)])), lsGet("ib27-console-demo") || sample());
    const known = new Set(P().map(p => p.id)), mine = (lsGet("ib27-registrations") || []).filter(r => r && r.id && !known.has(r.id)).map(fromReg);
    P().forEach(norm); assignCodes();
    if (mine.length) { P().unshift(...mine); assignCodes(); lsSet("ib27-console-demo", S.data); setTimeout(() => toast(`Added ${plural(mine.length, "registration")} made in this browser`), 60); }
    KEYS.forEach(k => S.loaded.add(k));
    render(); return;
  }
  KEYS.forEach(k => S.data[k] = blank(k));
  for (const k of KEYS) db.doc("console/" + k).onSnapshot(s => {
    if (S.busy[k]) return;
    const v = s.exists ? s.data().v : undefined;
    S.data[k] = v === undefined ? blank(k) : clone(v);
    if (k === "participants") { S.data[k].forEach(norm); assignCodes(S.data[k]); }
    S.loaded.add(k);
    if (!root.contains(document.activeElement) || document.activeElement === document.body) render();
  }, () => {});
  render();
}

function render() {
  if (!ready) return;
  if (!canMod(mod)) mod = MODS.find(m => canMod(m[0]))?.[0] || "dashboard";
  const a = actor(), mem = D_("members");
  const empty = S.mode === "db" && S.loaded.size >= KEYS.length && !D_("participants").length && !D_("members").length;
  root.innerHTML = `
  <div class="con">
    <aside class="con-side">
      <div class="con-brand"><b>INBLOOM'27</b><span>${S.mode === "local" ? "Demo console" : "Organiser console"}</span></div>
      <nav class="con-nav" aria-label="Console">${MODS.map(([k, n, , d]) => (SECTIONS[k] && MODS.slice(MODS.findIndex(m => m[0] === k)).some(m => canMod(m[0])) ? `<p class="con-sec">${SECTIONS[k]}</p>` : "") +
        (canMod(k) ? `<button type="button" data-mod="${k}" aria-current="${k === mod}">${ico(d)}<span>${n}</span>${badge(k)}</button>` : "")).join("")}</nav>
      <label class="con-as"><span>Acting as</span><select id="conAs">
        <option value="owner"${acting === "owner" ? " selected" : ""}>${S.owner ? "You (owner)" : "You"} &middot; Super admin</option>
        ${mem.map(m => `<option value="${m.id}"${acting === m.id ? " selected" : ""}>${esc(m.name)} &middot; ${esc((D_("roles").find(r => r.id === m.role) || {}).name || m.role)}</option>`).join("")}
      </select></label>
      ${S.mode === "local" ? `<button type="button" class="con-exit" data-act="exitDemo">Leave demo</button>` : ""}
    </aside>
    <div class="con-main">
      ${S.mode === "local" ? `<p class="con-banner">Demo console: sample data, saved only in this browser. Nothing here reaches the real site.</p>` : ""}
      ${empty ? `<div class="con-banner big">The console is empty. <button type="button" class="btn solid" data-act="seed">Load sample data</button> or start adding participants and team members.</div>` : ""}
      <header class="con-top"><div><p class="con-crumb">${esc(a.name)} &middot; ${esc(roleOf(a).name)}${a.ev ? " &middot; " + esc(cat[a.ev]?.name || "") : ""}</p>
        <h3 class="con-h">${MODS.find(m => m[0] === mod)[1]}</h3></div><span class="live-dot">Live</span></header>
      <div class="con-body" id="conBody">${VIEWS[mod]()}</div>
    </div>
  </div>
  <div class="toast" id="toast" role="status"></div>`;
  after[mod]?.();
}
function badge(k) {
  const n = k === "inventory" ? D_("requests").filter(r => r.status === "pending").length : k === "qa" ? D_("qa").filter(q => q.status === "pending").length
    : k === "payments" ? P().filter(p => p.pay === "pending").length : 0;
  return n ? `<i class="nb">${n}</i>` : "";
}
let toastT;
function toast(t, bad) { const el = $("#toast"); if (!el) return; el.textContent = t; el.className = "toast on" + (bad ? " bad" : ""); clearTimeout(toastT); toastT = setTimeout(() => el.className = "toast", 3200); }

/* ---------- helpers ---------- */
const P = () => D_("participants");
const showName = () => can("people");
// one row per team/entry: a contingent sending 2 teams to an event shows up twice
function entriesFor(ev) {
  return P().filter(p => p.events.includes(ev)).flatMap(p => {
    const base = p.type === "CC" ? p.college : p.team || p.name, n = Math.max(1, +p.entries?.[ev] || 1);
    const anon = `${ev} · ${p.code || "code pending"}`;
    return n === 1 ? [{ key: p.id, label: base, anon, p }] : Array.from({ length: n }, (_, k) => { const L = String.fromCharCode(65 + k); return { key: `${p.id}/${k + 1}`, label: `${base}, team ${L}`, anon: `${anon} · ${L}`, p }; });
  });
}
const pkgLabel = p => p.pkg === "acc" ? `Registration + accommodation${p.size > 1 ? ` (${p.accN || p.size} staying)` : ""}` : "Registration only";
const inr = n => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
function norm(p) { p.type ||= "PRNC"; p.pay ||= "free"; p.fee = +p.fee || 0; p.size = +p.size || 1; return p; }
// Every contingent gets a private "CL ###" code and every individual registration an "NC ###" code.
// Missing codes are filled the same way on every device: a hash of the pass ID, stepping on past any code already taken.
function assignCodes(list = P()) {
  const used = new Set(list.map(p => p.code).filter(Boolean));
  [...list].filter(p => !p.code).sort((a, b) => (a.regAt || 0) - (b.regAt || 0) || a.id.localeCompare(b.id)).forEach(p => {
    const pre = p.type === "CC" ? "CL" : "NC";
    let h = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 900;
    for (let i = 0; i < 900 && used.has(`${pre} ${100 + h}`); i++) h = (h + 1) % 900;
    p.code = `${pre} ${100 + h}`; used.add(p.code);
  });
  return list;
}
function fromReg(r) {
  const cc = r.type === "CC";
  return norm({ id: String(r.id).slice(0, 20), type: cc ? "CC" : "PRNC", name: String(cc ? r.cl?.name : r.name || "").slice(0, 80), college: String(r.college || "").slice(0, 120),
    email: String(cc ? r.cl?.email : r.email || "").slice(0, 120), phone: String(cc ? r.cl?.phone : r.phone || "").slice(0, 20), events: (r.events || []).slice(0, 30),
    mode: cc ? "Contingent" : r.mode || "Individual", team: r.team || "", size: cc ? +r.size || 1 : r.mode === "Team" ? 1 + String(r.members || "").split("\n").filter(x => x.trim()).length : 1,
    acls: cc ? (r.acls || []).slice(0, 2) : [], entries: cc && r.entries ? Object.fromEntries(Object.entries(r.entries).slice(0, 30).map(([k, v]) => [k, Math.max(1, Math.min(10, +v || 1))])) : {}, fee: +r.fee || 0, utr: String(r.utr || "").slice(0, 20), pay: r.fee ? "pending" : "free",
    pkg: r.pkg === "acc" ? "acc" : "reg", accN: Math.max(0, +r.accN || 0),
    status: "registered", checkedAt: 0, regAt: Date.parse(r.at) || Date.now(), web: true, ...(/^(CL|NC) \d{3}$/.test(r.code || "") ? { code: r.code } : {}) });
}
const evName = id => IB.D.events.find(e => e.id === id)?.title || id;
const evOpts = (sel, only) => IB.D.events.filter(e => !only || e.category === only).map(e => `<option value="${esc(e.id)}"${e.id === sel ? " selected" : ""}>${esc(e.title)} (${esc(e.id)})</option>`).join("");
const audOpts = sel => [["everyone", "Everyone"], ["participants", "All participants"], ["in", "Checked-in participants"], ["out", "Not arrived yet"], ["heads", "Event heads"], ["gate", "Gate volunteers"],
  ...IB.D.categories.map(c => ["cat:" + c.id, `Participants in ${c.name}`])].map(([v, n]) => `<option value="${v}"${v === sel ? " selected" : ""}>${esc(n)}</option>`).join("");
function audience(a) {
  const ps = P(), m = D_("members");
  if (a === "participants") return ps;
  if (a === "in") return ps.filter(p => p.status === "in");
  if (a === "out") return ps.filter(p => p.status !== "in");
  if (a === "heads") return m.filter(x => x.role === "head");
  if (a === "gate") return m.filter(x => x.role === "gate");
  if (a.startsWith("cat:")) { const c = a.slice(4); return ps.filter(p => p.events.some(id => IB.D.events.find(e => e.id === id)?.category === c)); }
  return [...ps, ...m];
}
const audName = a => ({ everyone: "Everyone", participants: "All participants", in: "Checked-in participants", out: "Not arrived yet", heads: "Event heads", gate: "Gate volunteers" })[a] || (a.startsWith("cat:") ? `${cat[a.slice(4)]?.name} participants` : a);
const stat = (label, val, c) => `<div class="tile" style="--c:${c}"><span>${label}</span><b>${val}</b></div>`;
const chip = s => `<span class="st st-${esc(s)}">${esc({ in: "Checked in", registered: "Not arrived", pending: "Pending", approved: "Approved", rejected: "Rejected", hidden: "Hidden", answered: "Answered", live: "Live", done: "Done", upcoming: "Upcoming", confirmed: "Confirmed", free: "No fee", CC: "Contingent", PRNC: "Individual" }[s] || s)}</span>`;

/* ---------- CSV / downloads ---------- */
const csvCell = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
async function offer(filename, data) {
  const dl = window.claude?.use ? await window.claude.use("downloads") : null;
  if (dl) { try { await dl.save({ filename, data }); toast("Saved " + filename); return; } catch (e) { if (e?.code === "declined") return; } }
  try { await navigator.clipboard.writeText(data); toast("Download isn't available here, so the data was copied to your clipboard."); }
  catch (e) { toast("Couldn't download or copy here.", true); }
}
function exportCSV() {
  const rows = [["Pass ID", "Type", "Name", "College", "Email", "Phone", "Events", "Mode", "Team", "Members", "Fee", "UTR", "Payment", "Status", "Checked in at"],
    ...P().map(p => [p.id, p.type === "CC" ? "Contingent" : "Individual", p.name, p.college, p.email, p.phone, p.events.map(evName).join("; "), p.mode, p.team, p.size, p.fee, p.utr || "", p.pay, p.status === "in" ? "Checked in" : "Not arrived", fmtT(p.checkedAt)])];
  offer("inbloom27-attendance.csv", rows.map(r => r.map(csvCell).join(",")).join("\n"));
}

/* ---------- check-in ---------- */
let lastScan = null;
function checkIn(code, how) {
  code = String(code || "").trim().toUpperCase().replace(/^.*?((?:IB|CC)27-[A-Z0-9]{6}).*$/, "$1");
  const p = P().find(x => x.id === code);
  if (!p) { lastScan = { ok: false, msg: `No pass found for "${code || "(empty)"}".` }; render(); return; }
  if (p.status === "in") { lastScan = { ok: "warn", p, msg: `Already checked in at ${fmtT(p.checkedAt)}.` }; render(); return; }
  if (feat("payments") && p.pay === "pending") { lastScan = { ok: "warn", p, msg: "Payment not verified yet. Send them to the finance desk, or confirm it under Payments." }; render(); return; }
  if (p.pay === "rejected") { lastScan = { ok: false, p, msg: "Payment was rejected. Entry can't be allowed until it's sorted out." }; render(); return; }
  p.status = "in"; p.checkedAt = Date.now(); p.via = how;
  lastScan = { ok: true, p, msg: "Checked in. Welcome to INBLOOM'27." };
  commit("participants");
}
async function scanFile(file) {
  if (!file) return;
  try {
    await needScan();
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
    const res = window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    if (!res) { lastScan = { ok: false, msg: "Couldn't find a QR code in that photo. Try again closer, or type the pass code." }; render(); return; }
    checkIn(res.data, "scan");
  } catch (e) { lastScan = { ok: false, msg: "Couldn't read that image. Type the pass code instead." }; render(); }
}

/* ---------- pass ---------- */
async function qrSvg(text) {
  await needQR();
  const q = window.qrcode(0, "M"); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}
async function showPass(id) {
  const p = P().find(x => x.id === id); if (!p) return;
  const dlg = $("#passDlg");
  $("#passBody").innerHTML = `<div class="pass${p.type === "CC" ? " cc" : ""}"><div class="pass-top"><b>INBLOOM'27</b><span>${p.type === "CC" ? `Contingent &middot; admits ${p.size}` : "Admit one"} &middot; 12 &amp; 13 Feb 2027</span></div>
    <div class="pass-qr" id="passQr">Loading QR...</div><p class="pass-id">${esc(p.id)}</p><p class="pass-name">${esc(p.name)}</p>${p.code ? `<p class="pass-code"><span>${p.type === "CC" ? "College code" : "Entry code"}</span>${esc(p.code)}</p>` : ""}
    <dl><div><dt>College</dt><dd>${esc(p.college)}</dd></div><div><dt>Events</dt><dd>${p.events.map(e => esc(evName(e))).join(", ")}</dd></div>
    <div><dt>Entry</dt><dd>${esc(p.mode)}${p.team ? ": " + esc(p.team) : ""} &middot; ${plural(p.size, "member")}</dd></div><div><dt>Status</dt><dd>${chip(p.status)}</dd></div><div><dt>Package</dt><dd>${pkgLabel(p)}</dd></div>${p.fee ? `<div><dt>Payment</dt><dd>${inr(p.fee)} &middot; ${chip(p.pay)}</dd></div>` : ""}</dl>
    ${p.pay === "confirmed" ? `<span class="stamp">Confirmed</span>` : ""}
    <p class="pass-foot">CHRIST (Deemed to be University), Pune Lavasa Campus</p></div>
    <div class="ctas left"><button type="button" class="btn solid" data-act="copyPass" data-id="${esc(p.id)}">Copy pass code</button>${p.status !== "in" && (can("gate") || can("people")) ? `<button type="button" class="btn line" data-act="in" data-id="${esc(p.id)}">Check in now</button>` : ""}</div>`;
  dlg.showModal();
  try { $("#passQr").innerHTML = await qrSvg(p.id); } catch (e) { $("#passQr").textContent = "QR unavailable"; }
}

/* ---------- views ---------- */
let pq = "", pf = "all", pe = "all", page = 0, rf = "pending", qf = "pending", mailDraft = null, editPhase = null;
let payF = "pending", jEv = "", sEv = "all", tEv = "", formDraft = null;
const VIEWS = {
  dashboard() {
    const ps = P(), n = ps.length, inn = ps.filter(p => p.status === "in"), pct = n ? Math.round(inn.length / n * 100) : 0;
    const memT = ps.reduce((a, p) => a + (+p.size || 1), 0), memIn = inn.reduce((a, p) => a + (+p.size || 1), 0);
    const ph = D_("phases"), done = ph.filter(x => x.done).length, live = ph.find(x => x.live);
    const C = 2 * Math.PI * 52;
    const byCat = IB.D.categories.map(c => [c, ps.filter(p => p.events.some(id => IB.D.events.find(e => e.id === id)?.category === c.id)).length]);
    const maxC = Math.max(1, ...byCat.map(x => x[1]));
    const feed = [...inn].sort((a, b) => b.checkedAt - a.checkedAt).slice(0, 7);
    return `
    <div class="dash-hero">
      <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="ring-v" cx="60" cy="60" r="52" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}"/></svg><div><b>${pct}%</b><span>Arrived</span></div></div>
      <div class="dh-main"><p class="eyebrow-s">Attendance</p><p class="dh-num">${inn.length}</p><p class="dh-of">/ ${plural(n, "participant")} checked in</p>
        <div class="ctas left">${can("gate") || can("people") ? `<button type="button" class="btn light" data-goto="attendance">+ Manual check-in</button>` : ""}<button type="button" class="btn ghost" data-act="csv">Export CSV</button></div></div>
    </div>
    <div class="tiles">${stat("Total registered", n, "#1f4fb4")}${stat("Checked in", inn.length, "#1f7a4a")}${stat("Not arrived", n - inn.length, "#b7791f")}${stat("Members present", `${memIn}/${memT}`, "#c4262e")}</div>
    <p class="con-split">${P().filter(p => p.type === "CC").length} contingents &middot; ${P().filter(p => p.type !== "CC").length} individual registrations</p>
    <div class="dash-grid">
      <section class="panel"><h4>Event progress <span>${ph.length ? Math.round(done / ph.length * 100) : 0}%</span></h4>
        <ol class="stepper">${ph.map(x => `<li class="${x.done ? "done" : ""}${x.live ? " live" : ""}"><i></i><span>${esc(x.name)}</span></li>`).join("")}</ol>
        <p class="muted">${live ? `Live now: <b>${esc(live.name)}</b>` : "No phase is live."}</p></section>
      <section class="panel"><h4>Needs attention</h4><ul class="todo">
        ${feat("payments") && can("pay") ? `<li><b>${P().filter(p => p.pay === "pending").length}</b> payments to verify</li>` : ""}
        <li><b>${D_("requests").filter(r => r.status === "pending").length}</b> inventory requests waiting</li>
        <li><b>${D_("qa").filter(q => q.status === "pending").length}</b> questions to moderate</li>
        <li><b>${D_("guests").filter(g => !g.ok).length}</b> guest groups not confirmed</li>
        <li><b>${D_("inventory").filter(g => !g.ready).length}</b> logistics items not ready</li></ul></section>
      <section class="panel"><h4>Recent check-ins</h4>${feed.length ? `<ul class="feed">${feed.map(p => `<li><button type="button" data-pass="${esc(p.id)}"><b>${esc(p.name)}</b><span>${esc(p.college)}</span></button><time>${fmtT(p.checkedAt)}</time></li>`).join("")}</ul>` : `<p class="muted">No check-ins yet.</p>`}</section>
      <section class="panel"><h4>Registrations by category</h4><div class="bars">${byCat.map(([c, v]) => `<div class="bar"><span>${esc(c.name)}</span><i><em style="width:${(v / maxC * 100).toFixed(0)}%;background:${COLORS[c.id]}"></em></i><b>${v}</b></div>`).join("")}</div></section>
    </div>`;
  },

  attendance() {
    const q = pq.toLowerCase();
    let list = P().filter(p => (pf === "all" || (pf === "in" ? p.status === "in" : p.status !== "in")) && (pe === "all" || p.events.includes(pe)) &&
      (!q || [p.id, p.name, p.college, p.email, p.team].join(" ").toLowerCase().includes(q)));
    const per = 25, pages = Math.max(1, Math.ceil(list.length / per)); page = Math.min(page, pages - 1);
    const shown = list.slice(page * per, page * per + per);
    const ls = lastScan;
    return `
    ${can("gate") || can("people") ? `<section class="panel gate">
      <h4>Gate check-in</h4>
      <form class="gate-row" id="gateForm"><label class="af"><span>Pass code</span><input id="gateCode" placeholder="IB27-XXXXXX" autocomplete="off" autocapitalize="characters"></label>
        <button class="btn solid" type="submit">Check in</button>
        <label class="btn line file">Scan pass photo<input type="file" id="scanIn" accept="image/*" capture="environment"></label></form>
      <p class="muted small">On a phone, "Scan pass photo" opens the camera: snap the QR on the participant's pass and they're checked in.</p>
      ${ls ? `<div class="scan ${ls.ok === true ? "ok" : ls.ok === "warn" ? "warn" : "bad"}"><b>${esc(ls.msg)}</b>${ls.p ? `<span>${esc(ls.p.name)} &middot; ${esc(ls.p.college)} &middot; ${plural(ls.p.size, "member")} &middot; ${ls.p.events.map(e => esc(evName(e))).join(", ")}</span>` : ""}</div>` : ""}
    </section>` : ""}
    ${can("people") ? `<section class="panel">
      <div class="panel-head"><h4>Participants <span>${list.length}</span></h4><div class="ctas left"><button type="button" class="btn line" data-act="csv">Export CSV</button><button type="button" class="btn solid" data-act="addP">Add participant</button></div></div>
      <div class="tools"><input type="search" id="pq" placeholder="Search name, pass, college" value="${esc(pq)}">
        <select id="pf"><option value="all">Everyone</option><option value="in"${pf === "in" ? " selected" : ""}>Checked in</option><option value="out"${pf === "out" ? " selected" : ""}>Not arrived</option></select>
        <select id="pe"><option value="all">All events</option>${evOpts(pe)}</select></div>
      <div id="addPBox"></div>
      <div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Pass</th><th>Name</th><th>College</th><th>Events</th><th>Entry</th><th>Status</th><th></th></tr></thead><tbody>
      ${shown.map(p => `<tr><td><button type="button" class="link" data-pass="${esc(p.id)}">${esc(p.id)}</button></td><td>${esc(p.name)}</td><td>${esc(p.college)}</td>
        <td>${p.events.map(e => esc(evName(e))).join(", ")}</td><td>${esc(p.mode)}${p.size > 1 ? ` (${p.size})` : ""}</td><td>${chip(p.status)}</td>
        <td class="act">${p.status === "in" ? `<button type="button" class="mini" data-act="undo" data-id="${esc(p.id)}">Undo</button>` : `<button type="button" class="mini dark" data-act="in" data-id="${esc(p.id)}">Check in</button>`}</td></tr>`).join("") || `<tr><td colspan="7">No participants match.</td></tr>`}
      </tbody></table></div>
      <div class="pager"><button type="button" class="mini" data-act="pg" data-d="-1"${page ? "" : " disabled"}>Previous</button><span>Page ${page + 1} of ${pages}</span><button type="button" class="mini" data-act="pg" data-d="1"${page < pages - 1 ? "" : " disabled"}>Next</button></div>
    </section>` : ""}`;
  },

  events() {
    const ph = D_("phases"), done = ph.filter(x => x.done).length, es = D_("evstate");
    return `
    <section class="panel"><div class="panel-head"><h4>Event progress</h4><b class="pct">${ph.length ? Math.round(done / ph.length * 100) : 0}%</b></div>
      <ol class="stepper big">${ph.map(x => `<li class="${x.done ? "done" : ""}${x.live ? " live" : ""}"><i></i><span>${esc(x.name)}</span></li>`).join("")}</ol></section>
    <section class="panel"><h4>Phases</h4><p class="muted small">Tick a phase when it's done, set the one that's happening now as live, rename, reorder or add phases.</p>
      <ul class="phases">${ph.map((x, i) => `<li class="${x.live ? "live" : ""}">
        <span class="ord"><button type="button" class="mini" data-act="phUp" data-i="${i}" aria-label="Move up"${i ? "" : " disabled"}>&uarr;</button><button type="button" class="mini" data-act="phDn" data-i="${i}" aria-label="Move down"${i < ph.length - 1 ? "" : " disabled"}>&darr;</button></span>
        <label class="ck"><input type="checkbox" data-act="phDone" data-i="${i}"${x.done ? " checked" : ""}><span class="sr">Done</span></label>
        ${editPhase === x.id ? `<input class="ph-edit" data-i="${i}" value="${esc(x.name)}" aria-label="Phase name">` : `<b>${esc(x.name)}</b>`}
        ${x.live ? `<span class="st st-live">Live</span>` : `<button type="button" class="mini" data-act="phLive" data-i="${i}">Set live</button>`}
        <button type="button" class="mini" data-act="phEdit" data-i="${i}">${editPhase === x.id ? "Save" : "Rename"}</button>
        <button type="button" class="mini x" data-act="phDel" data-i="${i}" aria-label="Delete ${esc(x.name)}">&times;</button></li>`).join("")}</ul>
      <form class="inline-add" id="phAdd"><input placeholder="New phase name" id="phName" aria-label="New phase name"><button class="btn line" type="submit">Add phase</button></form></section>
    <section class="panel"><h4>Events on the day</h4><div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Event</th><th>Category</th><th>When</th><th>Status</th></tr></thead><tbody>
      ${IB.D.events.map(e => `<tr><td>${esc(e.title)}</td><td>${esc(cat[e.category].name)}</td><td>${IB.when(e)}</td>
        <td><select data-act="evs" data-id="${esc(e.id)}" aria-label="Status of ${esc(e.title)}">${["upcoming", "live", "done"].map(s => `<option value="${s}"${(es[e.id] || "upcoming") === s ? " selected" : ""}>${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}</select></td></tr>`).join("")}
    </tbody></table></div></section>
    <section class="panel"><div class="panel-head"><h4>Guests</h4></div>
      <ul class="guests">${D_("guests").map((g, i) => `<li><div class="av">${g.names.slice(0, 3).map(n => `<i>${esc(n.split(" ").map(w => w[0]).join("").slice(0, 2))}</i>`).join("")}</div>
        <div><b>${esc(g.group)}</b><span>${g.names.map(esc).join(", ")}${g.note ? " &middot; " + esc(g.note) : ""}</span></div>
        <label class="ck"><input type="checkbox" data-act="gOk" data-i="${i}"${g.ok ? " checked" : ""}><span>Confirmed</span></label>
        <button type="button" class="mini x" data-act="gDel" data-i="${i}" aria-label="Remove ${esc(g.group)}">&times;</button></li>`).join("")}</ul>
      <form class="inline-add" id="gAdd"><input id="gGroup" placeholder="Group (e.g. Judges)" aria-label="Guest group"><input id="gNames" placeholder="Names, separated by commas" aria-label="Guest names"><input id="gNote" placeholder="Note" aria-label="Note"><button class="btn solid" type="submit">+ Add guest</button></form></section>`;
  },

  inventory() {
    const a = actor(), mine = roleOf(a).id === "head" && a.ev;
    let reqs = D_("requests").filter(r => rf === "all" || r.status === rf);
    if (mine && !can("invOk")) reqs = reqs.filter(r => IB.D.events.find(e => e.id === r.ev)?.category === a.ev);
    return `
    ${can("invReq") ? `<section class="panel"><h4>Request something for your event</h4>
      <form class="req-form" id="reqForm">
        <label class="af"><span>Event</span><select id="rEv">${evOpts("", mine ? a.ev : "")}</select></label>
        <label class="af"><span>What do you need?</span><input id="rItem" placeholder="e.g. Speakers and a mixer" required></label>
        <label class="af"><span>Quantity</span><input id="rQty" placeholder="e.g. 2"></label>
        <label class="af"><span>Needed on</span><select id="rDay"><option value="1">Day 1, 12 Feb</option><option value="2">Day 2, 13 Feb</option></select></label>
        <label class="af wide"><span>Note for the logistics team</span><input id="rNote" placeholder="Optional"></label>
        <button class="btn solid" type="submit">Send request</button></form></section>` : ""}
    <section class="panel"><div class="panel-head"><h4>Requests</h4>
      <div class="seg3">${["pending", "approved", "rejected", "all"].map(s => `<button type="button" data-rf="${s}" aria-pressed="${rf === s}">${s[0].toUpperCase() + s.slice(1)} <i>${s === "all" ? D_("requests").length : D_("requests").filter(r => r.status === s).length}</i></button>`).join("")}</div></div>
      <div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Event</th><th>Item</th><th>Qty</th><th>Needed</th><th>From</th><th>Status</th><th></th></tr></thead><tbody>
      ${reqs.map(r => `<tr><td>${esc(evName(r.ev))}</td><td>${esc(r.item)}${r.note ? `<small class="muted"> &middot; ${esc(r.note)}</small>` : ""}</td><td>${esc(r.qty)}</td><td>Day ${r.need}</td><td>${esc(r.by)}</td><td>${chip(r.status)}</td>
        <td class="act">${can("invOk") && r.status === "pending" ? `<button type="button" class="mini dark" data-act="rOk" data-id="${r.id}">Approve</button><button type="button" class="mini" data-act="rNo" data-id="${r.id}">Reject</button>` : ""}<button type="button" class="mini x" data-act="rDel" data-id="${r.id}" aria-label="Delete request">&times;</button></td></tr>`).join("") || `<tr><td colspan="7">No requests here.</td></tr>`}
      </tbody></table></div></section>
    ${can("invOk") ? `<section class="panel"><div class="panel-head"><h4>Logistics & inventory</h4></div>
      <ul class="inv">${D_("inventory").map((x, i) => `<li><span class="inv-ic">${esc(x.name[0])}</span><div><b>${esc(x.name)}</b><span>${esc(x.items)}${x.qty ? " &middot; " + esc(x.qty) : ""}</span></div>
        <label class="ck"><input type="checkbox" data-act="iOk" data-i="${i}"${x.ready ? " checked" : ""}><span>Ready</span></label><button type="button" class="mini x" data-act="iDel" data-i="${i}" aria-label="Remove ${esc(x.name)}">&times;</button></li>`).join("")}</ul>
      <form class="inline-add" id="iAdd"><input id="iName" placeholder="Category (e.g. Chairs)" aria-label="Category"><input id="iItems" placeholder="What it covers" aria-label="What it covers"><input id="iQty" placeholder="Quantity" aria-label="Quantity"><button class="btn solid" type="submit">+ Add category</button></form></section>` : ""}`;
  },

  announce() {
    const ann = D_("announcements");
    return `
    <section class="panel"><h4>Send an announcement</h4>
      <form id="annForm" class="ann-form">
        <label class="af"><span>Message</span><textarea id="aText" rows="3" maxlength="240" placeholder="e.g. Lunch is served in Hall B at 1 pm"></textarea></label>
        <label class="af"><span>Send to</span><select id="aAud">${audOpts("everyone")}</select></label>
        ${S.mode === "db" && can("site") ? `<label class="ck"><input type="checkbox" id="aSite"><span>Also show it on the website's announcement strip</span></label>` : ""}
        <button class="btn solid" type="submit">Send announcement</button>
        <p class="muted small">Demo: announcements are logged here with their reach. Delivering them by SMS, WhatsApp or app needs the full version.</p>
      </form></section>
    <section class="panel"><h4>Sent <span>${ann.length}</span></h4><ul class="ann-log">${[...ann].sort((a, b) => b.at - a.at).map(x => `<li><p class="ann-card">&ldquo;${esc(x.text)}&rdquo;</p><span>${esc(audName(x.aud))} &middot; reached ${x.reach} &middot; ${fmtT(x.at)}</span></li>`).join("") || `<li class="muted">Nothing sent yet.</li>`}</ul></section>`;
  },

  qa() {
    const all = D_("qa"), list = all.filter(q => qf === "all" || q.status === qf);
    return `<section class="panel"><div class="panel-head"><h4>Questions from participants</h4>
      <div class="seg3">${["pending", "approved", "answered", "hidden", "all"].map(s => `<button type="button" data-qf="${s}" aria-pressed="${qf === s}">${s[0].toUpperCase() + s.slice(1)} <i>${s === "all" ? all.length : all.filter(q => q.status === s).length}</i></button>`).join("")}</div></div>
      <ul class="qa">${list.map(q => `<li><p class="qa-q">${esc(q.q)}</p><span class="muted small">${esc(q.from)} &middot; ${fmtT(q.at)} &middot; ${chip(q.status)}</span>
        ${q.answer ? `<p class="qa-a">${esc(q.answer)}</p>` : ""}
        <div class="qa-act"><input data-ans="${q.id}" placeholder="Write an answer" aria-label="Answer" value="${esc(q.answer)}"><button type="button" class="mini dark" data-act="qAns" data-id="${q.id}">Answer</button>
        ${q.status !== "approved" ? `<button type="button" class="mini" data-act="qOk" data-id="${q.id}">Approve</button>` : ""}${q.status !== "hidden" ? `<button type="button" class="mini" data-act="qHide" data-id="${q.id}">Hide</button>` : ""}
        <button type="button" class="mini x" data-act="qDel" data-id="${q.id}" aria-label="Delete question">&times;</button></div></li>`).join("") || `<li class="muted">Nothing here.</li>`}</ul>
      <form class="inline-add" id="qAdd"><input id="qText" placeholder="Add a question received at the desk" aria-label="Question"><button class="btn line" type="submit">Add question</button></form></section>`;
  },


  teams() {
    const ccs = P().filter(p => p.type === "CC"), tms = P().filter(p => p.type !== "CC" && p.mode === "Team"), byMail = new Map();
    tms.forEach(p => byMail.set(p.email, (byMail.get(p.email) || 0) + 1));
    const solo = P().filter(p => p.type !== "CC" && p.mode !== "Team").length;
    const heads = ccs.reduce((a, p) => a + p.size, 0) + tms.reduce((a, p) => a + p.size, 0) + solo;
    return `
    <div class="tiles">${stat("Contingents (CC)", ccs.length, "#c4262e")}${stat("Students in contingents", ccs.reduce((a, p) => a + p.size, 0), "#1f4fb4")}${stat("Individual teams", tms.length, "#1f7a4a")}${stat("Total heads", heads, "#b7791f")}${stat("Need a stay", P().filter(p => p.pkg === "acc").reduce((a, p) => a + (p.accN || p.size), 0), "#0f2463")}</div>
    <section class="panel"><div class="panel-head"><h4>Contingents <span>${ccs.length}</span></h4><button type="button" class="btn line" data-act="csv">Export CSV</button></div>
      <p class="muted small">One pass per college. At the gate, the CL scans the contingent pass and the whole group is checked in.</p>
      <div class="cc-grid">${ccs.map(p => `<article class="cc-card">
        <header><b>${esc(p.college)}</b><span class="code-tag">${esc(p.code || "")}</span>${chip(p.status)}</header>
        <p class="cc-id"><button type="button" class="link" data-pass="${esc(p.id)}">${esc(p.id)}</button> &middot; ${plural(p.size, "student")}</p>
        <dl><div><dt>CL</dt><dd>${esc(p.name)}${p.phone ? " &middot; " + esc(p.phone) : ""}</dd></div>
        <div><dt>ACLs</dt><dd>${(p.acls || []).map(a => esc(a.name)).join(", ") || "None added"}</dd></div>
        <div><dt>Events</dt><dd>${plural(p.events.length, "event")}: ${p.events.slice(0, 4).map(e => esc(evName(e)) + (p.entries?.[e] > 1 ? ` &times;${p.entries[e]}` : "")).join(", ")}${p.events.length > 4 ? "&hellip;" : ""}</dd></div>
        <div><dt>Stay</dt><dd>${p.pkg === "acc" ? `${p.accN || p.size} staying on campus` : "Registration only"}</dd></div>
        ${p.fee ? `<div><dt>Payment</dt><dd>${inr(p.fee)} &middot; ${chip(p.pay)}</dd></div>` : ""}</dl>
      </article>`).join("") || `<p class="muted">No contingents yet. Colleges register through "Register your college" on the website.</p>`}</div></section>
    <section class="panel"><h4>Teams (non-contingent) <span>${tms.length}</span></h4>
      <div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Team</th><th>Lead</th><th>College</th><th>Members</th><th>Events</th><th>Status</th></tr></thead><tbody>
      ${tms.slice(0, 60).map(p => `<tr><td><b>${esc(p.team || "Unnamed team")}</b></td><td><button type="button" class="link" data-pass="${esc(p.id)}">${esc(p.name)}</button>${byMail.get(p.email) > 1 ? `<small class="muted"> &middot; ${byMail.get(p.email)} teams from this email</small>` : ""}</td><td>${esc(p.college)}</td><td>${p.size}</td><td>${p.events.map(e => esc(evName(e))).join(", ")}</td><td>${chip(p.status)}</td></tr>`).join("") || `<tr><td colspan="6">No teams yet.</td></tr>`}
      </tbody></table></div>${tms.length > 60 ? `<p class="muted small">Showing 60 of ${tms.length}. Export the CSV for the full list.</p>` : ""}</section>`;
  },

  payments() {
    const all = P().filter(p => p.fee > 0), dupes = new Map();
    all.forEach(p => { if (p.utr) dupes.set(p.utr, (dupes.get(p.utr) || 0) + 1); });
    const sum = st => all.filter(p => p.pay === st).reduce((a, p) => a + p.fee, 0);
    const list = all.filter(p => payF === "all" || p.pay === payF).sort((a, b) => b.regAt - a.regAt);
    const free = P().length - all.length;
    return `
    <div class="tiles">${stat("To verify", all.filter(p => p.pay === "pending").length, "#b7791f")}${stat("Confirmed", inr(sum("confirmed")), "#1f7a4a")}${stat("Waiting", inr(sum("pending")), "#1f4fb4")}${stat("Rejected", all.filter(p => p.pay === "rejected").length, "#c4262e")}</div>
    <section class="panel"><div class="panel-head"><h4>UPI payments</h4>
      <div class="seg3">${["pending", "confirmed", "rejected", "all"].map(s => `<button type="button" data-payf="${s}" aria-pressed="${payF === s}">${s[0].toUpperCase() + s.slice(1)} <i>${s === "all" ? all.length : all.filter(p => p.pay === s).length}</i></button>`).join("")}</div></div>
      <p class="muted small">Match each UTR number against the SWO's bank or UPI statement, then confirm it. A UTR that shows up twice is flagged. ${free ? `${plural(free, "registration")} had no fee.` : ""}</p>
      <div class="tbl-wrap"><table class="tbl stack pays"><thead><tr><th>Pass</th><th>Name</th><th>Type</th><th>Amount</th><th>UTR / transaction ID</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.slice(0, 80).map(p => `<tr class="${p.pay === "confirmed" ? "is-ok" : ""}"><td><button type="button" class="link" data-pass="${esc(p.id)}">${esc(p.id)}</button></td>
        <td>${esc(p.name)}<small class="muted"> &middot; ${esc(p.college)}</small></td><td>${chip(p.type)}</td><td><b>${inr(p.fee)}</b><small class="muted"> ${p.pkg === "acc" ? "with stay" : ""}</small></td>
        <td><code>${esc(p.utr || "Not given")}</code>${p.utr && dupes.get(p.utr) > 1 ? ` <span class="st st-rejected">Used twice</span>` : ""}</td>
        <td>${p.pay === "confirmed" ? `<span class="stamp sm">Confirmed</span>` : chip(p.pay)}</td>
        <td class="act">${p.pay !== "confirmed" ? `<button type="button" class="mini dark" data-act="payOk" data-id="${esc(p.id)}">Confirm</button>` : ""}${p.pay === "pending" ? `<button type="button" class="mini" data-act="payNo" data-id="${esc(p.id)}">Reject</button>` : ""}${p.pay !== "pending" ? `<button type="button" class="mini" data-act="payRe" data-id="${esc(p.id)}">Reset</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="7">Nothing here.</td></tr>`}
      </tbody></table></div>${list.length > 80 ? `<p class="muted small">Showing the latest 80 of ${list.length}.</p>` : ""}</section>`;
  },

  judges() {
    const J = D_("judging"), ev = jEv || IB.D.events[0]?.id, crit = J.crit[ev] || [], entries = entriesFor(ev);
    const me = actor().name, sc = J.scores[ev] || {}, wsum = crit.reduce((a, c) => a + c.w, 0);
    const scoreOf = row => wsum ? crit.reduce((a, c) => a + (+row?.[c.id] || 0) * c.w, 0) / (10 * wsum) * 100 : 0;
    const board = entries.map(x => { const js = Object.values(sc[x.key] || {}); return { x, n: js.length, avg: js.length ? js.reduce((a, r) => a + scoreOf(r), 0) / js.length : null }; })
      .filter(x => x.n).sort((a, b) => b.avg - a.avg);
    const edit = can("events");
    return `
    <section class="panel"><div class="panel-head"><h4>Event</h4><select id="jEv" aria-label="Event to judge">${evOpts(ev)}</select></div>
      <h4 class="sub">Criteria and weights</h4>
      <ul class="crit">${crit.map((c, i) => `<li><b>${esc(c.name)}</b><span class="w">&times;${c.w}</span>${edit ? `
        <button type="button" class="mini" data-act="cW" data-i="${i}" data-d="-1" aria-label="Lower weight"${c.w > 1 ? "" : " disabled"}>&minus;</button><button type="button" class="mini" data-act="cW" data-i="${i}" data-d="1" aria-label="Raise weight"${c.w < 5 ? "" : " disabled"}>+</button>
        <button type="button" class="mini x" data-act="cDel" data-i="${i}" aria-label="Remove ${esc(c.name)}">&times;</button>` : ""}</li>`).join("") || `<li class="muted">${edit ? "No criteria yet. Add a few, or start from the three defaults." : "The organisers haven't set criteria for this event yet."}</li>`}</ul>
      ${edit ? `<form class="inline-add" id="cAdd"><input id="cName" placeholder="Criterion (e.g. Choreography)" aria-label="Criterion"><select id="cWNew" aria-label="Weight">${[1, 2, 3, 4, 5].map(w => `<option value="${w}">&times;${w}</option>`).join("")}</select><button class="btn line" type="submit">Add criterion</button>${crit.length ? "" : `<button type="button" class="btn ghost" data-act="cDefault">Use defaults</button>`}</form>` : ""}
      <p class="muted small">Each criterion is scored 0 to 10 and multiplied by its weight. The final score is out of 100.</p></section>
    ${crit.length && can("judge") ? `<section class="panel"><div class="panel-head"><h4>Score cards</h4><span class="muted small">Scoring as <b>${esc(me)}</b>. Switch "Acting as" to score as another judge.</span></div>
      <div class="jcards">${entries.slice(0, 24).map(x => { const r = sc[x.key]?.[me] || {}; return `<article class="jcard"><header class="jh"><b>${esc(x.anon)}</b>${showName() ? `<span>${esc(x.label)}</span>` : ""}</header>
        ${crit.map(c => `<label class="jrow"><span>${esc(c.name)} <i>&times;${c.w}</i></span><input type="range" min="0" max="10" step="1" value="${+r[c.id] || 0}" data-act="score" data-e="${esc(x.key)}" data-c="${c.id}"><output>${+r[c.id] || 0}</output></label>`).join("")}
        <p class="jtotal"><span>Score</span><b>${scoreOf(r).toFixed(1)}</b><small>/100</small></p></article>`; }).join("") || `<p class="muted">Nobody has registered for this event yet.</p>`}</div></section>` : ""}
    <section class="panel"><h4>Leaderboard</h4>
      <ol class="board">${board.map((x, i) => `<li class="${i < 3 ? "top" : ""}"><i>${i + 1}</i><b>${esc(x.x.anon)}${showName() ? `<small class="muted"> ${esc(x.x.label)}</small>` : ""}</b><span>${plural(x.n, "judge")}</span><em>${x.avg.toFixed(1)}</em></li>`).join("") || `<li class="muted">Scores will appear here as judges save them.</li>`}</ol>
      ${board.length ? `<button type="button" class="btn line" data-act="boardCsv">Export results</button>` : ""}</section>`;
  },

  subs() {
    const L = D_("subs"), ev = sEv;
    const list = L.filter(x => ev === "all" || x.ev === ev).sort((a, b) => b.at - a.at);
    return `
    <section class="panel"><div class="panel-head"><h4>Entries <span>${list.length}</span></h4><select id="sEv" aria-label="Filter by event"><option value="all">All events</option>${evOpts(ev === "all" ? "" : ev)}</select></div>
      <ul class="subs">${list.map(x => `<li class="${x.reviewed ? "done" : ""}"><div><b>${esc(x.who)}</b><span>${esc(evName(x.ev))} &middot; ${fmtT(x.at)}</span></div>
        <a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(x.link.replace(/^https:\/\//, ""))}</a>
        <label class="ck"><input type="checkbox" data-act="subOk" data-id="${x.id}"${x.reviewed ? " checked" : ""}><span>Reviewed</span></label>
        <button type="button" class="mini x" data-act="subDel" data-id="${x.id}" aria-label="Remove entry">&times;</button></li>`).join("") || `<li class="muted">No entries yet.</li>`}</ul>
      <form class="inline-add" id="subAdd"><select id="subEv" aria-label="Event">${evOpts(ev === "all" ? "" : ev)}</select><input id="subWho" placeholder="Pass ID or name" aria-label="Who"><input id="subLink" placeholder="https:// link to the entry" aria-label="Link"><button class="btn solid" type="submit">Add entry</button></form>
      <p class="muted small">Links must start with https://. Drive, YouTube or portfolio links all work.</p></section>`;
  },

  rooms() {
    const R = D_("rooms"); R.list ||= []; R.assign ||= {};
    const room = id => R.list.find(r => r.id === id);
    const clashes = new Set(), evs = IB.D.events;
    evs.forEach(a => evs.forEach(b => { if (a.id < b.id && R.assign[a.id] && R.assign[a.id] === R.assign[b.id] && a.day === b.day && a.time < b.end && b.time < a.end) { clashes.add(a.id); clashes.add(b.id); } }));
    return `
    <section class="panel"><div class="panel-head"><h4>Rooms <span>${R.list.length}</span></h4></div>
      <ul class="rooms">${R.list.map((r, i) => `<li><b>${esc(r.name)}</b><span>${r.cap ? plural(r.cap, "seat") : "Capacity not set"} &middot; ${plural(evs.filter(e => R.assign[e.id] === r.id).length, "event")}</span><button type="button" class="mini x" data-act="roDel" data-i="${i}" aria-label="Remove ${esc(r.name)}">&times;</button></li>`).join("") || `<li class="muted">Add the halls and stages you have.</li>`}</ul>
      <form class="inline-add" id="roAdd"><input id="roName" placeholder="Room name" aria-label="Room name"><input id="roCap" type="number" min="0" placeholder="Seats" aria-label="Seats"><button class="btn solid" type="submit">+ Add room</button></form></section>
    <section class="panel"><div class="panel-head"><h4>Assign events ${clashes.size ? `<span class="st st-rejected">${clashes.size} events clash</span>` : ""}</h4>
      ${S.mode === "db" && can("site") ? `<button type="button" class="btn solid" data-act="pushVenues">Show these venues on the website</button>` : ""}</div>
      <div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Event</th><th>When</th><th>Room</th></tr></thead><tbody>
      ${[...evs].sort(IB.sortEv).map(e => `<tr class="${clashes.has(e.id) ? "clash" : ""}"><td>${esc(e.title)}</td><td>${e.time ? `${DAY[e.day]}, ${t12(e.time)} to ${t12(e.end)}` : IB.when(e)}</td>
        <td><select data-act="roSet" data-id="${esc(e.id)}" aria-label="Room for ${esc(e.title)}"><option value="">Not assigned</option>${R.list.map(r => `<option value="${r.id}"${R.assign[e.id] === r.id ? " selected" : ""}>${esc(r.name)}</option>`).join("")}</select>${clashes.has(e.id) ? `<small class="bad-t">Same room, overlapping time</small>` : ""}</td></tr>`).join("")}
      </tbody></table></div>${S.mode === "db" ? "" : `<p class="muted small">In the real console, one click copies these rooms into the venue line on the website's Events and Schedule pages.</p>`}</section>`;
  },

  tournament() {
    const B = D_("bracket"), ev = B.ev || tEv || IB.D.events[0]?.id;
    const entries = entriesFor(tEv || ev).map(x => x.anon);
    const champ = B.rounds?.at(-1)?.[0]?.w;
    const rn = (i, n) => i === n - 1 ? "Final" : i === n - 2 ? "Semi-finals" : i === n - 3 ? "Quarter-finals" : `Round ${i + 1}`;
    return `
    <section class="panel"><div class="panel-head"><h4>Set up a knockout</h4></div>
      <form class="inline-add" id="tAdd"><select id="tEv" aria-label="Event">${evOpts(tEv || ev)}</select>
        <button class="btn solid" type="submit">${B.rounds ? "Rebuild" : "Build"} bracket from ${entries.length === 1 ? "1 entry" : entries.length + " entries"}</button></form>
      <label class="af"><span>Or type the names, one per line (seeded in this order)</span><textarea id="tNames" rows="3" placeholder="Leave empty to use the registered entries"></textarea></label>
      <p class="muted small">Missing slots become byes. Click a name to send it through to the next round. Click it again to undo.</p></section>
    ${B.rounds ? `<section class="panel"><div class="panel-head"><h4>${esc(evName(B.ev))}</h4>${champ ? `<span class="champ">Winner: <b>${esc(champ)}</b></span>` : ""}<button type="button" class="mini x" data-act="tClear">Clear bracket</button></div>
      <div class="bracket">${B.rounds.map((r, ri) => `<div class="bcol"><p>${rn(ri, B.rounds.length)}</p>${r.map((m, mi) => `<div class="match">
        ${["a", "b"].map(k => `<button type="button" class="slot${m.w && m.w === m[k] ? " win" : m.w ? " out" : ""}" data-act="tWin" data-r="${ri}" data-m="${mi}" data-k="${k}"${m[k] ? "" : " disabled"}>${m[k] ? esc(m[k]) : ri ? "&nbsp;" : "Bye"}</button>`).join("")}</div>`).join("")}</div>`).join("")}</div></section>` : ""}`;
  },

  regform() {
    const st = formDraft || siteSettings(), m = st.methods || { cc: true, prnc: true };
    const dots = Array.from({ length: 20 }, (_, i) => `<i class="${i + 1 >= st.teamMin && i + 1 <= st.teamMax ? "on" : ""}"></i>`).join("");
    return `
    <section class="panel"><h4>Ways to register</h4>
      <div class="toggles">
        <label class="tg"><input type="checkbox" id="rfCC"${m.cc ? " checked" : ""}><span><b>Contingent (CC)</b><small>A college registers as a group with a CL and up to 2 ACLs.</small></span></label>
        <label class="tg"><input type="checkbox" id="rfPR"${m.prnc ? " checked" : ""}><span><b>Non-contingent (individual)</b><small>A student registers alone, solo or with a team.</small></span></label>
      </div></section>
    <section class="panel"><h4>Team size</h4>
      <div class="dots" aria-hidden="true">${dots}</div>
      <div class="row-n"><label class="af"><span>Minimum</span><input type="number" id="rfMin" min="1" max="50" value="${st.teamMin}"></label><label class="af"><span>Maximum</span><input type="number" id="rfMax" min="1" max="50" value="${st.teamMax}"></label>
        <label class="af"><span>Largest contingent</span><input type="number" id="rfCcMax" min="1" max="2000" value="${st.ccMax}"></label>
        <label class="af"><span>Teams per event from one contingent</span><input type="number" id="rfPerEv" min="1" max="10" value="${st.perEventMax || 3}"></label></div>
      <p class="muted small">Team limits apply to individual team entries. A contingent can send more than one team to the same event, up to the per-event limit. Individuals can register several teams with one email, one registration per team.</p></section>
    <section class="panel"><h4>Who can register?</h4>
      <div class="seg3 big"><button type="button" data-elig="all" aria-pressed="${st.elig !== "college"}">Everyone <small>Any student</small></button><button type="button" data-elig="college" aria-pressed="${st.elig === "college"}">College email only <small>Listed domains</small></button></div>
      ${st.elig === "college" ? `<label class="af"><span>Allowed email domains (comma separated)</span><input id="rfDom" value="${esc(st.domains.join(", "))}" placeholder="e.g. christuniversity.in"></label>
      <p class="chips2">${st.domains.map(d => `<span class="ok">&#10003; @${esc(d)}</span>`).join("") || `<span class="no">Add at least one domain, or everyone can register.</span>`}<span class="no">&#10007; @gmail.com</span></p>` : ""}</section>
    <section class="panel"><h4>Registration fees</h4>
      <div class="fee-cards">
        <label class="fee-card"><b>Registration only</b><span>Per person (&#8377;)</span><input type="number" id="rfFeeReg" min="0" value="${st.feeReg || 0}"></label>
        <label class="fee-card${st.accOn === false ? " off" : ""}"><b>Registration + accommodation</b><span>Per person (&#8377;)</span><input type="number" id="rfFeeAcc" min="0" value="${st.feeAcc || 0}"></label>
      </div>
      <label class="tg slim"><input type="checkbox" id="rfAccOn"${st.accOn === false ? "" : " checked"}><span><b>Offer accommodation</b><small>Untick if there's no stay this year. The second package then disappears from the form.</small></span></label>
      <p class="muted small">Prices are per person. A contingent of 30 with 12 staying pays 18 &times; registration + 12 &times; registration with accommodation, and the form works the total out for them. Leave both at 0 and the form shows "Fee to be announced".</p></section>
    <section class="panel"><h4>Paid entry &middot; UPI</h4>
      <div class="pay-grid">
        <div>
          <div class="row-n"><label class="af"><span>UPI ID</span><input id="rfUpi" value="${esc(st.upiId)}" placeholder="Official SWO UPI ID"></label><label class="af"><span>Name shown in UPI apps</span><input id="rfUpiName" value="${esc(st.upiName)}" placeholder="e.g. Student Welfare Office"></label></div>
          <p class="muted small">Set a fee to 0 to make that entry free. Participants scan the QR, pay, then type the 12-digit UTR from their receipt. Use only the SWO's confirmed UPI ID.</p></div>
        <div class="qr-prev" id="rfQr">${st.upiId ? "Loading QR&hellip;" : "<span>QR appears once a UPI ID is added</span>"}</div>
      </div></section>
    <div class="ctas left"><button type="button" class="btn solid" data-act="saveForm">Save registration form</button><a class="btn line" href="#register">Open the form</a></div>
    <p class="muted small">${S.mode === "db" ? "Saved settings reach signed-in visitors straight away. Ask Claude to copy them into the site file so every visitor gets them." : "Demo: saving applies the settings to the form in this browser only."}</p>`;
  },

  features() {
    const F = D_("features");
    return `<section class="panel"><h4>Pick what this fest needs</h4><p class="muted small">Switch on only what this fest needs. Turned-off features disappear from the menu, and their data stays safe.</p>
      <div class="feats">${FEATS.map(([k, n, d]) => `<label class="feat${F[k] ? " on" : ""}"><input type="checkbox" data-act="feat" data-k="${k}"${F[k] ? " checked" : ""}><span class="sw" aria-hidden="true"></span><b>${n}</b><small>${d}</small></label>`).join("")}</div></section>`;
  },

  site() {
    if (S.mode !== "db") return `<section class="panel"><h4>Website content</h4><p class="muted">In the real console, organisers edit events, the schedule, announcements, team and contact details here, and the website updates straight away. It's switched off in the demo so the real site stays untouched.</p></section>`;
    return `<div id="cmsMount"></div>`;
  },

  roles() {
    const roles = D_("roles"), mem = D_("members");
    return `
    <section class="panel"><div class="panel-head"><h4>Team members <span>${mem.length}</span></h4></div>
      <div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Event (for heads)</th><th></th></tr></thead><tbody>
      ${mem.map((m, i) => `<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td>
        <td><select data-act="mRole" data-i="${i}" aria-label="Role for ${esc(m.name)}">${roles.map(r => `<option value="${r.id}"${r.id === m.role ? " selected" : ""}>${esc(r.name)}</option>`).join("")}</select></td>
        <td><select data-act="mEv" data-i="${i}" aria-label="Category for ${esc(m.name)}"><option value="">None</option>${IB.D.categories.map(c => `<option value="${c.id}"${c.id === m.ev ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select></td>
        <td class="act"><button type="button" class="mini x" data-act="mDel" data-i="${i}" aria-label="Remove ${esc(m.name)}">&times;</button></td></tr>`).join("")}</tbody></table></div>
      <form class="inline-add" id="mAdd"><input id="mName" placeholder="Name" aria-label="Name" required><input id="mEmail" type="email" placeholder="Email" aria-label="Email" required>
        <select id="mRoleNew" aria-label="Role">${roles.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}</select><button class="btn solid" type="submit">+ Add member</button></form>
      <p class="muted small">Use "Acting as" in the sidebar to see the console exactly as any member would. On this link, saving changes also requires the person to be an Editor on claude.ai.</p></section>
    <section class="panel"><div class="panel-head"><h4>Permissions</h4></div>
      <div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>Permission</th>${roles.map(r => `<th>${esc(r.name)}</th>`).join("")}</tr></thead><tbody>
      ${PERMS.map(([k, n]) => `<tr><td>${esc(n)}</td>${roles.map((r, ri) => `<td><input type="checkbox" aria-label="${esc(r.name)}: ${esc(n)}" data-act="perm" data-r="${ri}" data-p="${k}"${r.locked || r.perms.includes(k) ? " checked" : ""}${r.locked ? " disabled" : ""}></td>`).join("")}</tr>`).join("")}
      </tbody></table></div>
      <form class="inline-add" id="rAdd"><input id="rName" placeholder="New role name" aria-label="New role name"><button class="btn line" type="submit">Add role</button></form></section>`;
  },

  mail() {
    const d = mailDraft ||= { to: "participants", subject: TPL[0][1], body: TPL[0][2] };
    const rec = audience(d.to).filter(x => x.email), first = rec[0];
    const merge = (t, p) => t.replace(/\{name\}/g, p ? p.name.split(" ")[0] : "there").replace(/\{pass\}/g, p?.id || "IB27-XXXXXX");
    return `
    <section class="panel"><div class="panel-head"><h4>Compose</h4><div class="ctas left">${TPL.map((t, i) => `<button type="button" class="mini" data-act="tpl" data-i="${i}">${esc(t[0])}</button>`).join("")}</div></div>
      <div class="mail-grid"><form id="mailForm">
        <label class="af"><span>To</span><select id="mTo">${audOpts(d.to)}</select></label>
        <label class="af"><span>Subject</span><input id="mSub" value="${esc(d.subject)}"></label>
        <label class="af"><span>Message (use {name} and {pass})</span><textarea id="mBody" rows="10">${esc(d.body)}</textarea></label>
        <div class="ctas left"><button class="btn solid" type="submit">Send to ${plural(rec.length, "recipient")}</button><button type="button" class="btn line" data-act="copyEmails">Copy email addresses</button></div>
        <p class="muted small">Demo: mail goes to the outbox below and isn't actually sent. Real delivery needs an email service in the full version.</p></form>
        <div class="mail-prev"><p class="muted small">Preview for ${first ? esc(first.name) : "a participant"}</p><h5>${esc(merge(d.subject, first))}</h5><pre>${esc(merge(d.body, first))}</pre></div></div></section>
    <section class="panel"><h4>Outbox <span>${D_("mail").length}</span></h4><ul class="ann-log">${[...D_("mail")].sort((a, b) => b.at - a.at).map(m => `<li><p><b>${esc(m.subject)}</b></p><span>${esc(audName(m.to))} &middot; ${m.count} recipients &middot; ${fmtT(m.at)} &middot; ${esc(m.status)}</span></li>`).join("") || `<li class="muted">Outbox is empty.</li>`}</ul></section>`;
  },

  settings() {
    const st = siteSettings();
    return `
    <section class="panel"><h4>Website visibility</h4>
      <div class="seg3 big"><button type="button" data-site="live" aria-pressed="${st.siteMode === "live"}">Live</button><button type="button" data-site="soon" aria-pressed="${st.siteMode === "soon"}">Coming soon</button></div>
      <label class="af"><span>Coming-soon message</span><input id="soonMsg" value="${esc(st.soonMsg)}" maxlength="160"></label>
      <div class="ctas left"><button type="button" class="btn solid" data-act="saveSite">Save visibility</button><button type="button" class="btn line" data-act="previewSoon">Preview coming-soon page</button></div>
      <p class="muted small">${S.mode === "db" ? "Coming soon hides the site from visitors signed in to Claude straight away. Organisers still see the full site. To hide it from everyone else too, ask Claude to switch the site file to coming soon." : "In the demo this only previews the page. The real switch is in the organiser console."}</p></section>
    <section class="panel"><h4>Registration</h4>
      <div class="seg3 big"><button type="button" data-regopen="1" aria-pressed="${st.regOpen}">Open</button><button type="button" data-regopen="0" aria-pressed="${!st.regOpen}">Closed</button></div>
      <label class="af"><span>Message when closed</span><input id="regMsg" value="${esc(st.regClosedMsg)}" maxlength="160"></label>
      <button type="button" class="btn solid" data-act="saveSite">Save registration</button></section>
    <section class="panel"><h4>Data</h4>
      <div class="ctas left"><button type="button" class="btn line" data-act="exportAll">Export everything (JSON)</button><button type="button" class="btn line" data-act="seed">${arm === "seed" ? "Click again: replace with sample data" : "Load sample data"}</button>
      <button type="button" class="btn danger" data-act="wipe">${arm === "wipe" ? "Click again to clear the console" : "Clear console data"}</button></div>
      <p class="muted small">Sample data replaces participants, phases, guests, inventory, requests, announcements, questions, members, roles and mail. Website content isn't touched.</p></section>`;
  }
};
let arm = null;
function readForm() {
  const v = id => $("#" + id)?.value ?? "", base = formDraft || siteSettings();
  return { ...base, methods: { cc: !!$("#rfCC")?.checked, prnc: !!$("#rfPR")?.checked }, teamMin: +v("rfMin") || 1, teamMax: +v("rfMax") || 1, ccMax: +v("rfCcMax") || 1, perEventMax: +v("rfPerEv") || 1,
    domains: $("#rfDom") ? v("rfDom").split(/[,\s]+/).filter(Boolean) : base.domains, feeReg: +v("rfFeeReg") || 0, feeAcc: +v("rfFeeAcc") || 0, accOn: !!$("#rfAccOn")?.checked, upiId: v("rfUpi").trim(), upiName: v("rfUpiName").trim() };
}
const after = {
  async regform() {
    const st = formDraft || siteSettings(), box = $("#rfQr"); if (!st.upiId || !box) return;
    const fee = 0; // the amount changes per registration, so the preview QR carries none
    try { box.innerHTML = await qrSvg(`upi://pay?pa=${encodeURIComponent(st.upiId)}&pn=${encodeURIComponent(st.upiName || "INBLOOM27")}${fee ? "&am=" + fee : ""}&cu=INR&tn=INBLOOM27`) + `<span>${esc(st.upiId)}</span>`; } catch (e) { box.textContent = "QR unavailable"; }
  },
  site() { if (S.mode === "db" && window.IBAdmin) window.IBAdmin.mount($("#cmsMount"), S.db); }
};

/* ---------- events ---------- */
root.addEventListener("click", async e => {
  const b = e.target.closest("button, [data-act]"); if (!b) return;
  const d = b.dataset, act = d.act;
  if (d.mod) { mod = d.mod; lastScan = null; arm = null; render(); root.scrollIntoView({ block: "start" }); return; }
  if (d.goto) { mod = d.goto; render(); setTimeout(() => $("#gateCode")?.focus(), 30); return; }
  if (d.pass) { showPass(d.pass); return; }
  if (d.rf) { rf = d.rf; render(); return; }
  if (d.qf) { qf = d.qf; render(); return; }
  if (d.site) { IB.siteSettings = { ...siteSettings(), siteMode: d.site }; render(); return; }
  if (d.regopen) { IB.siteSettings = { ...siteSettings(), regOpen: d.regopen === "1" }; render(); return; }
  if (d.payf) { payF = d.payf; render(); return; }
  if (d.elig) { formDraft = { ...readForm(), elig: d.elig }; render(); return; }
  const P_ = () => P().find(x => x.id === d.id), R_ = () => D_("requests").find(x => x.id === d.id), Q_ = () => D_("qa").find(x => x.id === d.id);
  switch (act) {
    case "demo": start("local"); return;
    case "exitDemo": ready = false; opening = false; S.mode = null; acting = "owner"; open(); return;
    case "csv": exportCSV(); return;
    case "in": { const p = P_(); if (p) { checkIn(p.id, "manual"); $("#passDlg").open && $("#passDlg").close(); } return; }
    case "undo": { const p = P_(); if (p) { p.status = "registered"; p.checkedAt = 0; commit("participants"); } return; }
    case "pg": page += +d.d; render(); return;
    case "addP": $("#addPBox").innerHTML = `<form class="inline-add" id="pAdd"><input id="npName" placeholder="Name" required aria-label="Name"><input id="npCollege" placeholder="College" required aria-label="College"><input id="npEmail" type="email" placeholder="Email" aria-label="Email"><select id="npEv" aria-label="Event">${evOpts("")}</select><button class="btn solid" type="submit">Create pass</button></form>`; $("#npName").focus(); return;
    case "copyPass": try { await navigator.clipboard.writeText(d.id); toast("Pass code copied"); } catch (er) { toast("Copy isn't available here", true); } return;
    case "phUp": case "phDn": { const ph = D_("phases"), i = +d.i, j = act === "phUp" ? i - 1 : i + 1; [ph[i], ph[j]] = [ph[j], ph[i]]; commit("phases"); return; }
    case "phLive": D_("phases").forEach((x, i) => x.live = i === +d.i); commit("phases"); return;
    case "phEdit": { const x = D_("phases")[+d.i]; if (editPhase === x.id) { const v = $(`.ph-edit[data-i="${d.i}"]`)?.value.trim(); if (v) x.name = v.slice(0, 60); editPhase = null; commit("phases"); } else { editPhase = x.id; render(); $(".ph-edit")?.focus(); } return; }
    case "phDel": D_("phases").splice(+d.i, 1); commit("phases"); return;
    case "gDel": D_("guests").splice(+d.i, 1); commit("guests"); return;
    case "rOk": case "rNo": { const r = R_(); if (r) { r.status = act === "rOk" ? "approved" : "rejected"; commit("requests"); toast(`Request ${r.status}`); } return; }
    case "rDel": { const L = D_("requests"), i = L.findIndex(x => x.id === d.id); if (i > -1) { L.splice(i, 1); commit("requests"); } return; }
    case "iDel": D_("inventory").splice(+d.i, 1); commit("inventory"); return;
    case "qOk": case "qHide": { const q = Q_(); if (q) { q.status = act === "qOk" ? "approved" : "hidden"; commit("qa"); } return; }
    case "qAns": { const q = Q_(), v = $(`[data-ans="${d.id}"]`)?.value.trim(); if (q && v) { q.answer = v.slice(0, 600); q.status = "answered"; commit("qa"); toast("Answer saved"); } return; }
    case "qDel": { const L = D_("qa"), i = L.findIndex(x => x.id === d.id); if (i > -1) { L.splice(i, 1); commit("qa"); } return; }
    case "mDel": D_("members").splice(+d.i, 1); commit("members"); return;
    case "tpl": { const t = TPL[+d.i]; mailDraft = { ...(mailDraft || {}), subject: t[1], body: t[2], to: mailDraft?.to || "participants" }; render(); return; }
    case "copyEmails": { const list = audience(mailDraft.to).map(x => x.email).filter(Boolean).join(", "); try { await navigator.clipboard.writeText(list); toast("Email addresses copied"); } catch (er) { toast("Copy isn't available here", true); } return; }
    case "saveSite": {
      const st = { ...siteSettings(), soonMsg: ($("#soonMsg")?.value || "").trim().slice(0, 160) || siteSettings().soonMsg, regClosedMsg: ($("#regMsg")?.value || "").trim().slice(0, 160) || siteSettings().regClosedMsg };
      IB.siteSettings = st;
      if (S.mode === "db") { try { await S.db.doc("site/settings").set({ ...st, savedAt: Date.now() }); toast(`Saved. Site is ${st.siteMode === "soon" ? "in coming-soon mode" : "live"}, registration ${st.regOpen ? "open" : "closed"}.`); } catch (er) { toast("Couldn't save settings.", true); } }
      else toast("Demo: settings previewed only.");
      render(); return;
    }
    case "payOk": case "payNo": case "payRe": { const p = P_(); if (!p) return; p.pay = act === "payOk" ? "confirmed" : act === "payNo" ? "rejected" : "pending"; p.payBy = actor().name; p.payAt = Date.now(); commit("participants"); toast(act === "payOk" ? `${p.id} confirmed` : act === "payNo" ? `${p.id} rejected` : `${p.id} back to pending`); return; }
    case "cW": { const c = D_("judging").crit[jEv || IB.D.events[0].id][+d.i]; c.w = Math.max(1, Math.min(5, c.w + +d.d)); commit("judging"); return; }
    case "cDel": D_("judging").crit[jEv || IB.D.events[0].id].splice(+d.i, 1); commit("judging"); return;
    case "cDefault": D_("judging").crit[jEv || IB.D.events[0].id] = [["Creativity", 3], ["Technique", 2], ["Presentation", 1]].map(([name, w]) => ({ id: uid(), name, w })); commit("judging"); return;
    case "boardCsv": {
      const ev = jEv || IB.D.events[0].id, J = D_("judging"), crit = J.crit[ev] || [], sc = J.scores[ev] || {}, ws = crit.reduce((a, c) => a + c.w, 0);
      const rows = [["Rank", "Entry code", ...(showName() ? ["Name", "Pass"] : []), "Judges", "Score /100"]], one = r => ws ? crit.reduce((a, c) => a + (+r[c.id] || 0) * c.w, 0) / (10 * ws) * 100 : 0;
      entriesFor(ev).filter(x => sc[x.key]).map(x => { const js = Object.values(sc[x.key]); return { x, n: js.length, avg: js.reduce((a, r) => a + one(r), 0) / js.length }; })
        .sort((a, b) => b.avg - a.avg).forEach((r, i) => rows.push([i + 1, r.x.anon, ...(showName() ? [r.x.label, r.x.p.id] : []), r.n, r.avg.toFixed(1)]));
      offer(`inbloom27-results-${ev}.csv`, rows.map(r => r.map(csvCell).join(",")).join("\n")); return;
    }
    case "subDel": { const L = D_("subs"), i = L.findIndex(x => x.id === d.id); if (i > -1) { L.splice(i, 1); commit("subs"); } return; }
    case "roDel": { const R = D_("rooms"), r = R.list[+d.i]; R.list.splice(+d.i, 1); Object.keys(R.assign).forEach(k => { if (R.assign[k] === r.id) delete R.assign[k]; }); commit("rooms"); return; }
    case "pushVenues": {
      const R = D_("rooms"), items = IB.CLEAN.events({ items: IB.D.events.map(e => ({ ...e, venue: R.list.find(r => r.id === R.assign[e.id])?.name || e.venue })) });
      try { await S.db.doc("site/events").set({ items, savedAt: new Date().toString() }); toast("Venues are on the website now"); } catch (er) { toast("Couldn't update the website", true); }
      return;
    }
    case "tWin": { const B = D_("bracket"), m = B.rounds[+d.r][+d.m], name = m[d.k]; m.w = m.w === name ? "" : name; flow(B.rounds); commit("bracket"); return; }
    case "tClear": S.data.bracket = {}; commit("bracket"); return;
    case "saveForm": {
      const st = { ...siteSettings(), ...IB.cleanRegCfg(readForm()) };
      if (st.elig === "college" && !st.domains.length) st.elig = "all";
      IB.siteSettings = st; formDraft = null; IB.applySite?.();
      if (S.mode === "db") { try { await S.db.doc("site/settings").set({ ...st, savedAt: Date.now() }); toast("Registration form saved"); } catch (er) { toast("Couldn't save the form settings.", true); } }
      else toast("Demo: applied to the form in this browser");
      if ((st.feeReg || st.feeAcc) && !st.upiId) setTimeout(() => toast("A fee is set but there's no UPI ID yet, so nobody can pay. Add the SWO's UPI ID.", true), 1600);
      render(); return;
    }
    case "previewSoon": IB.showSoon?.(siteSettings(), true); return;
    case "exportAll": offer("inbloom27-console.json", JSON.stringify(S.data, null, 2)); return;
    case "seed": if (arm !== "seed") { arm = "seed"; render(); return; } arm = null; { const s = sample(); KEYS.forEach(k => S.data[k] = s[k]); KEYS.forEach(save); toast("Sample data loaded"); render(); } return;
    case "wipe": if (arm !== "wipe") { arm = "wipe"; render(); return; } arm = null; KEYS.forEach(k => S.data[k] = blank(k)); KEYS.forEach(save); acting = "owner"; toast("Console cleared"); render(); return;
  }
});
root.addEventListener("change", e => {
  const t = e.target, d = t.dataset;
  if (t.id === "conAs") { acting = t.value; lastScan = null; render(); return; }
  if (t.id === "scanIn") { scanFile(t.files[0]); t.value = ""; return; }
  if (t.id === "pf") { pf = t.value; page = 0; render(); return; }
  if (t.id === "pe") { pe = t.value; page = 0; render(); return; }
  if (t.id === "mTo") { mailDraft.to = t.value; render(); return; }
  if (t.id === "jEv") { jEv = t.value; render(); return; }
  if (t.id === "sEv") { sEv = t.value; render(); return; }
  if (t.id === "tEv") { tEv = t.value; return; }
  switch (d.act) {
    case "phDone": D_("phases")[+d.i].done = t.checked; commit("phases"); return;
    case "evs": D_("evstate")[d.id] = t.value; commit("evstate"); return;
    case "gOk": D_("guests")[+d.i].ok = t.checked; commit("guests"); return;
    case "iOk": D_("inventory")[+d.i].ready = t.checked; commit("inventory"); return;
    case "mRole": D_("members")[+d.i].role = t.value; commit("members"); return;
    case "mEv": D_("members")[+d.i].ev = t.value; commit("members"); return;
    case "score": { const J = D_("judging"), ev = jEv || IB.D.events[0].id, me = actor().name; ((J.scores[ev] ||= {})[d.e] ||= {})[me] ||= {}; J.scores[ev][d.e][me][d.c] = +t.value; commit("judging"); return; }
    case "subOk": { const x = D_("subs").find(y => y.id === d.id); if (x) { x.reviewed = t.checked; commit("subs"); } return; }
    case "roSet": { const R = D_("rooms"); R.assign ||= {}; if (t.value) R.assign[d.id] = t.value; else delete R.assign[d.id]; commit("rooms"); return; }
    case "feat": D_("features")[d.k] = t.checked; commit("features"); toast(`${FEATS.find(f => f[0] === d.k)[1]} ${t.checked ? "on" : "off"}`); return;
    case "perm": { const r = D_("roles")[+d.r]; r.perms = t.checked ? [...new Set([...r.perms, d.p])] : r.perms.filter(x => x !== d.p); commit("roles"); return; }
  }
});
let pqT;
root.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "pq") { clearTimeout(pqT); pqT = setTimeout(() => { pq = t.value; page = 0; render(); const n = $("#pq"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }
  if (t.id === "mSub") mailDraft.subject = t.value;
  if (t.dataset.act === "score") t.nextElementSibling.textContent = t.value;
  if (t.id === "rfMin" || t.id === "rfMax") { const lo = +$("#rfMin").value || 1, hi = +$("#rfMax").value || 1; $$(".dots i").forEach((x, i) => x.classList.toggle("on", i + 1 >= lo && i + 1 <= hi)); }
  if (t.id === "mBody") mailDraft.body = t.value;
});
root.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, v = s => ($(s)?.value || "").trim();
  if (f.id === "gateForm") { checkIn(v("#gateCode"), "code"); return; }
  if (f.id === "pAdd") {
    const name = v("#npName"), college = v("#npCollege"); if (!name || !college) return;
    let id; do { id = "IB27-" + id6(); } while (P().some(x => x.id === id));
    P().unshift({ id, name: name.slice(0, 80), college: college.slice(0, 120), email: v("#npEmail").slice(0, 120), phone: "", events: [v("#npEv")], mode: "Individual", team: "", size: 1, status: "registered", checkedAt: 0, regAt: Date.now() });
    commit("participants"); toast(`Pass ${id} created`); showPass(id); return;
  }
  if (f.id === "phAdd") { const n = v("#phName"); if (n) { D_("phases").push({ id: uid(), name: n.slice(0, 60), done: false, live: false }); commit("phases"); } return; }
  if (f.id === "gAdd") { const g = v("#gGroup"), n = v("#gNames"); if (g && n) { D_("guests").push({ id: uid(), group: g.slice(0, 40), names: n.split(",").map(x => x.trim()).filter(Boolean).slice(0, 20), note: v("#gNote").slice(0, 80), ok: false }); commit("guests"); } return; }
  if (f.id === "reqForm") {
    const item = v("#rItem"); if (!item) return; const a = actor();
    D_("requests").unshift({ id: uid(), ev: v("#rEv"), item: item.slice(0, 120), qty: v("#rQty").slice(0, 30), need: +v("#rDay") || 1, note: v("#rNote").slice(0, 160), status: "pending", by: a.name, at: Date.now() });
    commit("requests"); toast("Request sent to the logistics team"); return;
  }
  if (f.id === "iAdd") { const n = v("#iName"); if (n) { D_("inventory").push({ id: uid(), name: n.slice(0, 40), items: v("#iItems").slice(0, 80), qty: v("#iQty").slice(0, 30), ready: false }); commit("inventory"); } return; }
  if (f.id === "annForm") {
    const text = v("#aText"); if (!text) return; const aud = v("#aAud"), reach = audience(aud).length, toSite = !!$("#aSite")?.checked;
    D_("announcements").push({ id: uid(), text: text.slice(0, 240), aud, at: Date.now(), reach });
    commit("announcements");
    if (toSite && S.mode === "db") S.db.doc("site/announcements").set({ items: [text.slice(0, 240), ...IB.D.announcements].slice(0, 20), savedAt: Date.now() }).catch(() => toast("Couldn't update the website strip", true));
    toast(`Announcement sent: reached ${reach}`); return;
  }
  if (f.id === "cAdd") { const n = v("#cName"); if (n) { const ev = jEv || IB.D.events[0].id, J = D_("judging"); (J.crit[ev] ||= []).push({ id: uid(), name: n.slice(0, 40), w: +v("#cWNew") || 1 }); commit("judging"); } return; }
  if (f.id === "subAdd") {
    const link = v("#subLink"), who = v("#subWho"); if (!who) { toast("Add a pass ID or name", true); return; }
    if (!IB.okHttps(link)) { toast("The link must start with https://", true); return; }
    const p = P().find(x => x.id === who.toUpperCase());
    D_("subs").unshift({ id: uid(), ev: v("#subEv"), entry: p?.id || "", who: (p ? p.team || p.name : who).slice(0, 80), link: IB.okHttps(link), note: "", at: Date.now(), reviewed: false });
    commit("subs"); toast("Entry added"); return;
  }
  if (f.id === "roAdd") { const n = v("#roName"); if (n) { const R = D_("rooms"); (R.list ||= []).push({ id: uid(), name: n.slice(0, 40), cap: Math.max(0, +v("#roCap") || 0) }); commit("rooms"); } return; }
  if (f.id === "tAdd") {
    const ev = v("#tEv"), typed = v("#tNames").split("\n").map(x => x.trim().slice(0, 60)).filter(Boolean);
    const names = typed.length ? typed : entriesFor(ev).map(x => x.anon);
    const uniq = [...new Set(names)].slice(0, 64);
    if (uniq.length < 2) { toast("A bracket needs at least two entries", true); return; }
    tEv = ev; S.data.bracket = { ev, rounds: makeRounds(uniq) }; commit("bracket"); toast(`Bracket ready: ${uniq.length} entries`); return;
  }
  if (f.id === "qAdd") { const q = v("#qText"); if (q) { D_("qa").unshift({ id: uid(), q: q.slice(0, 300), from: "Help desk", status: "pending", answer: "", at: Date.now() }); commit("qa"); } return; }
  if (f.id === "mAdd") { const n = v("#mName"), em = v("#mEmail"); if (n && em) { D_("members").push({ id: uid(), name: n.slice(0, 60), email: em.slice(0, 120), role: v("#mRoleNew"), ev: "" }); commit("members"); } return; }
  if (f.id === "rAdd") { const n = v("#rName"); if (n) { D_("roles").push({ id: uid(), name: n.slice(0, 30), perms: ["dash"] }); commit("roles"); } return; }
  if (f.id === "mailForm") {
    const rec = audience(mailDraft.to).filter(x => x.email);
    D_("mail").push({ id: uid(), to: mailDraft.to, subject: mailDraft.subject.slice(0, 160), body: mailDraft.body.slice(0, 4000), at: Date.now(), count: rec.length, status: "Demo: not sent" });
    commit("mail"); toast(`Added to outbox: ${plural(rec.length, "recipient")} (demo, not sent)`); return;
  }
});

window.IBConsole = { open, qrSvg };
if (location.hash === "#admin") open();
}
