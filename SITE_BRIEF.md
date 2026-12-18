# sinasima.com rebuild: brief for Claude Code

> **Amended:** see [`UPDATE_WAVES.md`](UPDATE_WAVES.md) — the hero is now a port of the recovered 2023–2025 WebGL waves homepage (`legacy/waves/`), and the 2015 clouds + bouncing headshot move to the 404 page as an easter egg.

## Goal

Rebuild **sinasima.com** as an interactive, playful **personal site that works as Sina Sima's resume**. It should be fun to click around (D3 visualizations, motion, small easter eggs) and still give a recruiter the facts in under 10 seconds.

It's a static site: everything runs in the browser, with no server or database. It will be hosted on **Cloudflare Pages** from a **GitHub repo**, using the custom domain `sinasima.com`.

Please work in milestones (see the end of this file). After each milestone, stop, run the site locally and show me before continuing.

---

## 1. What exists today

The old site was hosted on Bluehost until the hosting expired in December 2026. Its source is the GitHub repo `simacna/Personal-site`, last updated in December 2015. It's copied unchanged into `legacy/`, except that a hardcoded database password in the PHP files was replaced with `REDACTED`.

```
legacy/
├── index.html            # live homepage: animated CSS clouds, "Hi! I'm Sina Sima.",
│                         #   bouncing headshot (jQuery UI), bottom menu with hover sub-captions
├── sina.css / sina.js    # styles + jQuery hover/bounce behaviour
├── clouds.html           # standalone CSS cloud animation experiment
├── untitled.html         # scratch page
├── images/profile.png
├── v2/                   # unfinished "v2" redesign (hamburger menu, Bootstrap 3)
│   ├── psite.html / psite.css / psite.js
├── Triangles/            # "Rectangles": vanilla-JS toy, 60 random colored draggable rectangles
│   ├── rectangles.html / .css / .js
└── KevBacon/             # PHP/MySQL "Kevin Bacon" IMDB query app (can't run on static hosting)
```

The old homepage menu linked to these projects:

| Menu item   | Caption                                          | Where it lived                                                             |
| ----------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| My Travels  | JavaScript/jQuery, Google Maps and Instagram API | `/Traveled-places/` (separate repo `simacna/Traveled-places`, a Rails app) |
| Rectangles  | Functional-style programming using JavaScript    | `legacy/Triangles/`                                                        |
| Kevin Bacon | PHP/MySQL to query the IMDB database             | `legacy/KevBacon/`                                                         |
| Asteroids   | Python Asteroids game                            | CodeSkulptor link                                                          |

The old site was built on jQuery 2, jQuery UI 1.8 and Bootstrap 3, loaded from `http://` CDN links. **Don't carry any of that over.**

**Keep these as nods to the old site:** the drifting clouds and the bouncing headshot. Re-create them in modern CSS/JS, and have them respect `prefers-reduced-motion`.

---

## 2. Stack

- **Astro** (latest stable) with **TypeScript**. Pages are static HTML by default, and the interactive parts are islands.
- **D3 v7** for the visualizations, imported as an npm module (not from a CDN), and only on the islands that use it
- **Vanilla CSS**: one global stylesheet using CSS custom properties for color, type and spacing. No Tailwind or Bootstrap unless you make a strong case for it.
- Node LTS, npm
- No backend, no database, no tracking scripts. Cloudflare Web Analytics can be turned on later from the Cloudflare dashboard.

---

## 3. Target folder structure

`public/`, `src/` and `legacy/` already exist. Scaffold Astro into this folder without deleting `legacy/` or `SITE_BRIEF.md`.

```
sinasima-site/
├── SITE_BRIEF.md
├── README.md                  # how to run, edit resume data, deploy
├── astro.config.mjs           # site: 'https://sinasima.com'
├── package.json
├── tsconfig.json
├── legacy/                    # untouched archive of the old site. Do NOT deploy.
├── public/
│   ├── images/profile.png     # carried over from legacy
│   ├── favicon.svg
│   ├── resume.pdf             # generated or exported later (see /resume page)
│   └── robots.txt
└── src/
    ├── data/
    │   └── resume.json        # SINGLE SOURCE OF TRUTH for all resume content
    ├── layouts/
    │   └── Base.astro         # <head>, meta/OG tags, nav, footer
    ├── components/
    │   ├── Hero.astro         # name, one-liner, clouds + bouncing headshot
    │   ├── Nav.astro
    │   ├── ProjectCard.astro
    │   └── viz/
    │       ├── Timeline.ts    # D3 career/education timeline
    │       ├── SkillsGraph.ts # D3 force-directed skills <-> roles/projects graph
    │       └── Rectangles.ts  # modern port of the legacy rectangles toy
    ├── pages/
    │   ├── index.astro        # hero + timeline + skills graph + featured projects
    │   ├── resume.astro       # plain, printable resume (print CSS)
    │   ├── projects.astro     # all projects, incl. legacy ones
    │   ├── play.astro         # playground: rectangles toy + future experiments
    │   └── 404.astro          # make this one fun
    └── styles/
        └── global.css
```

