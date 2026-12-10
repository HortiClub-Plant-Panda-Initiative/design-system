# Nursery Panda design system

Living style guide for Nursery Panda. Served at design.nurserypanda.com and not indexed by search engines.

## What is here
- `packages/web/` React components for the web (Button so far) and `packages/native/` the same for React Native; both read only the tokens (step 2.9)
- `packages/tokens/` the design tokens: JSON in `src/` is the one source of truth, `pnpm build` generates CSS variables, a Tailwind v4 theme, a React Native theme, `formatPrice` and `allowed.json` (see below)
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
Phase 2 working draft. Locked: voice C, the five Fresh Grove colours, fonts, light and dark designed together, the logo (9 Dec 2026).

## Tokens (step 2.8)
Every colour, font, size, space, radius, shadow and motion value lives in `packages/tokens/src/*.json`, in the W3C design-token format. Each token carries the decision it came from (`$extensions.np.decision`); a value nobody has signed off is marked `proposed`.

```
pnpm install
pnpm build   # regenerates packages/tokens/dist and the served copy in site/tokens
pnpm test    # contrast in light and dark, Tailwind refuses off-system classes, type check, PKR format
```

| Output | For |
|---|---|
| `tokens.css` | CSS variables, prefixed `--np-`. Colour roles flip with `data-theme="dark"` on the page or on any panel. Light is the default (decision 44B). |
| `tailwind.css` | Tailwind v4 `@theme`. It clears Tailwind's own scales first, so `bg-red-500`, `p-7`, `rounded-lg` and `text-lg` do not exist. Colours are the roles only, never a raw scale step. |
| `native.js`, `native.d.ts` | Typed theme object for React Native: colours per mode, text styles with Expo font face names, spacing, radius, hard-shadow style objects, motion. |
| `format.js` | `formatPrice(1200)` gives `PKR 1,200`. |
| `tokens.json`, `allowed.json` | Every token with its provenance, and the allowed vocabulary the automatic check in step 2.15 reads. |

Web use: `@import "tailwindcss"; @import "<package>/tokens.css"; @import "<package>/tailwind.css";`

Not yet in the tokens: the Urdu font for the rider app (decision 14B, needed in Phase 6).

CI (`.github/workflows/tokens.yml`) runs the build, fails if `site/tokens` is stale, then runs the tests.

