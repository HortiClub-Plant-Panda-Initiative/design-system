# Nursery Panda design system

Living style guide for Nursery Panda. Served at design.nurserypanda.com and not indexed by search engines.

## What is here
- `site/` the static pages (overview, logo options), fonts and logo SVGs
- `gen_marks.py` round 1 logo marks, `gen_marks2.py` round 2 emblem and mascot, `gen_wordmark.py` turns the script fonts in `fonts-src/` (SIL OFL, licences included) into SVG outlines, `lockups.py` composes emblem + wordmark + by-line
- `decisions.py` builds the decisions page (shape, depth, motion, icons, favicon, no-photo tiles)
- `build.py` writes `site/index.html`, `site/logos.html` (round 2), `site/logos-round-1.html` and regenerates every SVG under `site/logos/`
- `Dockerfile` and `nginx.conf` serve `site/` with nginx and send `X-Robots-Tag: noindex, nofollow`

Icons on the decisions page are from Lucide (ISC licence), geometry kept in `icons_data.json`.

## Change and preview
```
pip install fonttools brotli uharfbuzz
python3 build.py
python3 -m http.server -d site 8080
```
Open http://localhost:8080.

## Deploy
Coolify app `design-system` (production environment) builds the Dockerfile from `main`. Auto-deploy is off: after pushing, deploy with the Coolify API (`POST /deploy?uuid=dwlddz0cqyrjhuo5rbl6l4q4`). Fonts: Bricolage Grotesque and Inter (SIL OFL), from the `@fontsource-variable` packages.

## Status
Phase 2 working draft. Locked: voice C, the five Fresh Grove colours, fonts, light and dark designed together. Open: logo.