---

## 4. Content model: `src/data/resume.json`

Every page and visualization reads from this file. Editing the resume should mean editing this one file. Define a TypeScript type for it and validate it at build time (a zod schema is fine).

Suggested shape:

```jsonc
{
  "name": "Sina Sima",
  "tagline": "TODO: one-liner",
  "location": "New York, NY",
  "links": {
    "github": "https://github.com/simacna",
    "linkedin": "TODO",
    "email": "TODO",
  },
  "experience": [
    {
      "id": "google",
      "org": "Google",
      "role": "TODO",
      "start": "TODO",
      "end": null,
      "summary": "TODO",
      "highlights": [],
      "skills": [],
    },
    {
      "id": "gtp",
      "org": "Good Time Pilates",
      "role": "Co-owner & Operator",
      "start": "TODO",
      "end": null,
      "summary": "Boutique reformer Pilates studio business with four NYC locations (Boerum Hill, Gowanus, LES, and a privates studio).",
      "highlights": [
        "TODO: e.g. opened the Gowanus studio (June 2025)",
        "TODO",
      ],
      "skills": ["operations", "hiring & HR systems", "data analysis", "TODO"],
    },
  ],
  "education": [
    {
      "school": "TODO",
      "degree": "B.S. Biochemistry; B.S. Chemistry; minor in Philosophy",
      "start": "TODO",
      "end": "TODO",
    },
  ],
  "projects": [
    {
      "id": "rectangles",
      "name": "Rectangles",
      "year": 2015,
      "stack": ["JavaScript"],
      "summary": "Functional-style JS toy: draggable, recoloring rectangles.",
      "demo": "/play#rectangles",
      "repo": "https://github.com/simacna/rectangles",
    },
    {
      "id": "kevin-bacon",
      "name": "Kevin Bacon",
      "year": 2014,
      "stack": ["PHP", "MySQL"],
      "summary": "Query an IMDB database for degrees of Kevin Bacon.",
      "repo": "https://github.com/simacna/KevBacon",
    },
    {
      "id": "travels",
      "name": "My Travels",
      "year": 2015,
      "stack": ["Ruby on Rails", "Google Maps API", "Instagram API"],
      "summary": "Map of places I've been, with photos.",
      "repo": "https://github.com/simacna/Traveled-places",
    },
    {
      "id": "asteroids",
      "name": "Asteroids",
      "stack": ["Python"],
      "summary": "Asteroids game built in CodeSkulptor.",
      "demo": "http://www.codeskulptor.org/#user16_eT8y82Lnea_6.py",
    },
  ],
  "skills": [{ "name": "TODO", "group": "TODO" }],
}
```

**Rules:**

- Everything marked `TODO` must come from Sina. **Never invent** employers, titles, dates, metrics, schools or links. Leave placeholder entries visibly marked, and list every remaining TODO at the end of each milestone.
- Don't put any Good Time Pilates financials, ownership details or employee names on the site unless Sina explicitly adds them.

---

## 5. Pages and features

### Home (`/`)

1. **Hero:** "Hi! I'm Sina Sima." with the tagline. Bring back the drifting clouds behind it (CSS only) and the headshot that bounces on hover or click (CSS/Web Animations API; no jQuery).
2. **Interactive timeline (D3):** experience and education on a horizontal time axis. Overlapping roles go in separate lanes, since Google and Good Time Pilates run at the same time. Hovering or focusing an item shows its details, and clicking expands the highlights. The timeline should zoom and pan on desktop and turn into a vertical layout on mobile.
3. **Skills graph (D3 force-directed):** nodes for skills and for roles/projects, with links from `skills` arrays in `resume.json`. Hovering a skill highlights everywhere it was used. Nodes are draggable, and dragged nodes settle back into place.
4. **Featured projects:** 3–4 cards, linking to `/projects`.
5. **Clear calls to action:** "View plain resume", "Download PDF", GitHub, LinkedIn, email.

