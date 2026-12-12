# INBLOOM'27 website: handover for Emergent

Read this whole file before changing anything. It explains what the site is, how it's built, what has to stay as it is, and what still needs a real backend.

## 1. What this is

The official website for **INBLOOM'27**, the annual cultural festival of CHRIST (Deemed to be University), Pune Lavasa Campus, run by the Student Welfare Office (SWO).

- Theme: **The Indian Cinema**
- Tagline: **Qala Se Kirdaar Tak**, subtitle **From Artistry to Identity**
- Dates: **12 and 13 February 2027** (always shown with "Subject to change")

The site was built and hosted as a Claude artifact. It's now moving to Emergent, and from here on Emergent builds and hosts it.

## 2. How it's built today

Plain static front end with no framework and no build step:

All files sit at the top level of the repo (no folders):

```
index.html        every page lives here as a <section class="page">, switched by the URL hash (#home, #about, #events, ...)
style.css         all styles: design tokens, layout, dark mode, motion
data.js           ALL site content and config: events, categories, FAQs, team, editions, gallery, registration settings
app.js            public site logic: routing, events, schedule, registration form, gallery, dark mode, countdown
admin.js          website content editor (used inside the organiser console)
console.js        organiser console: dashboard, check-in, passes, payments, judging, rooms, tournament, roles, mail
*.webp, *.jpg     posters and gallery images; INBLOOM26-Brochure.pdf is last year's brochure
```

If you move things into folders later, update every path in index.html, data.js, app.js and style.css.

Pages: Home, About, Events, Schedule, Register, Gallery, Team, Help, Organiser console (#admin).

To preview it as it is, serve the folder with any static server (for example `python3 -m http.server`) and open `index.html`.

## 3. Keep these exactly as they are

**Look and feel.** The design is deliberate. Don't swap it for a generic template.
- Fonts: Anton (display), Mukta (body), Rozha One (accents)
- Palette (CSS variables in `style.css`): paper `#f1ece2`, ink `#0d0d0d`, red `#c4262e`, blue `#1f4fb4`, night `#0f2463`, gold `#f2b632`
- The "cinema" collage (the word cinema in 12 Indian scripts) behind the gallery, the blue sections and the footer
- Dark mode (`html[data-theme=dark]`), the scroll progress bar, the back-to-top ring, the mobile menu, the entrance and hover animations

**Content rules from the SWO**
- Never invent event names, rules, timings, venues, fees, contact details or registration links. Where something is unknown, show a clearly marked placeholder ("to be announced").
- The Events page shows the **INBLOOM'26 lineup** (from last year's brochure) until the INBLOOM'27 events are confirmed. Each event carries `edition: "INBLOOM'26"` and the site labels it as last year's.
- Every date or time shown on the site carries a "Subject to change" label.
- No Hindi or other regional-language text on the site, except the decorative "cinema" collage.
- Website copy is plain, human and natural: no em dashes, no hype.

