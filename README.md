# mcquilter.com

A history of quilts, a catalogue of every common quilt style, and a
simulator to design your own quilt — as a fully static Next.js site.
No server, no account, no database.

## Run it

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static export into ./out — deploy that folder anywhere
```

Deploy `./out` to GitHub Pages (see `.github/workflows/pages.yml`),
Netlify, Cloudflare Pages, or any static host.

> **Subpath trap:** GitHub *project* Pages serves this repo at
> `/mcquilter.com/`, not at `/`. A build with no base path emits
> root-absolute `/_next/...` links that 404 there, so the CSS/JS never
> load and the site looks unstyled. The Pages workflow therefore builds
> with `MCQ_BASE_PATH=/mcquilter.com` and
> `NEXT_PUBLIC_BASE_PATH=/mcquilter.com`. For a root custom domain
> (or local dev), build with neither variable set.

## What's here

- `app/history/` — quilt history, from ancient padded clothing through
  Gee's Bend and the AIDS Memorial Quilt. The Underground Railroad
  quilt-code story is presented as folklore, because no contemporary
  documentary evidence for it has been found.
- `app/quilts/` — 26 common blocks, grouped by family, each with its own
  page and a simulator preset.
- `app/simulator/` — design a quilt: block, grid, layout, rotations,
  colours, fabric patterns (built-in or a custom SVG/PNG tile URL),
  drag-to-paint piece by piece, per-block rotation, undo/redo, zoom,
  block size, a fabric yardage estimate, a cutting list (¼″ seam
  allowance), and a printable pattern. Exports SVG, PNG, editable
  JSON, a share link, and the shareable full quilt JSON.
- `app/gallery/` — community quilts rendered live from `community/quilts/`.
- `app/learn/` — your first quilt in five steps, starting with Four Patch.
- `app/interactive/` — explore quilts by era, build a quilt in seconds, and
  play Name That Block.
- `app/techniques/` — piecing, appliqué, quilting, binding, batting, precuts,
  colour, standard sizes, and the ten beginner mistakes.
- `lib/quilts.ts` — 40 blocks, including Bear's Paw, Double Irish Chain,
  LeMoyne Star, Mariner's Compass, Grandmother's Fan and Card Trick,
  and the modern Disappearing Nine Patch. Monkey Wrench and
  Rocky Road are deliberately not separate blocks — they are aliases of
  Churn Dash and Drunkard's Path, which are already in the library.
- `app/history/` — 36-article history timeline, from ancient padding and the
  medieval gambeson to the Modern Quilt Guild and quilting online, with
  traditions beyond America and folklore labelled as folklore.
- `app/archive/` — the quilting nexus: museums, archives, guilds, shows,
  modern communities, charity quilting, and public-domain (CC0) image sources,
  linked outward with access and licence notes. Links checked 2026-12-21;
  Houston festival recorded as ended 2026.
- `app/save/` + `app/share/` — how saving to `$XDG_CONFIG/mcquilter`
  and sharing via git pull requests work.
- `lib/quilts.ts` — the block library (polygons per block).
- `lib/full-quilt.ts` — builds the shareable format (see below).
- `public/patterns/*.svg` — reusable SVG pattern tiles, served at
  `/patterns/*.svg`.
- `community/` — shared quilts and palettes (CC0 unless stated).
- `tools/mcquilter.mjs` — Node-only CLI for the XDG folder.
- `tools/validate-community.mjs` — validator for community files.

## Two quilt.json formats (see `docs/quilt-json.md`)

- **Editable** `mcquilter.quilt.v1` (`<id>.json`): block id + palette +
  overrides. Small, for designing and saving.
- **Shareable** `mcquilter.quilt-full.v1` (`<id>.full.json`): the entire
  quilt explicitly — every piece as SVG coordinates + path, a standalone
  `svg` string, links to pattern tiles (SVG preferred, PNG accepted),
  and the editable `source` for round-tripping. Generate it in the
  simulator; never hand-write it.

Validate community files with `npm run validate-community`.
Validate your XDG folder with `node tools/mcquilter.mjs validate`.
