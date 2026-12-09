# Nursery Panda design system

Living style guide for Nursery Panda. Served at design.nurserypanda.com and not indexed by search engines.

## What is here
- `site/` the static pages (overview, logo options), fonts and logo SVGs
- `gen_marks.py` draws the logo marks as SVG
- `build.py` writes `site/index.html` and `site/logos.html` and regenerates `site/logos/*.svg`
- `Dockerfile` and `nginx.conf` serve `site/` with nginx and send `X-Robots-Tag: noindex, nofollow`

## Change and preview
```
python3 build.py
python3 -m http.server -d site 8080
```
Open http://localhost:8080.

## Deploy
Merging to `main` is deployed by Coolify, which builds the Dockerfile. Fonts: Bricolage Grotesque and Inter (SIL OFL), from the `@fontsource-variable` packages.

## Status
Phase 2 working draft. Locked: voice C, the five Fresh Grove colours, fonts, light and dark designed together. Open: logo.