**Registration logic that's already decided**
- Two ways to register: **Contingent (CC)**, where a whole college is led by one Contingent Leader (CL) and up to **2** Assistant CLs (CLs and ACLs can't compete), and **Non-contingent (individual)**, solo or as a team.
- A contingent can send more than one team to the same event (limit set in settings, default 3).
- One email can register several individual teams, one registration per team. The same email can't register the same team name for the same event twice, or register solo for an event twice.
- Two fee packages, both priced **per person**: Registration only, and Registration + accommodation. For groups, the form asks how many people need a stay. Amounts are 0 ("Fee to be announced") until the SWO sets them.
- Paid entry is by UPI QR plus the 12-digit UTR number. The SWO verifies each payment by hand. There's no payment gateway.
- Every contingent gets a private random code **CL ###** and every individual registration gets **NC ###**. Judges only ever see the event code plus this code (for example `DAN-03 · CL 401 · A`), never names or colleges.
- Team size limits (default 1 to 20), largest contingent, and an eligibility option (anyone, or college email domains only) are all configurable.

## 4. What only worked on Claude, and must be replaced

The code calls `window.claude.use(...)` in a few places. That API doesn't exist outside Claude, so the code falls back safely, but these features need a real backend on Emergent:

| Claude feature | Where | What to build instead |
|---|---|---|
| `use("db")` shared database | `app.js` (site content overrides at `site/events`, `site/announcements`, `site/team`, `site/contact`, `site/settings`), `console.js` (everything under `console/*`) | MongoDB collections plus a FastAPI REST API |
| `use("user")` sign-in, with owner and editors as admins | `app.js`, `console.js` | Real organiser login (email and password, or Google) with roles |
| `use("downloads")` save prompt | brochure button, Add to calendar, CSV exports | Normal file downloads (`<a download>` or a blob link) |
| Registrations saved in the visitor's browser (`localStorage` key `ib27-registrations`) | `app.js` registration confirm | `POST /api/registrations`, stored server-side |

Without these changes, the public site works fully on Emergent. Only registrations (saved in the visitor's own browser) and the organiser console (demo mode only) aren't real yet.

## 5. Backend to build, in this order

1. **Registrations**
   - `POST /api/registrations` saves a registration and returns `{id, code}`.
   - The server generates the pass ID (`CC27-XXXXXX` or `IB27-XXXXXX`) and a unique `CL ###` / `NC ###` code.
   - The duplicate-team check and the fee total are worked out on the server, not trusted from the browser.
   - The registration fields are listed in section 6.
2. **Organiser auth and roles**
   - Use the role model already in `console.js` (`PERMS`, `defaultRoles()`): Super admin, Admin, Event head, Gate volunteer, Judge, Finance desk, Viewer.
   - Judges must never receive participant names or colleges from the API, only codes.
3. **Console persistence.** Replace the `console/<key>` documents with collections:
   - participants (registrations), phases, evstate, guests, inventory, requests, announcements, qa, members, roles, mail, features, judging, rooms, subs, bracket.
4. **Site settings and content editing**
   - The `site/settings` document: `siteMode`, `soonMsg`, `regOpen`, `regClosedMsg`, `methods`, `teamMin`, `teamMax`, `ccMax`, `perEventMax`, `elig`, `domains`, `feeReg`, `feeAcc`, `accOn`, `upiId`, `upiName`.
   - Plus content overrides for events, announcements, team and contact. The public site reads them; only organisers write them.
5. **Gate check-in.** Scan the QR on a pass (camera scanning will work on Emergent), mark the participant as checked in, and block entry if payment is pending or rejected.
6. **Payments.** Confirm, reject or reset each UTR, and flag a UTR used twice.
7. **Email**, last: send the pass email from the Mail templates. This needs an email provider key from the SWO (for example Resend or SendGrid), so leave it as a log until a key is provided.

## 6. Registration record (what the form sends)

```
id, code, type ("CC" | "PRNC"), at
CC:   college, size, cl {name, email, phone}, acls [{name, phone}] (max 2), members (text),
      events [eventId], entries {eventId: numberOfTeams}
PRNC: name, college, email, phone, mode ("Individual" | "Team"), team, members (text), events [eventId]
both: pkg ("reg" | "acc"), accN (people needing a stay), heads, fee (total, rupees), utr, pay ("free" | "pending" | "confirmed" | "rejected")
```

Event IDs look like `DAN-03`. Categories: dance, music, media, theatre, literary, debate, art, fashion, prm, finance.

## 7. Still placeholders (the SWO will supply these)

- The official INBLOOM'27 email, Instagram handle and event lineup
- Fee amounts and the SWO's UPI ID
- Real fest photos for the gallery (it shows the INBLOOM'26 posters and brochure covers for now)
- The INBLOOM'27 brochure (the download button serves the INBLOOM'26 PDF for now)
- Team names and photos

The campus helpline `1800 123 2009` and `lavasa.christuniversity.in` are real (taken from the official posters).

## 8. Before calling any change done

- The public site still looks the same in light and dark mode, on desktop and a 390px-wide phone.
- No console errors.
- A contingent registration with 2 teams in one event, and an individual registering 2 teams with one email, both work end to end and show up in the console.
- A Judge login shows only codes, never names.
