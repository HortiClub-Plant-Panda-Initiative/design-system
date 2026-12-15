# Design system rules (design-system)

Source of the Nursery Panda look. Tokens in `packages/tokens/src/*.json` generate CSS variables, a Tailwind v4 theme and a typed React Native theme. Packages are published to public npm as `@nurserypanda/tokens`, `@nurserypanda/web` and `@nurserypanda/native`. Style guide: https://design.nurserypanda.com

- Work on a branch `claude/<task>`, one task per branch, PR to main. Never push to main. Releasing means bumping the version on main after the PR is merged; the publish workflow does the rest.
- Tokens are the only source of colour, type, spacing, radius, shadow and motion. Components read `--np-*` variables or the native theme. No raw hex, `rgb()`, pixel sizes outside tokens, or inline `style` in a component.
- Every token has a light and a dark value, designed together. No terracotta in dark mode. Check every new part at 360, 768 and 1440 px, in light and dark, with loading, empty and error states.
- A part needed by an app that is missing here is added here first, released, then used in the app. Apps do not work around it.
- Web and native parts keep the same names, props and behaviour where the platform allows. Keep iOS in mind in every native part, even though Android ships first.
- Icons: the approved Lucide list plus the four drawn icons. Third-party brand marks (Visa, Mastercard) keep their own colours and are listed in the style guide.
- Accessibility: AA contrast, visible focus, keyboard works, touch targets at least 44 px, reduced motion respected.
- Words follow voice C: calm and plain, facts first, then the next step. English only. Logical (start/end) spacing so right-to-left can be added later. No "seamless, effortless, curated, journey, unlock, elevate, discover, oops, sorry". No exclamation marks.
- Never commit tokens or keys. npm publishing uses the workflow secret set by the owner.
- Run `pnpm build` and `pnpm test` before a PR. A stale generated output fails CI.