## Packages and how apps use them (step 2.9)
Three packages are published to the public npm registry under the organisation scope `@nurserypanda`: `tokens`, `web` and `native`. A release is a version bump: change `version` in all three `package.json` files and merge to `main`. `.github/workflows/publish.yml` then builds, tests, packs each package with pnpm (which turns `workspace:*` into real versions) and publishes the tarballs with npm. Versions already on npm are skipped. (Tags cannot be pushed from Claude's cloud environment, so the workflow does not wait for one.)

Publishing uses npm trusted publishing: GitHub proves to npm which repository and workflow is publishing, so no token is needed. Each package's trusted publisher is set on npmjs.com (package, Settings, Trusted Publisher): organisation `HortiClub-Plant-Panda-Initiative`, repository `design-system`, workflow `publish.yml`. The very first release of each package (0.3.0) used a one-off `NPM_TOKEN` repository secret, because npm only lets a package use trusted publishing once it exists. The workflow still reads that secret as a fallback, and its log says for every package whether it published without a token or fell back. Release 0.3.2 published all three packages without a token, so the `NPM_TOKEN` secret can be deleted (it expires on 16 Dec 2026 anyway).

Web app (Next or Vite):
```
@import "@nurserypanda/tokens/tokens.css";
@import "@nurserypanda/web/styles.css";
```
```tsx
import { Button } from "@nurserypanda/web";
<Button variant="secondary">Details</Button>
```
The logo: `<Logo as={Link} href="/" />` draws the locked logo (seal, the name in the heritage swash, "by HortiClub"; light and dark; the seal alone below 1024 px). The drawings ship in the package, so copy `node_modules/@nurserypanda/web/dist/logo/*` into your `public/logo/` (or pass `base` to serve them from elsewhere). The page opens in light unless a choice is saved (`themeInitScript`, decision 44B). `revealHeader()` slides a hidden header back into view, for example when a plant is added to the cart.

New in 0.10.0 (customer site, step 3.12d): `Skeleton` takes `shape="card"` and `shape="row"`. New parts: `TopStrip` (partner links above the header), `LocationSearch` (address search with suggestions), `CategoryRow` (round category pictures that scroll sideways), `FilterSidebar` (sort, lowest rating, open now), `PlantRow`, `AddOnRow`, `OptionGroup` with `missingRequiredOptions` (required choices with the price each adds), `CartPanel` (one nursery's basket with Delivery and Pick-up tabs), `CartsDrawer` (one block and one checkout per nursery), `ReviewCard` and `StarSpread`. `NurseryCard` gains `deliveryFee`, `freeDeliveryOver`, `categories` and `badges`. Nothing from 0.9.0 was removed or renamed.

Page width (0.9.0): `<Container>` is 1600 px wide at most (the header and the footer follow it) with 40 px side space from 1280 px wide, for browsing pages. `<Container size="content">` is 1280 px, for carts, checkout and account pages, and `size="narrow"` is 480 px for forms and text. `Grid` takes `colsXl` for 1280 px and up. `SearchBar` takes `size="large"` for a hero.

Colour on a page: `<Band tone="forest|sprout|tint|cream">` is a full-width stripe (put a `Container` inside). Forest always uses the dark colour roles and sprout the light roles, so text, cards and buttons inside stay readable in both themes. Never set a page section's background yourself. `Feature` (icon, title, sentence) and `Fact` (number and label) are the parts that fill a band.

In a Next layout (a Server Component), put the theme script in the head so the page has its theme before it paints: `import { SkipLink, themeInitScript } from "@nurserypanda/web"` and `<head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>`. `themeInitScript` and `THEME_STORAGE_KEY` live in a file with no hooks (`theme-script.ts`) on purpose. Next hands a Server Component a reference, not the value, for anything exported from a `"use client"` file, and a string passed that way inside the head made the page fail to hydrate for visitors who already had the shared scripts cached (found in step 3.4, release 0.3.6). The web build now fails if a `"use client"` file exports anything but components and functions.

Expo app: wrap the app once in `NpThemeProvider` (light by default, `mode="system"` follows the phone), load `Inter_600SemiBold` and the other Expo font faces named in `tokens/native`, then `import { Button } from "@nurserypanda/native"`. The native package ships ES modules and CommonJS, so Metro and Jest need no extra config.

The native package needs these peer packages in the app: `react-native-svg` (mascot, sparkline), `lucide-react-native` (icons), `react-native-safe-area-context` (notch and home bar; wrap the app in its `SafeAreaProvider`). For vibration, wrap the app in `HapticsProvider adapter={expoHaptics(Haptics)}` with `expo-haptics`; without it nothing vibrates. For toasts, wrap the app once in `ToastProvider`.

Native components so far (step 2.12): Button, IconButton, Text, Heading, Icon, Field, Input, Textarea, SearchBar, Checkbox, Radio, RadioTile, Switch, QuantityStepper, Chip, ChipGroup, Badge, Tag, StatusLabel, Avatar, Rating, RatingInput, Skeleton, Spinner, Progress, Divider, Sheet, Dialog, ActionSheet, Toast, Tabs, Accordion, Stack, Row, Screen, ScreenHeader, BottomTabBar, Price, PlantCard, NurseryCard, CartItem, OrderCard, OrderStatusLabel, OrderTimeline, StatCard, Sparkline, Banner, EmptyState, ErrorState, Mascot, MapFrame, MapMarker, AddressPanel. Not in the native package: bar and line charts, data table, header, footer, side menu, breadcrumb and pagination. Those are for computers and are web only. The phone preview page is https://design.nurserypanda.com/native.html.

Order states, their words and the step rules are one shared file (`tokens/commerce`), so the web and native timelines cannot disagree.

The packages are public, so installing them needs no token.
