# Nursery Panda Design System

The shared look of every Nursery Panda website and app: design tokens, React components for the web, React Native components for the phone apps, and the living style guide at [design.nurserypanda.com](https://design.nurserypanda.com).

## Part of Nursery Panda

Nursery Panda ([nurserypanda.com](https://nurserypanda.com)) is a hyperlocal plant marketplace in Pakistan that connects plant buyers, nurseries and delivery riders, run by Horti Club. The platform is made of nine repositories that share one backend and one design system:

| Repository                                                                                   | What it is                                                                               |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [plantpanda-backend](https://github.com/HortiClub-Plant-Panda-Initiative/plantpanda-backend) | Backend API and realtime server shared by every app                                      |
| [customer-frontend](https://github.com/HortiClub-Plant-Panda-Initiative/customer-frontend)   | Customer website where people browse nurseries and order plants                          |
| [vendor-frontend](https://github.com/HortiClub-Plant-Panda-Initiative/vendor-frontend)       | Nursery web portal for orders, plants, money and team                                    |
| [admin-frontend](https://github.com/HortiClub-Plant-Panda-Initiative/admin-frontend)         | Admin portal the Nursery Panda team uses to run the marketplace                          |
| [rider-frontend](https://github.com/HortiClub-Plant-Panda-Initiative/rider-frontend)         | Rider self-service web portal for profile and verification                               |
| [customer-mobile](https://github.com/HortiClub-Plant-Panda-Initiative/customer-mobile)       | Customer app for Android and iOS                                                         |
| [vendor-mobile](https://github.com/HortiClub-Plant-Panda-Initiative/vendor-mobile)           | Nursery Panda Partner app that nurseries keep at the counter                             |
| [rider-mobile](https://github.com/HortiClub-Plant-Panda-Initiative/rider-mobile)             | Rider app for taking and completing deliveries                                           |
| **[design-system](https://github.com/HortiClub-Plant-Panda-Initiative/design-system)**       | Design tokens, web and native component libraries, and the style guide (this repository) |

## Features

**Design tokens** (`@nurserypanda/tokens`)

- Every colour, font, size, space, radius, shadow and motion value lives in `packages/tokens/src/*.json`, in the W3C design-token format, as the one source of truth
- Each token records the decision it came from (`$extensions.np.decision`)
- Light and dark values designed together for every colour role, built on the five Fresh Grove brand colours
- One build turns the JSON into CSS variables, a Tailwind CSS 4 theme, a typed React Native theme, a PKR price formatter and an allowed-vocabulary file the apps' design checks read
- Shared order states, their words and step rules (`tokens/commerce`), so web and phone timelines always agree

**Web components** (`@nurserypanda/web`)

- Layout and type: `Container`, `Grid`, `Stack`, `Heading`, `Text`, `Band`, `Feature`, `Fact`
- Controls and forms: `Button`, `IconButton`, `Link`, `BackLink`, `Field`, `Form`, `Input`, `SearchBar`, `Textarea`, `PasswordInput`, `Select`, `CityPicker`, `Checkbox`, `Radio`, `RadioTile`, `Switch`, `QuantityStepper`, `Chip`, `DurationField`, `ThemeToggle`
- Overlays and feedback: `Dialog`, `Drawer`, `Popover`, `Menu`, `Tooltip`, `ToastProvider`, `Banner`, `EmptyState`, `ErrorState`, `Skeleton`, `Spinner`, `Progress`
- Shell and navigation: `Header`, `Footer`, `TopStrip`, `PortalLayout`, `Sidebar`, `PageHeader`, `Breadcrumb`, `Pagination`, `Tabs`, `Accordion`, `NavRow`
- Marketplace: `PlantCard`, `NurseryCard`, `CategoryCard`, `CategoryRow`, `PlantRow`, `OptionGroup`, `AddOnRow`, `CartItem`, `CartPanel`, `CartsDrawer`, `FilterSidebar`, `LocationSearch`, `Gallery`, `Price`, `Rating`, `ReviewCard`, `StarSpread`, `OrderCard`, `OrderTimeline`, `OrderSummary`, `AddressCard`
- Portals and data: `DataTable`, `TableToolbar`, `StatCard`, `BarChart`, `LineChart`, `Sparkline`, `MapFrame`, `MapMarker`, `MapPlot`, `AddressPicker`, `DocumentViewer`, `ReasonDialog`, `FileDrop`, `ImageUpload`, `PhotoGrid`, `HoursEditor`, `LedgerRow`, `NewOrderAlert`, `VendorOrderCard`, `VendorPlantRow`, `MessageBubble`, `StickyActionBar`
- Brand: `Logo` (seal, name in the heritage swash and "by HortiClub", light and dark, seal only below 1024 px), `Mascot`, `SkipLink`, `themeInitScript`

**Native components** (`@nurserypanda/native`)

- The same names, props and behaviour as the web parts where the platform allows: `Screen`, `ScreenHeader`, `Stack`, `Row`, `Heading`, `Text`, `Button`, `Input`, `SearchBar`, `Switch`, `Sheet`, `Dialog`, `ActionSheet`, `Tabs`, `BottomTabBar`, `Banner`, and more
- Phone-specific parts for the three apps: `NurseryHero`, `ShopHeader`, `PlantTile`, `CategoryTile`, `OfferCard`, `PromoCard`, `VoucherCard`, `CartBar`, `CheckoutBar`, `AddressPanel`, `OrderTimeline`, `VendorOrderCard`, `NewOrderAlert`, `HoursEditor`, `ImageUpload`, `OnlineToggle`, `ActionTile`, `ContactRow`, `DocumentTile`, `MessageBubble`, `SegmentedControl`, `ThemeModePicker`
- `NpThemeProvider` (light by default, or follow the phone), `HapticsProvider` and `ToastProvider`
- Ships ES modules and CommonJS, so Metro and Jest need no extra setup

**Style guide site** (`site/`)

- Overview, decisions (shape, depth, motion, icons, favicon, no-photo tiles), logos, mascot, icons, web component demo and a phone preview of the native parts
- Served with `X-Robots-Tag: noindex, nofollow`, so search engines skip it

**Rules every part follows**

- Tokens are the only source of colour, type, spacing, radius, shadow and motion; no raw hex, pixel sizes or inline styles in a component
- AA contrast in light and dark, visible focus, full keyboard use, touch targets of at least 44 px and respect for reduced motion
- Logical (start and end) spacing, so right-to-left text can be added
- Icons come from the approved Lucide list plus four drawn icons
- Words follow voice C: calm and plain, facts first, then the next step

## Tech stack

- pnpm workspaces with three packages: `packages/tokens`, `packages/web`, `packages/native`
- React 19 for web, React Native for the phone apps, TypeScript
- Tailwind CSS 4 theme output; Tailwind's own scales are cleared, so off-system classes such as `bg-red-500` do not exist
- Vitest and Node's test runner
- Python scripts with fontTools for the logo, wordmark and style guide pages
- Fonts: Bricolage Grotesque and Inter (SIL OFL)
- Docker and Nginx for the style guide

## Architecture

```text
packages/
  tokens/        # src/*.json tokens, build script, tests (contrast, Tailwind, types, PKR format)
  web/           # React components for the web, demo page build, tests
  native/        # React Native components, phone preview build, tests
site/            # the static style guide: pages, fonts, logos, icons, mascot, served copies of tokens
fonts-src/       # script fonts (SIL OFL, licences included) used for the wordmark
scripts/         # brand, icon and mascot generators
build.py         # writes the style guide pages and regenerates the logo SVGs
gen_marks*.py, gen_wordmark.py, lockups.py, decisions.py   # logo, wordmark and decisions page builders
Dockerfile, nginx.conf   # serves site/ with Nginx
```

### Token outputs

| Output                        | For                                                                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`                  | CSS variables prefixed `--np-`. Colour roles flip with `data-theme="dark"` on the page or on any panel. Light is the default |
| `tailwind.css`                | Tailwind v4 `@theme`. Colours are roles only, never a raw scale step                                                         |
| `native.js`, `native.d.ts`    | Typed React Native theme: colours per mode, text styles with Expo font face names, spacing, radius, shadows, motion          |
| `format.js`                   | `formatPrice(1200)` gives `PKR 1,200`                                                                                        |
| `tokens.json`, `allowed.json` | Every token with its provenance, and the allowed vocabulary for the apps' design checks                                      |

## Getting started

### Use it in a web app (Next.js or Vite)

```bash
pnpm add @nurserypanda/tokens @nurserypanda/web lucide-react
```

```css
@import "tailwindcss";
@import "@nurserypanda/tokens/tokens.css";
@import "@nurserypanda/tokens/tailwind.css";
@import "@nurserypanda/web/styles.css";
```

```tsx
import { Button } from "@nurserypanda/web";

<Button variant="secondary">Details</Button>;
```

- Copy `node_modules/@nurserypanda/web/dist/logo/*` into `public/logo/` for `<Logo as={Link} href="/" />`, or pass `base` to serve the drawings from elsewhere.
- In a Next.js layout, put the theme script in the head so the page has its theme before it paints: `<head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>`. `themeInitScript` lives in a file with no hooks on purpose, so a Server Component receives the string itself.
- Use `<Container>` for browsing pages, `size="content"` for carts, checkout and account pages, and `size="narrow"` for forms and text. Use `<Band tone="forest|sprout|tint|cream">` for coloured page sections instead of setting backgrounds by hand.

### Use it in an Expo app

```bash
npm install @nurserypanda/tokens @nurserypanda/native lucide-react-native react-native-svg react-native-safe-area-context
```

- Wrap the app once in `SafeAreaProvider`, `NpThemeProvider` and `ToastProvider`. For vibration, add `HapticsProvider adapter={expoHaptics(Haptics)}` with `expo-haptics`.
- Load `Inter_600SemiBold` and the other Expo font faces named in `@nurserypanda/tokens/native`.
- `import { Button } from "@nurserypanda/native"`.

The packages are public on npm, so installing them needs no token.

### Work on the design system

```bash
pnpm install
pnpm build    # regenerates packages/*/dist and the served copies in site/tokens and site/components
pnpm test     # contrast in light and dark, Tailwind refuses off-system classes, types, PKR format, components

pip install fonttools brotli uharfbuzz
python3 build.py                        # style guide pages and logo SVGs
python3 -m http.server -d site 8080     # preview at http://localhost:8080
```

A part an app needs that is missing here is added here first, released, then used in the app. Apps never work around it.

## Scripts and quality checks

| Command            | What it does                                                            |
| ------------------ | ----------------------------------------------------------------------- |
| `pnpm build`       | Builds all three packages, the web component demo and the phone preview |
| `pnpm test`        | Runs every package's tests                                              |
| `python3 build.py` | Rebuilds the style guide pages and logo SVGs                            |

CI (`.github/workflows/tokens.yml`, plus CircleCI) runs the build, fails if the served copies in `site/tokens` or `site/components` are stale, then runs the tests.

## Deployment

**Packages.** `@nurserypanda/tokens`, `@nurserypanda/web` and `@nurserypanda/native` are published to the public npm registry and always carry the same version. A release is a version bump in all three `package.json` files, merged to `main`. The `publish` workflow then builds, tests, checks the versions match, packs each package with pnpm (turning `workspace:*` into real versions) and publishes with npm. Versions already on npm are skipped. Publishing uses npm trusted publishing, so GitHub proves the repository and workflow to npm and no token is stored.

**Style guide.** The `Dockerfile` serves `site/` with Nginx at [design.nurserypanda.com](https://design.nurserypanda.com). It is built from `main` on the team's Coolify server and deployed by hand after a merge.
