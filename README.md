# sinasima.com

Personal site / interactive resume for Sina Sima. Static Astro site, deployed
on Cloudflare Pages. See [`SITE_BRIEF.md`](SITE_BRIEF.md) for the full spec.

## Requirements

- Node 20.3+ or 22 (LTS). The machine's global Node is 21, which Astro does
  not support, so a keg-only Homebrew `node@22` is installed. Prefix commands
  with it:

  ```sh
  export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
  ```

## Commands

| Command           | Action                                       |
| ----------------- | -------------------------------------------- |
| `npm install`     | Install dependencies                         |
| `npm run dev`     | Dev server at `localhost:4321`               |
| `npm run build`   | Type-check (`astro check`) and build `dist/` |
| `npm run preview` | Preview the production build                 |
| `npm run lint`    | ESLint                                       |
| `npm run format`  | Prettier (writes)                            |

## Editing the resume

All resume content lives in **`src/data/resume.json`** — every page and
visualization reads from it. It is validated at build time against the zod
schema in `src/data/resume.ts`; a field that starts with `TODO` is allowed by
the schema but hidden or visibly marked on the site.

## Folder notes

- `legacy/` is an untouched archive of the 2015 site (repo
  `simacna/Personal-site`) with its hardcoded DB password redacted. It is not
  part of the build and is never deployed.
- `public/` is copied verbatim into the build output.

## Deployment (Cloudflare Pages)

Written up fully in Milestone 6. Short version: connect the GitHub repo in
Cloudflare dashboard → Workers & Pages → Pages → Connect to Git, framework
preset **Astro**, build command `npm run build`, output directory `dist`.
