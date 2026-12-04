# Vue 3 + Vite+

## Development

Use Node.js 22.18+ (22.x), 24.11+ (24.x), or 26+, and pnpm 12.25.1.

```sh
pnpm install
pnpm dev
pnpm build
pnpm preview
```

Development, builds and previews use Vite+ (`vp`). The pnpm catalog in
`pnpm-workspace.yaml` uses `latest` for Vite+ and its Vite core. The `vite`
override keeps existing plugins on the same core.

## Code quality

The lint and format setup follows `E:\demo\soybean-admin`:
`@soybeanjs/oxc-config` supplies Oxlint/Oxfmt rules and import groups, and
`@soybeanjs/eslint-config-vue` supplies Vue checks. UnoCSS checks are added for
this project's utility classes. The previous Antfu preset has been removed.

```sh
pnpm run lint        # Same as Soybean: Oxlint + ESLint with automatic fixes
pnpm run lint:check  # Read-only Oxlint + ESLint
pnpm run lint:fix    # Fix with both engines, then format
pnpm run fmt         # Oxfmt (format is an alias)
pnpm run fmt:check   # Read-only formatting check
```

Use `pnpm run lint:check` for both engines; `vp lint` alone only runs Oxlint.
The shared formatter controls single quotes, no trailing commas, 120 columns,
HTML whitespace and dependency-based import sorting. Local adaptations cover
excluded generated/vendor files and the existing primitive component name.
The Leaflet integration retains its manual import order for extension initialization.
`eslint-config-prettier` disables conflicting Vue layout rules; it does not run
Prettier. TypeScript 6.0.3 remains compatible with the Vue ESLint parser.

Ignore lists are defined directly in `vite.config.ts` and `eslint.config.js`
for generated declarations and vendored Leaflet/TinyMCE code.
Oxfmt also skips `CHANGELOG.md`. Handwritten declarations are still checked.

Install the recommended Oxc and ESLint VS Code extensions. Explicit saves apply
both lint engines' fixes and Oxfmt formatting using the workspace settings.
CLI checks are verified; actual editor save behavior has not been tested.
Vue template type checking and Git hooks belong to later upgrade items.

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).
