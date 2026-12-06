# Vue 3 + Vite+

## Development

Use Node.js 22.22.1+ (22.x), 24.11+ (24.x), or 26+, pnpm 12.25.1,
and Git 2.32+ for staged-file checks.

```sh
pnpm install
pnpm dev
pnpm build
pnpm preview
```

Development, builds and previews use Vite+ (`vp`). The pnpm catalog in
`pnpm-workspace.yaml` uses `latest` for Vite+ and its Vite core. The `vite`
override keeps existing plugins on the same core.

Path aliases are defined in `tsconfig.json`. Like Soybean, Vite uses
`resolve.tsconfigPaths: true` to read the same `@/*` and `~/*` mappings.

## Code quality

The lint, format and typecheck setup follows `E:\project\soybean-admin`:
`@soybeanjs/oxc-config` supplies Oxlint/Oxfmt rules and import groups, and
`@soybeanjs/eslint-config-vue` supplies Vue checks. UnoCSS checks are added for
this project's utility classes. The previous Antfu preset has been removed.

```sh
pnpm run lint        # Same as Soybean: Oxlint + ESLint with automatic fixes
pnpm run lint:check  # Read-only Oxlint + ESLint
pnpm run lint:fix    # Fix with both engines, then format
pnpm run fmt         # Oxfmt (format is an alias)
pnpm run fmt:check   # Read-only formatting check
pnpm run typecheck   # Vue templates and TypeScript, without emitting files
```

Use `pnpm run lint:check` for both engines; `vp lint` alone only runs Oxlint.
The shared formatter controls single quotes, no trailing commas, 120 columns,
HTML whitespace and dependency-based import sorting. Local adaptations cover
excluded generated/vendor files and the existing primitive component name.
`useLeaflet.ts` is excluded from formatting to preserve its extension initialization order.
`eslint-config-prettier` disables conflicting Vue layout rules; it does not run
Prettier. TypeScript 6.0.3 remains compatible with the Vue ESLint parser.

Oxlint uses the shared Soybean `lint` configuration with two local exclusions
for vendored Leaflet code and language packs. Format and ESLint ignore lists
remain in `vite.config.ts` and `eslint.config.js`.
Oxfmt also skips `CHANGELOG.md`. Handwritten declarations are still checked.

Install the recommended Oxc and ESLint VS Code extensions. Explicit saves apply
both lint engines' fixes and Oxfmt formatting using the workspace settings.
CLI checks are verified; actual editor save behavior has not been tested.

Git hooks follow Soybean's setup: `prepare` runs `vp config --no-agent`,
which installs the dispatcher for the scripts in `.vite-hooks`.
The pre-commit hook runs `vp staged`, using `'*': 'vp check --fix'` to check
and fix staged files. The commit-msg hook keeps `pnpm soy git-commit-verify`.
Vue ESLint checks and `pnpm typecheck` remain separate full-project checks.

Run `pnpm run prepare` to install or refresh the hooks after pulling this change.
Use `pnpm exec vp hooks status` to inspect the active setup. Project hook
scripts are tracked; the generated `.vite-hooks/_` dispatcher is ignored.
Keep both project hook scripts: `prepare` recreates only the dispatcher,
not `.vite-hooks/pre-commit` or `.vite-hooks/commit-msg`.
An install with no dependency changes may skip lifecycle scripts; use
`pnpm run prepare` explicitly when restoring a missing dispatcher.

`tsconfig.json` follows Soybean's configuration and includes TS, TSX, Vue, JS
and JSX files. `allowJs` keeps JavaScript supported; `checkJs: false` leaves
existing JavaScript outside strict JS checking. TypeScript stays on 6.0.3,
with `vue-tsc` 3.3.14 rather than the native bridge used by Soybean.

The generated `typings/auto-imports.d.ts` and `typings/components.d.ts` are
ignored by Git and maintained by the existing Vite plugins. On a fresh checkout,
run `pnpm dev` and load the application, or run `pnpm build`, to generate the
declarations before running `pnpm typecheck`. They remain excluded from lint
and formatting.

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar). Disable Vetur and the legacy TypeScript Vue Plugin to avoid overlapping language services.