### Resume (`/resume`)

- The same content as plain semantic HTML with no animation. Should read well on one or two printed pages (`@media print`).
- A "Download PDF" link to `/resume.pdf`. To start, add a script (`npm run pdf`) that prints `/resume` to PDF with Playwright. If that adds too much weight, explain instead how to export it from the browser.

### Projects (`/projects`)

- A grid of all projects from `resume.json`, with filter chips by stack (a small D3 or vanilla transition when filtering).
- Legacy projects get a "2014–2015 archive" badge. The PHP and Rails apps link to GitHub only, since they can't run on static hosting.

### Play (`/play`)

- **Rectangles:** port `legacy/Triangles/rectangles.js` to a TypeScript module. Keep its behavior (random colors, drag, click to remove, "move" and "color" buttons) and add touch support.
- Leave room for future experiments, with one section per toy.

### 404

- Something playful, like the clouds drifting over a "lost in the clouds" message.

---

## 6. Quality bar

- **Performance:** Lighthouse scores of 90 or higher on mobile for Performance, Accessibility, Best Practices and SEO. Load D3 only on pages that use it (`client:visible`).
- **Accessibility:**
  - All motion respects `prefers-reduced-motion`.
  - Every chart has a text equivalent: an accessible list or table, or `aria-describedby`.
  - Interactive elements are keyboard reachable with visible focus.
  - Color contrast meets WCAG AA.
- **Responsive:** works from 360px wide to large desktops.
- **SEO/social:** title, description, canonical URL, Open Graph and Twitter tags, a generated OG image (or a static one in `public/`), `sitemap` (via `@astrojs/sitemap`) and `robots.txt`.
- **Security:** HTTPS only, no secrets in the repo, no inline credentials. `legacy/` is excluded from the build output.
- **Code:** TypeScript strict, ESLint and Prettier, small components, and a short comment at the top of each viz explaining its data flow.

---

## 7. Deployment: Cloudflare Pages

Claude Code should set up the repo and the config. **Sina handles the account, domain and DNS steps.** Write them up step by step in `README.md`.

1. `git init`, first commit. Create a GitHub repo, e.g. `simacna/sinasima.com` (public is fine once secrets are confirmed absent).
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
   - Framework preset: **Astro**. Build command: `npm run build`. Output directory: `dist`.
3. The site will first appear at `*.pages.dev`. Check it there.
4. **Custom domain:** Pages project → Custom domains → add `sinasima.com` and `www.sinasima.com`.
   - Simplest option: move the domain's DNS to Cloudflare by changing the nameservers at the registrar (Bluehost).
   - Before changing nameservers, check whether any **email** (MX records) uses @sinasima.com and copy those records over first.
   - Make sure the **domain registration itself** doesn't expire at Bluehost. It can stay there, or be transferred to Cloudflare Registrar later.
5. Redirect `www` to the bare domain, or the other way round. Pick one.

---

## 8. Milestones (stop after each one)

1. **Scaffold:** set up Astro, TypeScript, lint and format, the folder structure above, `Base.astro`, nav, global CSS and design tokens. Add `resume.json` with its schema and validation. `npm run dev` works. Show the empty pages.
2. **Hero and resume page:** add the clouds and bouncing headshot, and build `/resume` from the JSON with print styles. List the TODOs Sina needs to fill in.
3. **Timeline:** add the D3 timeline with mobile layout and an accessible fallback.
4. **Skills graph:** add the D3 force graph with highlighting and an accessible fallback.
5. **Projects and play:** add the projects grid with filters, the rectangles port and the 404 page.
6. **Polish:** meta and OG tags, sitemap, a Lighthouse pass, the PDF script and README deploy steps. Prepare for the first deploy to `*.pages.dev`.

**Ask Sina before:** adding any dependency over about 50 KB gzipped, changing the stack, or putting any personal or business detail on the site that isn't in `resume.json`.

---

## 9. Open questions for Sina

- Do you have newer site files than the December 2015 repo? The live site may have changed after 2015 (the web archive shows a `snake512.png` request in 2022).
- Your current resume or a LinkedIn PDF export, so the TODOs can be filled in
- Your preferred look: playful and colorful, minimal and editorial, or dark and techy? Any sites you like?
- Which email and links should be public?
