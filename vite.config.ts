import process from 'node:process';
import { defineConfig, loadEnv } from 'vite-plus';
import { fmt, lint } from '@soybeanjs/oxc-config';
import { setupVitePlugins, viteBuild, viteCss, viteDefine, viteOptimizeDeps, viteServer } from './build/index.ts';

// https://vitejs.dev/config/
export default defineConfig(configEnv => {
  const viteEnv = loadEnv(configEnv.mode, process.cwd()) as unknown as ImportMetaEnv;

  return {
    staged: {
      '*': 'vp check --fix'
    },
    lint: {
      ...lint,
      ignorePatterns: ['src/plugins/leaflet/**', 'src/assets/js/langs/**']
    },
    fmt: {
      ...fmt,
      ignorePatterns: [
        'src/plugins/leaflet/**',
        'src/assets/js/langs/**',
        'src/hooks/business/useLeaflet.ts',
        'typings/auto-imports.d.ts',
        'typings/components.d.ts',
        'CHANGELOG.md'
      ]
    },
    base: viteEnv.VITE_BASE_URL,
    resolve: {
      tsconfigPaths: true
    },
    define: viteDefine,
    plugins: setupVitePlugins(viteEnv),
    css: viteCss,
    server: viteServer(viteEnv),
    optimizeDeps: viteOptimizeDeps,
    build: viteBuild
  };
});
