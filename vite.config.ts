import process from 'node:process';
import { defineConfig, loadEnv } from 'vite-plus';
import {
  getRootPath,
  getSrcPath,
  setupVitePlugins,
  viteBuild,
  viteCss,
  viteDefine,
  viteOptimizeDeps,
  viteServer
} from './build/index.ts';

// https://vitejs.dev/config/
export default defineConfig(configEnv => {
  const viteEnv = loadEnv(configEnv.mode, process.cwd()) as unknown as ImportMetaEnv;

  const rootPath = getRootPath();
  const srcPath = getSrcPath();

  return {
    base: viteEnv.VITE_BASE_URL,
    resolve: {
      alias: {
        '~': rootPath,
        '@': srcPath
      }
    },
    define: viteDefine,
    plugins: setupVitePlugins(viteEnv),
    css: viteCss,
    server: viteServer(viteEnv),
    optimizeDeps: viteOptimizeDeps,
    build: viteBuild
  };
});
