# Chakib Kadi — videographer portfolio

One-page cinematic portfolio built from the client's PSD. Plain HTML, CSS and
JavaScript — no framework, no build step, no dependencies. Drop these files on
any static host and the site runs.

```
index.html
assets/
  css/style.css
  js/data.js      ← the only file you edit to add videos
  js/main.js
  img/chakib.png  ← cut-out portrait from the PSD
  img/placeholder-*.svg
```

Live draft: https://ashvinj2004.github.io/videographer_portfolio_upwork/

---

## How it works

The PSD is not a scrolling page — it's one fixed cinematic frame with the
portrait locked on the right and a nav at the bottom left (`About` is
underlined, i.e. an active state). The site follows that:

- The portrait never moves. The **left column swaps** between About, Projects
  and Contact. Nothing reloads, nothing scrolls on desktop.
- **Projects** is an index of film titles rather than a grid of thumbnails —
  closer to how directors present reels.
- Hovering a title floods it white, reveals the client/category line, and fades
  the matching still in behind the portrait (which steps back to 14% opacity).
- Clicking opens the video full width **with the project title underneath** —
  the client's explicit request.

### Motion
| Technique | Where |
|---|---|
| Letterbox bars | Scale in after the intro |
| Kinetic typography | "Chakib Kadi" rises letter by letter |
| Reveal system | Fade and 8px rise, staggered via `--d`, released by IntersectionObserver |
| Colour flood | A white sheet sweeps across when the panel changes |
| Row flood | Project rows fill white on hover, still fades in behind the portrait |
| Text scramble | Project titles resolve letter by letter on hover |
| Magnetic buttons | Buttons and nav labels pull slightly toward the pointer |

All of it is disabled under `prefers-reduced-motion`, and every animation runs
on `transform`/`opacity` only, never `width`, `height`, `top` or `left`.

**Deliberately not used**, after checking the build against the Hallmark and
Unslop design-audit rules: custom cursors or cursor followers, parallax,
pulsing status dots, scanlines, tracked uppercase micro-labels, and film grain
(see below).

### Background and grain

The background is pure `#000`, exactly as the PSD specifies. Chakib grades
colour for a living, so the black is a deliberate choice and his stills end up
the only colour on the page.

Film grain is built but **off**. To switch it on, add `grain` to the body class
in `index.html`:

```html
<body data-panel="about" class="is-loading grain">
```

### No invented numbers

There is deliberately no stats row ("120+ projects", "8 years") and no client
logo strip. Putting unverified figures on a real person's site is a liability,
not social proof. If Chakib supplies real numbers and real client names they
can be added and they will actually mean something.

### After you edit a file

`style.css`, `data.js` and `main.js` are loaded with a `?v=` query in
`index.html`. Bump that number whenever you change one, or browsers that
already have the old copy will keep serving it.

### Keyboard & accessibility
- `1` `2` `3` jump to About / Projects / Contact
- In the lightbox: `Esc` closes, `←` `→` step between projects
- Skip link, focus styles, `aria-label`s, focus returns to the row on close

### Deep links
`#about`, `#projects`, `#contact` open the matching panel directly.

---

## Adding the real videos

Open **`site/assets/js/data.js`**. That is the only file to touch.

```js
{
  title:  "Nocturne",            // big title in the index + over the video
  client: "Maison Lumière",      // small line under it (optional)
  year:   "2025",
  tags:   "Commercial",
  type:   "youtube",             // "youtube" | "vimeo" | "file"
  id:     "dQw4w9WgXcQ",         // the ID only, not the full URL
  poster: "assets/img/nocturne.jpg",
  preview: ""
}
```

- **YouTube** — `https://youtube.com/watch?v=**dQw4w9WgXcQ**` → `id: "dQw4w9WgXcQ"`
- **Vimeo** — `https://vimeo.com/**123456789**` → `id: "123456789"`
- **Self-hosted** — `type: "file"`, then `src: "assets/video/nocturne.mp4"`

Reorder the array to reorder the index. Numbering is automatic.

Contact details are at the bottom of the same file.

---

## Deploying (cheapest route)

Hosting is free; only the domain costs money.

1. **Host — Cloudflare Pages or Netlify, $0.** Drag the repository root onto
   [app.netlify.com/drop](https://app.netlify.com/drop) and it is live in
   seconds on a `*.netlify.app` address. No account needed to test.
2. **Domain — about $10–12/year.** Cloudflare Registrar sells at cost (no
   markup, no first-year bait pricing); Namecheap and Porkbun are similar.
   `chakibkadi.com` or `.co` are the ones to try.
3. Point the domain at the host in its dashboard — one DNS record, and HTTPS is
   automatic and free on both.

Total running cost: **the domain only.** Nothing else recurring.

> **Keep the videos on YouTube or Vimeo, not on the server.** A single 4K reel
> is bigger than most free hosting allowances, it buffers badly, and every view
> costs bandwidth. Embedding is free, streams adaptively worldwide, and the site
> stays fast. The player is styled down (no branding, no related videos) so it
> doesn't break the look.

---

## Still needed from the client

1. **The videos, as YouTube or Vimeo links** — and which six, out of the
   thirty-one in the Drive folder, are the portfolio. The raw `.mov` files
   cannot be used directly: they run from 35 MB to 905 MB each, roughly
   4.5 GB in total, which is past both GitHub Pages' 100 MB per-file limit
   and any sane mobile download. QuickTime also does not play reliably in a
   browser. Placeholders are in place and take two minutes to swap.
2. **A title, client and type for each of those six**, for the index rows.
3. **A still for each project** (a frame grab is fine, 1280×720 or larger).
   These are what appear behind the portrait on hover.
4. **His city.** The phone number is Qatari (+974) but the work in the Drive
   folder is shot in Oran and Sidi Attallah, so the site currently says only
   "Available worldwide". One word from him and the city goes back in.
5. **Social links** — Instagram / YouTube / Vimeo / LinkedIn. `socials` is an
   empty array until then, because a link to `#` looks live and goes nowhere.
6. **A higher-resolution portrait.** The cutout in the PSD is only 491 px wide;
   it displays at roughly that size, so it will look soft on a modern laptop or
   phone screen. The original photo at full size would fix it. Same cutout, just
   bigger.

---

## Local preview

```powershell
npx --yes serve . -l 5178
```

Then open `http://localhost:5178`.
