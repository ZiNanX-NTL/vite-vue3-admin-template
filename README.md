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
override keeps existing plugins on the same core. ESLint and formatting
continue to use the existing commands.

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).
